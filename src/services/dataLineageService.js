import { v4 as uuidv4 } from 'uuid';
import { auditService } from './auditService';

class DataLineageService {
  constructor() {
    this.lineageGraph = new Map();
    this.calculationHistory = new Map();
    this.dependencies = new Map();
    this.validators = new Map();
  }

  // Register a new data node in the lineage graph
  registerDataNode(nodeId, metadata = {}) {
    const node = {
      id: nodeId,
      type: metadata.type || 'unknown', // 'source', 'calculated', 'derived', 'external'
      name: metadata.name || nodeId,
      description: metadata.description || '',
      dataClassification: metadata.dataClassification || 'internal',
      source: metadata.source || null, // Original source of data
      createdAt: new Date().toISOString(),
      createdBy: metadata.createdBy || 'system',
      version: metadata.version || '1.0.0',
      schema: metadata.schema || {},
      validationRules: metadata.validationRules || [],
      retentionPeriod: metadata.retentionPeriod || 7, // years
      dependencies: new Set(),
      dependents: new Set(),
      calculations: [],
      auditTrail: []
    };

    this.lineageGraph.set(nodeId, node);
    
    // Log data registration
    auditService.logDataAccess('data_node', nodeId, 'create');
    
    return node;
  }

  // Track a financial calculation with full lineage
  trackCalculation(calculationId, config) {
    const {
      formula,
      inputs,
      outputs,
      method,
      assumptions,
      dealId,
      userId,
      component,
      metadata = {}
    } = config;

    const calculation = {
      id: calculationId,
      formula,
      method,
      assumptions: { ...assumptions },
      inputs: this.captureInputSnapshot(inputs),
      outputs: this.captureOutputSnapshot(outputs),
      dependencies: this.resolveDependencies(inputs),
      timestamp: new Date().toISOString(),
      dealId,
      userId,
      component,
      executionContext: {
        userAgent: navigator.userAgent,
        sessionId: auditService.sessionId,
        version: metadata.version || '1.0.0'
      },
      validation: {
        status: 'pending',
        rules: [],
        warnings: [],
        errors: []
      },
      lineage: {
        sources: [],
        transformations: [],
        derivations: []
      }
    };

    // Build lineage chain
    this.buildLineageChain(calculation);
    
    // Validate calculation
    this.validateCalculation(calculation);
    
    // Store in history
    this.calculationHistory.set(calculationId, calculation);
    
    // Update dependencies
    this.updateDependencies(calculation);
    
    // Log the calculation
    auditService.logFinancialCalculation(
      method,
      calculation.inputs,
      calculation.outputs,
      formula
    );

    return calculation;
  }

  // Capture input data with lineage information
  captureInputSnapshot(inputs) {
    const snapshot = {};
    
    for (const [key, value] of Object.entries(inputs)) {
      snapshot[key] = {
        value,
        type: typeof value,
        source: this.getDataSource(key),
        timestamp: new Date().toISOString(),
        lineageId: this.getLineageId(key),
        confidence: this.getDataConfidence(key),
        validationStatus: this.getValidationStatus(key)
      };
    }
    
    return snapshot;
  }

  // Capture output data with metadata
  captureOutputSnapshot(outputs) {
    const snapshot = {};
    
    for (const [key, value] of Object.entries(outputs)) {
      snapshot[key] = {
        value,
        type: typeof value,
        timestamp: new Date().toISOString(),
        derivedFrom: this.getDerivationChain(key),
        confidence: this.calculateOutputConfidence(key, value),
        validationStatus: 'calculated'
      };
    }
    
    return snapshot;
  }

  // Build complete lineage chain for a calculation
  buildLineageChain(calculation) {
    const { inputs } = calculation;
    const lineage = {
      sources: [],
      transformations: [],
      derivations: []
    };

    // Trace source data
    for (const [inputKey, inputData] of Object.entries(inputs)) {
      const sourceChain = this.traceDataSource(inputKey);
      lineage.sources.push({
        inputKey,
        sourceChain,
        confidence: inputData.confidence,
        lastModified: inputData.timestamp
      });
    }

    // Record transformations
    lineage.transformations.push({
      method: calculation.method,
      formula: calculation.formula,
      assumptions: calculation.assumptions,
      timestamp: calculation.timestamp
    });

    // Track derivations
    for (const [outputKey, outputData] of Object.entries(calculation.outputs)) {
      lineage.derivations.push({
        outputKey,
        derivedFrom: Object.keys(inputs),
        derivationMethod: calculation.method,
        confidence: outputData.confidence
      });
    }

    calculation.lineage = lineage;
  }

  // Trace data back to its original source
  traceDataSource(dataKey, visited = new Set()) {
    if (visited.has(dataKey)) {
      return { error: 'Circular dependency detected', path: Array.from(visited) };
    }

    visited.add(dataKey);
    
    const node = this.lineageGraph.get(dataKey);
    if (!node) {
      return { source: 'unknown', path: [dataKey] };
    }

    if (node.type === 'source') {
      return { 
        source: node.source || 'original',
        path: [dataKey],
        metadata: {
          createdAt: node.createdAt,
          createdBy: node.createdBy,
          dataClassification: node.dataClassification
        }
      };
    }

    // For calculated/derived data, trace further back
    const dependencies = Array.from(node.dependencies);
    const upstreamSources = dependencies.map(dep => 
      this.traceDataSource(dep, new Set(visited))
    );

    return {
      source: 'calculated',
      path: [dataKey, ...dependencies],
      upstreamSources,
      metadata: {
        createdAt: node.createdAt,
        createdBy: node.createdBy,
        dataClassification: node.dataClassification
      }
    };
  }

  // Validate calculation against business rules
  validateCalculation(calculation) {
    const validation = calculation.validation;
    
    // Check input data quality
    for (const [inputKey, inputData] of Object.entries(calculation.inputs)) {
      const node = this.lineageGraph.get(inputKey);
      if (node) {
        // Apply validation rules
        node.validationRules.forEach(rule => {
          const result = this.applyValidationRule(rule, inputData.value);
          if (!result.valid) {
            validation.errors.push({
              inputKey,
              rule: rule.name,
              message: result.message,
              severity: rule.severity || 'error'
            });
          }
        });
      }
    }

    // Business logic validation
    this.validateBusinessLogic(calculation);
    
    // Cross-reference validation
    this.validateCrossReferences(calculation);
    
    // Set overall status
    validation.status = validation.errors.length > 0 ? 'failed' : 
                      validation.warnings.length > 0 ? 'warning' : 'passed';
  }

  // Apply a specific validation rule
  applyValidationRule(rule, value) {
    switch (rule.type) {
      case 'range':
        return this.validateRange(value, rule.min, rule.max, rule.message);
      case 'format':
        return this.validateFormat(value, rule.pattern, rule.message);
      case 'required':
        return this.validateRequired(value, rule.message);
      case 'custom':
        return rule.validator(value);
      default:
        return { valid: true };
    }
  }

  // Range validation
  validateRange(value, min, max, message) {
    const numValue = parseFloat(value);
    const valid = !isNaN(numValue) && numValue >= min && numValue <= max;
    return {
      valid,
      message: valid ? null : message || `Value must be between ${min} and ${max}`
    };
  }

  // Format validation
  validateFormat(value, pattern, message) {
    const regex = new RegExp(pattern);
    const valid = regex.test(value);
    return {
      valid,
      message: valid ? null : message || 'Invalid format'
    };
  }

  // Required field validation
  validateRequired(value, message) {
    const valid = value !== null && value !== undefined && value !== '';
    return {
      valid,
      message: valid ? null : message || 'This field is required'
    };
  }

  // Validate business logic
  validateBusinessLogic(calculation) {
    const { method, inputs, outputs } = calculation;
    
    // Example: DCF validation
    if (method === 'dcf') {
      // Discount rate should be reasonable
      if (inputs.discountRate?.value > 50) {
        calculation.validation.warnings.push({
          message: 'Discount rate seems unusually high',
          severity: 'warning',
          code: 'HIGH_DISCOUNT_RATE'
        });
      }
      
      // Terminal growth rate should be reasonable
      if (inputs.terminalGrowthRate?.value > 5) {
        calculation.validation.warnings.push({
          message: 'Terminal growth rate exceeds typical long-term GDP growth',
          severity: 'warning',
          code: 'HIGH_TERMINAL_GROWTH'
        });
      }
    }

    // Example: Ratio validation
    if (method === 'ratio_analysis') {
      // Debt-to-equity ratio validation
      if (outputs.debtToEquityRatio?.value > 5) {
        calculation.validation.warnings.push({
          message: 'Debt-to-equity ratio indicates high leverage risk',
          severity: 'warning',
          code: 'HIGH_LEVERAGE'
        });
      }
    }
  }

  // Cross-reference with other calculations
  validateCrossReferences(calculation) {
    // Check for consistency with related calculations
    const relatedCalculations = this.findRelatedCalculations(calculation.dealId, calculation.method);
    
    relatedCalculations.forEach(related => {
      const variance = this.calculateVariance(calculation, related);
      if (variance > 0.2) { // 20% variance threshold
        calculation.validation.warnings.push({
          message: `Significant variance with related calculation ${related.id}`,
          severity: 'warning',
          code: 'HIGH_VARIANCE',
          details: { variance, relatedId: related.id }
        });
      }
    });
  }

  // Calculate confidence score for derived data
  calculateOutputConfidence(outputKey, value) {
    // Base confidence starts at 100%
    let confidence = 1.0;
    
    // Reduce confidence based on input data confidence
    const derivationChain = this.getDerivationChain(outputKey);
    derivationChain.forEach(input => {
      const inputConfidence = this.getDataConfidence(input);
      confidence *= inputConfidence;
    });
    
    // Reduce confidence based on complexity
    const complexityFactor = Math.max(0.8, 1 - (derivationChain.length * 0.05));
    confidence *= complexityFactor;
    
    return Math.max(0.1, confidence); // Minimum 10% confidence
  }

  // Get data source information
  getDataSource(dataKey) {
    const node = this.lineageGraph.get(dataKey);
    return node ? node.source : 'unknown';
  }

  // Get lineage ID for tracking
  getLineageId(dataKey) {
    const node = this.lineageGraph.get(dataKey);
    return node ? node.id : null;
  }

  // Get data confidence score
  getDataConfidence(dataKey) {
    const node = this.lineageGraph.get(dataKey);
    return node ? node.metadata?.confidence || 0.8 : 0.5;
  }

  // Get validation status
  getValidationStatus(dataKey) {
    const node = this.lineageGraph.get(dataKey);
    return node ? node.metadata?.validationStatus || 'unknown' : 'unknown';
  }

  // Get derivation chain
  getDerivationChain(dataKey) {
    const node = this.lineageGraph.get(dataKey);
    return node ? Array.from(node.dependencies) : [];
  }

  // Update dependencies between data nodes
  updateDependencies(calculation) {
    const { inputs, outputs } = calculation;
    
    // Create output nodes if they don't exist
    for (const outputKey of Object.keys(outputs)) {
      if (!this.lineageGraph.has(outputKey)) {
        this.registerDataNode(outputKey, {
          type: 'calculated',
          name: outputKey,
          dataClassification: 'restricted'
        });
      }
    }
    
    // Update dependency relationships
    for (const outputKey of Object.keys(outputs)) {
      const outputNode = this.lineageGraph.get(outputKey);
      for (const inputKey of Object.keys(inputs)) {
        outputNode.dependencies.add(inputKey);
        
        const inputNode = this.lineageGraph.get(inputKey);
        if (inputNode) {
          inputNode.dependents.add(outputKey);
        }
      }
    }
  }

  // Generate lineage report
  generateLineageReport(calculationId) {
    const calculation = this.calculationHistory.get(calculationId);
    if (!calculation) {
      return null;
    }

    const report = {
      calculationId,
      dealId: calculation.dealId,
      method: calculation.method,
      timestamp: calculation.timestamp,
      validation: calculation.validation,
      dataQuality: this.assessDataQuality(calculation),
      lineage: {
        inputSources: {},
        transformationChain: [],
        outputDependents: {}
      },
      compliance: {
        retentionStatus: this.checkRetentionCompliance(calculation),
        auditReadiness: this.assessAuditReadiness(calculation),
        regulatoryFlags: this.checkRegulatoryFlags(calculation)
      }
    };

    // Map input sources
    for (const [inputKey, inputData] of Object.entries(calculation.inputs)) {
      report.lineage.inputSources[inputKey] = this.traceDataSource(inputKey);
    }

    // Build transformation chain
    report.lineage.transformationChain = this.buildTransformationChain(calculationId);

    // Map output dependents
    for (const outputKey of Object.keys(calculation.outputs)) {
      report.lineage.outputDependents[outputKey] = this.findDependents(outputKey);
    }

    return report;
  }

  // Assess overall data quality
  assessDataQuality(calculation) {
    let totalConfidence = 0;
    let inputCount = 0;

    for (const [inputKey, inputData] of Object.entries(calculation.inputs)) {
      totalConfidence += inputData.confidence || 0.5;
      inputCount++;
    }

    const avgConfidence = inputCount > 0 ? totalConfidence / inputCount : 0.5;
    const validationScore = calculation.validation.status === 'passed' ? 1.0 : 
                           calculation.validation.status === 'warning' ? 0.7 : 0.3;

    return {
      overallScore: (avgConfidence * 0.6 + validationScore * 0.4),
      confidence: avgConfidence,
      validationStatus: calculation.validation.status,
      issues: [
        ...calculation.validation.errors,
        ...calculation.validation.warnings
      ]
    };
  }

  // Check retention policy compliance
  checkRetentionCompliance(calculation) {
    const retentionPeriod = 7; // 7 years for financial calculations
    const calculationAge = (new Date() - new Date(calculation.timestamp)) / (1000 * 60 * 60 * 24 * 365);
    
    return {
      compliant: calculationAge < retentionPeriod,
      retentionPeriod,
      age: calculationAge,
      expirationDate: new Date(new Date(calculation.timestamp).getTime() + retentionPeriod * 365 * 24 * 60 * 60 * 1000).toISOString()
    };
  }

  // Assess audit readiness
  assessAuditReadiness(calculation) {
    const criteria = {
      hasCompleteLineage: calculation.lineage.sources.length > 0,
      hasValidation: calculation.validation.status !== 'pending',
      hasAuditTrail: true, // Assuming audit service provides this
      hasDocumentation: calculation.formula && calculation.method,
      hasApprovals: false // Would need to check approval workflow
    };

    const score = Object.values(criteria).filter(Boolean).length / Object.keys(criteria).length;

    return {
      score,
      criteria,
      ready: score >= 0.8,
      recommendations: this.generateAuditRecommendations(criteria)
    };
  }

  // Generate audit recommendations
  generateAuditRecommendations(criteria) {
    const recommendations = [];

    if (!criteria.hasCompleteLineage) {
      recommendations.push('Complete data lineage documentation required');
    }
    if (!criteria.hasValidation) {
      recommendations.push('Validation of calculation inputs and outputs required');
    }
    if (!criteria.hasDocumentation) {
      recommendations.push('Formula and methodology documentation required');
    }
    if (!criteria.hasApprovals) {
      recommendations.push('Approval workflow completion required');
    }

    return recommendations;
  }

  // Check for regulatory compliance flags
  checkRegulatoryFlags(calculation) {
    const flags = [];

    // Check for high-risk calculations
    if (calculation.outputs.enterpriseValue?.value > 100000000) { // $100M+
      flags.push({
        type: 'materiality',
        message: 'Material valuation requires additional review',
        regulation: 'SEC'
      });
    }

    // Check for data classification issues
    if (calculation.inputs.some(input => input.dataClassification === 'secret')) {
      flags.push({
        type: 'data_classification',
        message: 'Secret data requires enhanced controls',
        regulation: 'Internal'
      });
    }

    return flags;
  }

  // Find related calculations for cross-validation
  findRelatedCalculations(dealId, method) {
    const related = [];
    
    for (const [id, calc] of this.calculationHistory) {
      if (calc.dealId === dealId && calc.method === method) {
        related.push(calc);
      }
    }
    
    return related;
  }

  // Calculate variance between calculations
  calculateVariance(calc1, calc2) {
    // Simple variance calculation for demonstration
    // In practice, this would be more sophisticated
    const val1 = calc1.outputs.enterpriseValue?.value || 0;
    const val2 = calc2.outputs.enterpriseValue?.value || 0;
    
    if (val1 === 0 && val2 === 0) return 0;
    if (val1 === 0 || val2 === 0) return 1;
    
    return Math.abs(val1 - val2) / Math.max(val1, val2);
  }
}

export const dataLineageService = new DataLineageService();
export default dataLineageService;