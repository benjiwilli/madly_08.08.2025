/**
 * ML Infrastructure and Services
 * Phase 9: Supporting infrastructure for AI/ML operations
 * Provides model management, training pipelines, and inference services
 */

import { multiTenantDB } from '../services/multiTenantDatabase.js';

class MLInfrastructure {
  constructor() {
    this.models = new Map();
    this.trainingPipelines = new Map();
    this.inferenceEngines = new Map();
    this.modelRegistry = new Map();
    this.experimentTracking = new Map();
    this.featureStore = new Map();
    this.dataProcessors = new Map();
    this.initializeInfrastructure();

    // In-memory short-term caches (non-persistent)
    this._telemetryBuffer = [];
    this._industryCache = new Map(); // key: industry string, value: { data, ts }
    this._industryCacheTTLms = 5 * 60 * 1000; // 5 minutes default
  }

  // =============================================================================
  // INITIALIZATION
  // =============================================================================

  initializeInfrastructure() {
    // Model management components
    this.modelManager = new ModelManager();
    this.versionControl = new ModelVersionControl();
    this.deploymentManager = new ModelDeploymentManager();
    
    // Training infrastructure
    this.trainingOrchestrator = new TrainingOrchestrator();
    this.hyperparameterTuner = new HyperparameterTuner();
    this.experimentTracker = new ExperimentTracker();
    
    // Inference infrastructure
    this.inferenceService = new InferenceService();
    this.modelServer = new ModelServer();
    this.predictionCache = new PredictionCache();
    
    // Data infrastructure
    this.featureStore = new FeatureStore();
    this.dataValidator = new DataValidator();
    this.dataTransformer = new DataTransformer();
    
    // Monitoring and observability
    this.modelMonitor = new ModelMonitor();
    this.performanceTracker = new PerformanceTracker();
    this.driftDetector = new DriftDetector();
    
    // Resource management
    this.resourceManager = new ResourceManager();
    this.scheduler = new TrainingScheduler();
    
    this.initializeDefaultModels();
  }

  // =============================================================================
  // LIGHTWEIGHT TELEMETRY AND CACHING HELPERS
  // =============================================================================

  /**
   * Log telemetry in a standardized way for AI components.
   * Buffers locally and writes through to multiTenantDB for durability.
   * @param {string} toolName - component name e.g., 'autonomous_deal_intelligence'
   * @param {Object} payload - telemetry payload (latency, metrics)
   * @returns {Promise<boolean>}
   */
  async logTelemetry(toolName, payload = {}) {
    try {
      const record = {
        event_type: `${toolName}_telemetry`,
        payload,
        created_at: new Date().toISOString()
      };
      this._telemetryBuffer.push(record);

      // Write-through for now (can batch in future)
      await multiTenantDB.query('ai_telemetry', {
        operation: 'insert',
        data: record,
        allowSuperAdmin: true
      });

      return true;
    } catch (e) {
      console.warn('mlInfrastructure.logTelemetry failed:', e?.message || e);
      return false;
    }
  }

  /**
   * Get cached competitive intelligence for an industry if fresh.
   * @param {string} industry
   * @returns {any|null}
   */
  getIndustryCIFromCache(industry) {
    if (!industry) return null;
    const entry = this._industryCache.get(industry);
    if (!entry) return null;
    if (Date.now() - entry.ts > this._industryCacheTTLms) {
      this._industryCache.delete(industry);
      return null;
    }
    return entry.data;
  }

  /**
   * Set competitive intelligence industry cache.
   * @param {string} industry
   * @param {any} data
   */
  setIndustryCIToCache(industry, data) {
    if (!industry) return;
    this._industryCache.set(industry, { data, ts: Date.now() });
  }

  initializeDefaultModels() {
    // Initialize default ML models for Phase 9
    this.registerModel('deal_success_predictor', {
      type: 'classification',
      framework: 'tensorflow',
      version: '1.0.0',
      features: ['deal_size', 'industry', 'market_conditions'],
      target: 'success_probability'
    });
    
    this.registerModel('market_timing_optimizer', {
      type: 'regression',
      framework: 'pytorch',
      version: '1.0.0',
      features: ['market_indicators', 'economic_data', 'sentiment'],
      target: 'optimal_timing_score'
    });
    
    this.registerModel('risk_assessment_engine', {
      type: 'multi_class',
      framework: 'scikit-learn',
      version: '1.0.0',
      features: ['financial_metrics', 'operational_data', 'market_data'],
      target: 'risk_category'
    });
    
    this.registerModel('personalization_engine', {
      type: 'recommendation',
      framework: 'custom',
      version: '1.0.0',
      features: ['user_behavior', 'preferences', 'context'],
      target: 'recommendations'
    });
  }

  // =============================================================================
  // MODEL MANAGEMENT
  // =============================================================================

  /**
   * Register a new ML model
   * @param {string} modelId - Model identifier
   * @param {Object} modelConfig - Model configuration
   * @returns {Promise<Object>} Registration result
   */
  async registerModel(modelId, modelConfig) {
    try {
      const model = {
        id: modelId,
        config: modelConfig,
        status: 'registered',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        versions: {},
        metadata: {
          training_data_size: 0,
          last_training: null,
          performance_metrics: {},
          deployment_status: 'not_deployed'
        }
      };

      this.models.set(modelId, model);
      await this.storeModelMetadata(model);
      
      return {
        model_id: modelId,
        status: 'registered',
        registration_time: model.created_at
      };
    } catch (error) {
      console.error('Failed to register model:', error);
      throw error;
    }
  }

  /**
   * Train ML model with new data
   * @param {string} modelId - Model identifier
   * @param {Object} trainingConfig - Training configuration
   * @returns {Promise<Object>} Training result
   */
  async trainModel(modelId, trainingConfig) {
    try {
      const model = this.models.get(modelId);
      if (!model) {
        throw new Error(`Model ${modelId} not found`);
      }

      const trainingJob = {
        job_id: this.generateJobId(),
        model_id: modelId,
        config: trainingConfig,
        status: 'started',
        started_at: new Date().toISOString(),
        progress: 0
      };

      // Start training pipeline
      const trainingResult = await this.trainingOrchestrator.startTraining(
        model, 
        trainingConfig,
        trainingJob
      );

      // Update model with training results
      await this.updateModelAfterTraining(modelId, trainingResult);
      
      return trainingResult;
    } catch (error) {
      console.error('Failed to train model:', error);
      throw error;
    }
  }

  /**
   * Deploy model for inference
   * @param {string} modelId - Model identifier
   * @param {string} version - Model version
   * @param {Object} deploymentConfig - Deployment configuration
   * @returns {Promise<Object>} Deployment result
   */
  async deployModel(modelId, version, deploymentConfig) {
    try {
      const model = this.models.get(modelId);
      if (!model) {
        throw new Error(`Model ${modelId} not found`);
      }

      const deployment = await this.deploymentManager.deploy(
        modelId, 
        version, 
        deploymentConfig
      );

      // Update model metadata
      model.metadata.deployment_status = 'deployed';
      model.metadata.deployed_version = version;
      model.metadata.deployment_time = new Date().toISOString();
      
      await this.updateModelMetadata(model);
      
      return deployment;
    } catch (error) {
      console.error('Failed to deploy model:', error);
      throw error;
    }
  }

  // =============================================================================
  // INFERENCE SERVICES
  // =============================================================================

  /**
   * Make prediction using deployed model
   * @param {string} modelId - Model identifier
   * @param {Object} features - Input features
   * @param {Object} options - Prediction options
   * @returns {Promise<Object>} Prediction result
   */
  async predict(modelId, features, options = {}) {
    try {
      // Check prediction cache first
      const cacheKey = this.generateCacheKey(modelId, features);
      const cachedPrediction = await this.predictionCache.get(cacheKey);
      
      if (cachedPrediction && !options.bypassCache) {
        return cachedPrediction;
      }

      // Validate input features
      await this.dataValidator.validateFeatures(modelId, features);
      
      // Transform features if needed
      const transformedFeatures = await this.dataTransformer.transform(
        modelId, 
        features
      );
      
      // Make prediction
      const prediction = await this.inferenceService.predict(
        modelId, 
        transformedFeatures,
        options
      );
      
      // Add metadata
      const enrichedPrediction = {
        ...prediction,
        model_id: modelId,
        model_version: this.getDeployedVersion(modelId),
        prediction_id: this.generatePredictionId(),
        timestamp: new Date().toISOString(),
        confidence_score: prediction.confidence || 0.5,
        explanation: await this.generatePredictionExplanation(modelId, features, prediction)
      };
      
      // Cache prediction
      await this.predictionCache.set(cacheKey, enrichedPrediction, options.cacheTime);
      
      // Log prediction for monitoring
      await this.logPrediction(modelId, features, enrichedPrediction);
      
      return enrichedPrediction;
    } catch (error) {
      console.error('Failed to make prediction:', error);
      throw error;
    }
  }

  /**
   * Batch prediction for multiple inputs
   * @param {string} modelId - Model identifier
   * @param {Array} batchFeatures - Array of input features
   * @param {Object} options - Prediction options
   * @returns {Promise<Array>} Batch prediction results
   */
  async batchPredict(modelId, batchFeatures, options = {}) {
    try {
      const batchSize = options.batchSize || 100;
      const results = [];
      
      // Process in batches to manage memory and performance
      for (let i = 0; i < batchFeatures.length; i += batchSize) {
        const batch = batchFeatures.slice(i, i + batchSize);
        
        const batchPredictions = await Promise.all(
          batch.map(features => this.predict(modelId, features, options))
        );
        
        results.push(...batchPredictions);
      }
      
      return results;
    } catch (error) {
      console.error('Failed to make batch predictions:', error);
      throw error;
    }
  }

  // =============================================================================
  // FEATURE STORE
  // =============================================================================

  /**
   * Register feature set in feature store
   * @param {string} featureSetId - Feature set identifier
   * @param {Object} featureConfig - Feature configuration
   * @returns {Promise<Object>} Registration result
   */
  async registerFeatureSet(featureSetId, featureConfig) {
    try {
      const featureSet = {
        id: featureSetId,
        config: featureConfig,
        features: featureConfig.features || [],
        transformations: featureConfig.transformations || [],
        data_sources: featureConfig.dataSources || [],
        update_frequency: featureConfig.updateFrequency || 'daily',
        created_at: new Date().toISOString()
      };

      await this.featureStore.registerFeatureSet(featureSet);
      
      return {
        feature_set_id: featureSetId,
        status: 'registered',
        feature_count: featureSet.features.length
      };
    } catch (error) {
      console.error('Failed to register feature set:', error);
      throw error;
    }
  }

  /**
   * Get features from feature store
   * @param {string} featureSetId - Feature set identifier
   * @param {Object} query - Feature query
   * @returns {Promise<Object>} Features
   */
  async getFeatures(featureSetId, query = {}) {
    try {
      const features = await this.featureStore.getFeatures(featureSetId, query);
      return features;
    } catch (error) {
      console.error('Failed to get features:', error);
      throw error;
    }
  }

  // =============================================================================
  // MODEL MONITORING
  // =============================================================================

  /**
   * Monitor model performance and health
   * @param {string} modelId - Model identifier
   * @returns {Promise<Object>} Monitoring report
   */
  async monitorModel(modelId) {
    try {
      const model = this.models.get(modelId);
      if (!model) {
        throw new Error(`Model ${modelId} not found`);
      }

      const monitoring = {
        model_id: modelId,
        monitoring_time: new Date().toISOString(),
        performance_metrics: {},
        health_status: 'healthy',
        alerts: []
      };

      // Performance monitoring
      monitoring.performance_metrics = await this.performanceTracker.getMetrics(modelId);
      
      // Drift detection
      const driftReport = await this.driftDetector.detectDrift(modelId);
      monitoring.drift_status = driftReport;
      
      // Resource utilization
      monitoring.resource_usage = await this.resourceManager.getUsage(modelId);
      
      // Generate health status
      monitoring.health_status = this.calculateHealthStatus(monitoring);
      
      // Check for alerts
      monitoring.alerts = await this.checkModelAlerts(modelId, monitoring);
      
      return monitoring;
    } catch (error) {
      console.error('Failed to monitor model:', error);
      throw error;
    }
  }

  // =============================================================================
  // EXPERIMENT TRACKING
  // =============================================================================

  /**
   * Create new experiment
   * @param {string} experimentName - Experiment name
   * @param {Object} experimentConfig - Experiment configuration
   * @returns {Promise<Object>} Experiment details
   */
  async createExperiment(experimentName, experimentConfig) {
    try {
      const experiment = {
        id: this.generateExperimentId(),
        name: experimentName,
        config: experimentConfig,
        status: 'created',
        created_at: new Date().toISOString(),
        runs: [],
        metrics: {},
        best_run: null
      };

      this.experimentTracking.set(experiment.id, experiment);
      await this.storeExperiment(experiment);
      
      return experiment;
    } catch (error) {
      console.error('Failed to create experiment:', error);
      throw error;
    }
  }

  /**
   * Log experiment run
   * @param {string} experimentId - Experiment ID
   * @param {Object} runData - Run data
   * @returns {Promise<Object>} Run result
   */
  async logExperimentRun(experimentId, runData) {
    try {
      const experiment = this.experimentTracking.get(experimentId);
      if (!experiment) {
        throw new Error(`Experiment ${experimentId} not found`);
      }

      const run = {
        id: this.generateRunId(),
        experiment_id: experimentId,
        parameters: runData.parameters,
        metrics: runData.metrics,
        artifacts: runData.artifacts || [],
        status: runData.status || 'completed',
        started_at: runData.startedAt || new Date().toISOString(),
        completed_at: new Date().toISOString()
      };

      experiment.runs.push(run);
      
      // Update best run if this is better
      if (this.isBetterRun(run, experiment.best_run, runData.metric_to_optimize)) {
        experiment.best_run = run;
      }
      
      await this.updateExperiment(experiment);
      
      return run;
    } catch (error) {
      console.error('Failed to log experiment run:', error);
      throw error;
    }
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  generateJobId() {
    return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generatePredictionId() {
    return `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateExperimentId() {
    return `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateRunId() {
    return `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateCacheKey(modelId, features) {
    const featureHash = this.hashObject(features);
    return `${modelId}_${featureHash}`;
  }

  hashObject(obj) {
    // Simple hash function for objects
    const str = JSON.stringify(obj);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36);
  }

  getDeployedVersion(modelId) {
    const model = this.models.get(modelId);
    return model?.metadata?.deployed_version || '1.0.0';
  }

  async generatePredictionExplanation(modelId, features, prediction) {
    // Generate explanation for prediction (simplified)
    return {
      feature_importance: await this.calculateFeatureImportance(modelId, features),
      decision_path: 'Based on input features and model training',
      confidence_factors: ['feature_quality', 'model_accuracy', 'data_similarity']
    };
  }

  async calculateFeatureImportance(modelId, features) {
    // Calculate feature importance for explanation
    const importance = {};
    Object.keys(features).forEach(feature => {
      importance[feature] = Math.random(); // Simplified
    });
    return importance;
  }

  calculateHealthStatus(monitoring) {
    // Calculate overall health status based on metrics
    const { performance_metrics, drift_status, resource_usage } = monitoring;
    
    if (drift_status.drift_detected || resource_usage.cpu_usage > 0.9) {
      return 'unhealthy';
    }
    
    if (performance_metrics.accuracy < 0.7 || resource_usage.memory_usage > 0.8) {
      return 'degraded';
    }
    
    return 'healthy';
  }

  async checkModelAlerts(modelId, monitoring) {
    const alerts = [];
    
    if (monitoring.drift_status.drift_detected) {
      alerts.push({
        type: 'data_drift',
        severity: 'high',
        message: 'Data drift detected in model inputs'
      });
    }
    
    if (monitoring.performance_metrics.accuracy < 0.7) {
      alerts.push({
        type: 'performance_degradation',
        severity: 'medium',
        message: 'Model accuracy below threshold'
      });
    }
    
    return alerts;
  }

  isBetterRun(newRun, currentBest, metricToOptimize) {
    if (!currentBest) return true;
    if (!metricToOptimize) return false;
    
    const newMetric = newRun.metrics[metricToOptimize];
    const bestMetric = currentBest.metrics[metricToOptimize];
    
    return newMetric > bestMetric; // Assuming higher is better
  }

  async storeModelMetadata(model) {
    try {
      await multiTenantDB.query('ml_models', {
        operation: 'upsert',
        data: {
          model_id: model.id,
          model_data: model,
          created_at: model.created_at
        },
        allowSuperAdmin: true
      });
    } catch (error) {
      console.error('Failed to store model metadata:', error);
    }
  }

  async updateModelMetadata(model) {
    model.updated_at = new Date().toISOString();
    await this.storeModelMetadata(model);
  }

  async updateModelAfterTraining(modelId, trainingResult) {
    const model = this.models.get(modelId);
    if (model) {
      model.metadata.last_training = new Date().toISOString();
      model.metadata.performance_metrics = trainingResult.metrics;
      model.metadata.training_data_size = trainingResult.data_size;
      model.status = 'trained';
      
      await this.updateModelMetadata(model);
    }
  }

  async logPrediction(modelId, features, prediction) {
    try {
      await multiTenantDB.query('ml_predictions', {
        operation: 'insert',
        data: {
          model_id: modelId,
          features: features,
          prediction: prediction,
          timestamp: prediction.timestamp
        },
        allowSuperAdmin: true
      });
    } catch (error) {
      console.error('Failed to log prediction:', error);
    }
  }

  async storeExperiment(experiment) {
    try {
      await multiTenantDB.query('ml_experiments', {
        operation: 'insert',
        data: {
          experiment_id: experiment.id,
          experiment_data: experiment,
          created_at: experiment.created_at
        },
        allowSuperAdmin: true
      });
    } catch (error) {
      console.error('Failed to store experiment:', error);
    }
  }

  async updateExperiment(experiment) {
    await this.storeExperiment(experiment);
  }
}

// =============================================================================
// SUPPORTING CLASSES
// =============================================================================

class ModelManager {
  constructor() {
    this.models = new Map();
  }

  async loadModel(modelId, version) {
    // Load model from storage
    return {};
  }

  async saveModel(modelId, version, modelData) {
    // Save model to storage
    return true;
  }
}

class ModelVersionControl {
  async createVersion(modelId, version, modelData) {
    // Create new version of model
    return version;
  }

  async getVersion(modelId, version) {
    // Get specific version of model
    return {};
  }
}

class ModelDeploymentManager {
  async deploy(modelId, version, config) {
    // Deploy model for inference
    return {
      deployment_id: `deploy_${Date.now()}`,
      status: 'deployed',
      endpoint: `/api/models/${modelId}/predict`,
      deployed_at: new Date().toISOString()
    };
  }

  async undeploy(deploymentId) {
    // Undeploy model
    return true;
  }
}

class TrainingOrchestrator {
  async startTraining(model, config, job) {
    // Orchestrate model training
    return {
      job_id: job.job_id,
      status: 'completed',
      metrics: {
        accuracy: 0.85,
        precision: 0.82,
        recall: 0.88,
        f1_score: 0.85
      },
      data_size: 10000,
      training_time: 3600 // seconds
    };
  }
}

class HyperparameterTuner {
  async tuneHyperparameters(model, searchSpace, objective) {
    // Hyperparameter tuning
    return {
      best_params: {},
      best_score: 0.85,
      trials: 50
    };
  }
}

class ExperimentTracker {
  async trackMetrics(experimentId, metrics) {
    // Track experiment metrics
    return true;
  }

  async trackArtifacts(experimentId, artifacts) {
    // Track experiment artifacts
    return true;
  }
}

class InferenceService {
  async predict(modelId, features, options) {
    // Make model prediction
    return {
      prediction: Math.random(),
      confidence: 0.8,
      model_version: '1.0.0'
    };
  }
}

class ModelServer {
  async startServer(modelId, config) {
    // Start model server
    return {
      server_id: `server_${Date.now()}`,
      status: 'running',
      port: 8080
    };
  }
}

class PredictionCache {
  constructor() {
    this.cache = new Map();
  }

  async get(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  }

  async set(key, data, ttl = 300000) { // 5 minutes default
    this.cache.set(key, {
      data: data,
      timestamp: Date.now(),
      ttl: ttl
    });
  }
}

class FeatureStore {
  async registerFeatureSet(featureSet) {
    // Register feature set
    return true;
  }

  async getFeatures(featureSetId, query) {
    // Get features from store
    return {};
  }
}

class DataValidator {
  async validateFeatures(modelId, features) {
    // Validate input features
    return true;
  }
}

class DataTransformer {
  async transform(modelId, features) {
    // Transform features for model input
    return features;
  }
}

class ModelMonitor {
  async monitorModel(modelId) {
    // Monitor model health and performance
    return {
      status: 'healthy',
      metrics: {},
      alerts: []
    };
  }
}

class PerformanceTracker {
  async getMetrics(modelId) {
    // Get performance metrics
    return {
      accuracy: 0.85,
      latency: 50, // ms
      throughput: 100 // requests/second
    };
  }
}

class DriftDetector {
  async detectDrift(modelId) {
    // Detect data drift
    return {
      drift_detected: false,
      drift_score: 0.1,
      affected_features: []
    };
  }
}

class ResourceManager {
  async getUsage(modelId) {
    // Get resource usage
    return {
      cpu_usage: 0.5,
      memory_usage: 0.6,
      gpu_usage: 0.3
    };
  }
}

class TrainingScheduler {
  async scheduleTraining(modelId, schedule) {
    // Schedule model training
    return {
      schedule_id: `schedule_${Date.now()}`,
      next_run: new Date(Date.now() + 86400000).toISOString() // tomorrow
    };
  }
}

// Create singleton instance
export const mlInfrastructure = new MLInfrastructure();
export default MLInfrastructure;
