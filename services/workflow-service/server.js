import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { EventEmitter } from 'events';
import { Worker } from 'worker_threads';
import Bull from 'bull';
import { connectionManager } from '../../src/infrastructure/database/ConnectionManager.js';
import { cacheManager } from '../../src/infrastructure/cache/CacheManager.js';

class ScalableWorkflowEngine extends EventEmitter {
  constructor() {
    super();
    this.workerPool = [];
    this.maxWorkers = 4;
    this.queue = new Bull('workflow-tasks', {
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD
      }
    });
    
    this.setupQueue();
  }

  setupQueue() {
    // Process workflow steps
    this.queue.process('process-step', async (job) => {
      const { instanceId, stepId, tenantId, data } = job.data;
      return this.processWorkflowStep(instanceId, stepId, tenantId, data);
    });

    // Process workflow completion
    this.queue.process('complete-workflow', async (job) => {
      const { instanceId, tenantId } = job.data;
      return this.completeWorkflow(instanceId, tenantId);
    });

    // Error handling
    this.queue.on('failed', (job, err) => {
      console.error(`Workflow job ${job.id} failed:`, err);
      this.emit('stepFailed', { jobId: job.id, error: err.message });
    });

    this.queue.on('completed', (job, result) => {
      console.log(`Workflow job ${job.id} completed:`, result);
      this.emit('stepCompleted', { jobId: job.id, result });
    });
  }

  async processWorkflowStep(instanceId, stepId, tenantId, data) {
    try {
      // Get step definition
      const stepQuery = `
        SELECT ws.*, wt.definition
        FROM workflow_steps ws
        JOIN workflow_instances wi ON ws.instance_id = wi.id
        JOIN workflow_templates wt ON wi.template_id = wt.id
        WHERE ws.id = $1 AND wi.tenant_id = $2
      `;

      const stepQueryResult = await connectionManager.executeQuery(
        tenantId,
        stepQuery,
        [stepId, tenantId],
        { type: 'read' }
      );

      if (stepQueryResult.rows.length === 0) {
        throw new Error('Workflow step not found');
      }

      const step = stepQueryResult.rows[0];
      const workflowDefinition = step.definition;

      // Update step status to running
      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_steps SET status = 'running', started_at = NOW() WHERE id = $1`,
        [stepId],
        { type: 'write' }
      );

      // Execute step logic based on step type
      const stepResult = await this.executeStepLogic(step, data, tenantId);

      // Update step status to completed
      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_steps 
         SET status = 'completed', completed_at = NOW(), output_data = $2 
         WHERE id = $1`,
        [stepId, JSON.stringify(stepResult)],
        { type: 'write' }
      );

      // Check if all steps are completed
      const completionCheck = await connectionManager.executeQuery(
        tenantId,
        `SELECT COUNT(*) as total, 
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed
         FROM workflow_steps 
         WHERE instance_id = $1`,
        [instanceId],
        { type: 'read' }
      );

      const { total, completed } = completionCheck.rows[0];
      
      if (parseInt(total) === parseInt(completed)) {
        // All steps completed, queue workflow completion
        await this.queue.add('complete-workflow', {
          instanceId,
          tenantId
        });
      } else {
        // Queue next steps if conditions are met
        await this.queueNextSteps(instanceId, tenantId);
      }

      return stepResult;

    } catch (error) {
      // Update step status to failed
      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_steps 
         SET status = 'failed', completed_at = NOW(), error_message = $2 
         WHERE id = $1`,
        [stepId, error.message],
        { type: 'write' }
      );

      throw error;
    }
  }

  async executeStepLogic(step, data, tenantId) {
    switch (step.step_type) {
      case 'data_validation':
        return this.executeDataValidation(step, data, tenantId);
      
      case 'financial_calculation':
        return this.executeFinancialCalculation(step, data, tenantId);
      
      case 'ai_analysis':
        return this.executeAIAnalysis(step, data, tenantId);
      
      case 'document_generation':
        return this.executeDocumentGeneration(step, data, tenantId);
      
      case 'notification':
        return this.executeNotification(step, data, tenantId);
      
      case 'approval_gate':
        return this.executeApprovalGate(step, data, tenantId);
      
      default:
        throw new Error(`Unknown step type: ${step.step_type}`);
    }
  }

  async executeDataValidation(step, data, tenantId) {
    const rules = step.configuration?.validationRules || [];
    const errors = [];

    for (const rule of rules) {
      if (!this.validateRule(data, rule)) {
        errors.push(`Validation failed: ${rule.message}`);
      }
    }

    if (errors.length > 0) {
      throw new Error(`Data validation failed: ${errors.join(', ')}`);
    }

    return { valid: true, validatedData: data };
  }

  async executeFinancialCalculation(step, data, tenantId) {
    const calculationType = step.configuration?.calculationType;
    
    switch (calculationType) {
      case 'dcf':
        return this.calculateDCF(data);
      case 'lbo':
        return this.calculateLBO(data);
      case 'comparables':
        return this.calculateComparables(data, tenantId);
      default:
        throw new Error(`Unknown calculation type: ${calculationType}`);
    }
  }

  async executeAIAnalysis(step, data, tenantId) {
    // Integration with AI service
    const analysisType = step.configuration?.analysisType;
    
    // This would integrate with the AI orchestration service
    return {
      analysisType,
      results: {
        summary: 'AI analysis placeholder',
        insights: [],
        recommendations: []
      }
    };
  }

  async executeDocumentGeneration(step, data, tenantId) {
    const templateId = step.configuration?.templateId;
    
    // Document generation logic
    return {
      documentId: 'generated-doc-id',
      documentUrl: '/documents/generated-doc.pdf',
      templateUsed: templateId
    };
  }

  async executeNotification(step, data, tenantId) {
    const recipients = step.configuration?.recipients || [];
    const message = step.configuration?.message || '';
    
    // Send notifications (email, SMS, in-app)
    return {
      notificationsSent: recipients.length,
      recipients,
      message
    };
  }

  async executeApprovalGate(step, data, tenantId) {
    const approvers = step.configuration?.approvers || [];
    
    // Create approval requests
    for (const approverId of approvers) {
      await connectionManager.executeQuery(
        tenantId,
        `INSERT INTO workflow_approvals (step_id, approver_user_id, status, created_at)
         VALUES ($1, $2, 'pending', NOW())`,
        [step.id, approverId],
        { type: 'write' }
      );
    }

    return {
      approvalsPending: approvers.length,
      approvers
    };
  }

  validateRule(data, rule) {
    // Implement validation rule logic
    switch (rule.type) {
      case 'required':
        return data[rule.field] !== undefined && data[rule.field] !== null && data[rule.field] !== '';
      case 'numeric':
        return !isNaN(Number(data[rule.field]));
      case 'range':
        const value = Number(data[rule.field]);
        return value >= rule.min && value <= rule.max;
      default:
        return true;
    }
  }

  calculateDCF(data) {
    // DCF calculation logic
    const { cashFlows, discountRate, terminalGrowthRate } = data;
    
    let npv = 0;
    for (let i = 0; i < cashFlows.length; i++) {
      npv += cashFlows[i] / Math.pow(1 + discountRate, i + 1);
    }

    const terminalValue = (cashFlows[cashFlows.length - 1] * (1 + terminalGrowthRate)) / 
                         (discountRate - terminalGrowthRate);
    npv += terminalValue / Math.pow(1 + discountRate, cashFlows.length);

    return {
      npv,
      terminalValue,
      presentValueOfCashFlows: npv - terminalValue / Math.pow(1 + discountRate, cashFlows.length)
    };
  }

  calculateLBO(data) {
    // LBO calculation logic
    const { purchasePrice, debt, equity, projectedReturns } = data;
    
    const totalInvestment = purchasePrice;
    const debtToEquityRatio = debt / equity;
    const projectedExit = projectedReturns.reduce((sum, ret) => sum + ret, 0);
    
    const irr = Math.pow(projectedExit / equity, 1 / projectedReturns.length) - 1;
    const moic = projectedExit / equity;

    return {
      irr,
      moic,
      debtToEquityRatio,
      totalInvestment
    };
  }

  async calculateComparables(data, tenantId) {
    // Comparable company analysis
    const { industry, metrics } = data;
    
    const comparablesQuery = `
      SELECT AVG(revenue_multiple) as avg_revenue_multiple,
             AVG(ebitda_multiple) as avg_ebitda_multiple,
             PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY revenue_multiple) as median_revenue_multiple,
             PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ebitda_multiple) as median_ebitda_multiple
      FROM financial_models fm
      JOIN deals d ON fm.deal_id = d.id
      WHERE d.industry = $1 AND d.tenant_id = $2
    `;

    const result = await connectionManager.executeQuery(
      tenantId,
      comparablesQuery,
      [industry, tenantId],
      { type: 'read' }
    );

    return result.rows[0] || {
      avg_revenue_multiple: 0,
      avg_ebitda_multiple: 0,
      median_revenue_multiple: 0,
      median_ebitda_multiple: 0
    };
  }

  async queueNextSteps(instanceId, tenantId) {
    // Get pending steps that have their dependencies met
    const nextStepsQuery = `
      SELECT ws.*
      FROM workflow_steps ws
      WHERE ws.instance_id = $1 
        AND ws.status = 'pending'
        AND NOT EXISTS (
          SELECT 1 FROM workflow_step_dependencies wsd
          JOIN workflow_steps dep_step ON wsd.dependency_step_id = dep_step.id
          WHERE wsd.step_id = ws.id AND dep_step.status != 'completed'
        )
    `;

    const result = await connectionManager.executeQuery(
      tenantId,
      nextStepsQuery,
      [instanceId],
      { type: 'read' }
    );

    for (const step of result.rows) {
      await this.queue.add('process-step', {
        instanceId,
        stepId: step.id,
        tenantId,
        data: step.input_data
      });
    }
  }

  async completeWorkflow(instanceId, tenantId) {
    await connectionManager.executeQuery(
      tenantId,
      `UPDATE workflow_instances 
       SET status = 'completed', completed_at = NOW() 
       WHERE id = $1`,
      [instanceId],
      { type: 'write' }
    );

    // Invalidate workflow cache
    await cacheManager.delete(tenantId, `workflow:${instanceId}`);

    this.emit('workflowCompleted', { instanceId, tenantId });

    return { instanceId, status: 'completed' };
  }
}

class WorkflowService {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3003;
    this.serviceName = 'workflow-service';
    this.version = '1.0.0';
    this.workflowEngine = new ScalableWorkflowEngine();
    
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(compression());
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Service context middleware
    this.app.use((req, res, next) => {
      req.service = this.serviceName;
      req.serviceVersion = this.version;
      
      const userContext = req.headers['x-user-context'];
      if (userContext) {
        try {
          req.user = JSON.parse(userContext);
        } catch (error) {
          console.error('Failed to parse user context:', error);
        }
      }
      
      next();
    });
  }

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        service: this.serviceName,
        version: this.version,
        status: 'healthy',
        timestamp: new Date().toISOString()
      });
    });

    // Workflow templates
    this.app.get('/templates', this.getWorkflowTemplates.bind(this));
    this.app.post('/templates', this.createWorkflowTemplate.bind(this));
    this.app.get('/templates/:id', this.getWorkflowTemplate.bind(this));
    this.app.put('/templates/:id', this.updateWorkflowTemplate.bind(this));

    // Workflow instances
    this.app.get('/instances', this.getWorkflowInstances.bind(this));
    this.app.post('/instances', this.createWorkflowInstance.bind(this));
    this.app.get('/instances/:id', this.getWorkflowInstance.bind(this));
    this.app.post('/instances/:id/start', this.startWorkflowInstance.bind(this));
    this.app.post('/instances/:id/pause', this.pauseWorkflowInstance.bind(this));
    this.app.post('/instances/:id/resume', this.resumeWorkflowInstance.bind(this));
    this.app.post('/instances/:id/cancel', this.cancelWorkflowInstance.bind(this));

    // Workflow steps
    this.app.get('/instances/:id/steps', this.getWorkflowSteps.bind(this));
    this.app.post('/steps/:id/approve', this.approveWorkflowStep.bind(this));
    this.app.post('/steps/:id/reject', this.rejectWorkflowStep.bind(this));

    // Workflow analytics
    this.app.get('/analytics/performance', this.getWorkflowPerformance.bind(this));
    this.app.get('/analytics/bottlenecks', this.getWorkflowBottlenecks.bind(this));
  }

  async getWorkflowTemplates(req, res) {
    try {
      const tenantId = req.user?.tenantId;
      
      const query = `
        SELECT id, name, description, category, is_active, created_at, updated_at
        FROM workflow_templates
        WHERE tenant_id = $1 AND is_active = true
        ORDER BY name
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [tenantId],
        { type: 'read' }
      );

      res.json(result.rows);

    } catch (error) {
      console.error('Get workflow templates error:', error);
      res.status(500).json({ error: 'Failed to retrieve workflow templates' });
    }
  }

  async createWorkflowTemplate(req, res) {
    try {
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      const { name, description, category, definition } = req.body;

      const query = `
        INSERT INTO workflow_templates (
          tenant_id, created_by_user_id, name, description, 
          category, definition, is_active, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
        RETURNING *
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [tenantId, userId, name, description, category, JSON.stringify(definition)],
        { type: 'write' }
      );

      res.status(201).json(result.rows[0]);

    } catch (error) {
      console.error('Create workflow template error:', error);
      res.status(500).json({ error: 'Failed to create workflow template' });
    }
  }

  async createWorkflowInstance(req, res) {
    try {
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      const { templateId, name, inputData } = req.body;

      // Create workflow instance
      const instanceQuery = `
        INSERT INTO workflow_instances (
          tenant_id, template_id, created_by_user_id, name,
          input_data, status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, 'created', NOW(), NOW())
        RETURNING *
      `;

      const instanceResult = await connectionManager.executeQuery(
        tenantId,
        instanceQuery,
        [tenantId, templateId, userId, name, JSON.stringify(inputData)],
        { type: 'write' }
      );

      const instance = instanceResult.rows[0];

      // Create workflow steps based on template
      await this.createWorkflowSteps(instance.id, templateId, tenantId);

      res.status(201).json(instance);

    } catch (error) {
      console.error('Create workflow instance error:', error);
      res.status(500).json({ error: 'Failed to create workflow instance' });
    }
  }

  async createWorkflowSteps(instanceId, templateId, tenantId) {
    // Get template definition
    const templateQuery = `
      SELECT definition FROM workflow_templates 
      WHERE id = $1 AND tenant_id = $2
    `;

    const templateResult = await connectionManager.executeQuery(
      tenantId,
      templateQuery,
      [templateId, tenantId],
      { type: 'read' }
    );

    const definition = templateResult.rows[0].definition;
    const steps = definition.steps || [];

    // Create steps
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      
      const stepQuery = `
        INSERT INTO workflow_steps (
          instance_id, step_name, step_type, step_order,
          configuration, input_data, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'pending', NOW())
        RETURNING id
      `;

      const stepResult = await connectionManager.executeQuery(
        tenantId,
        stepQuery,
        [
          instanceId,
          step.name,
          step.type,
          i + 1,
          JSON.stringify(step.configuration || {}),
          JSON.stringify(step.inputData || {})
        ],
        { type: 'write' }
      );

      // Create step dependencies
      if (step.dependencies) {
        for (const depStepName of step.dependencies) {
          const depStepQuery = `
            INSERT INTO workflow_step_dependencies (step_id, dependency_step_id)
            SELECT $1, ws.id
            FROM workflow_steps ws
            WHERE ws.instance_id = $2 AND ws.step_name = $3
          `;

          await connectionManager.executeQuery(
            tenantId,
            depStepQuery,
            [stepResult.rows[0].id, instanceId, depStepName],
            { type: 'write' }
          );
        }
      }
    }
  }

  async startWorkflowInstance(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      // Update instance status
      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_instances 
         SET status = 'running', started_at = NOW() 
         WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        { type: 'write' }
      );

      // Queue initial steps (those with no dependencies)
      await this.workflowEngine.queueNextSteps(id, tenantId);

      res.json({ instanceId: id, status: 'running' });

    } catch (error) {
      console.error('Start workflow instance error:', error);
      res.status(500).json({ error: 'Failed to start workflow instance' });
    }
  }

  async getWorkflowInstance(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      // Check cache first
      const cacheKey = `workflow:${id}`;
      let instance = await cacheManager.get(tenantId, cacheKey, 'workflow_state');

      if (!instance) {
        const query = `
          SELECT wi.*, wt.name as template_name,
                 COUNT(ws.id) as total_steps,
                 COUNT(CASE WHEN ws.status = 'completed' THEN 1 END) as completed_steps
          FROM workflow_instances wi
          JOIN workflow_templates wt ON wi.template_id = wt.id
          LEFT JOIN workflow_steps ws ON wi.id = ws.instance_id
          WHERE wi.id = $1 AND wi.tenant_id = $2
          GROUP BY wi.id, wt.name
        `;

        const result = await connectionManager.executeQuery(
          tenantId,
          query,
          [id, tenantId],
          { type: 'read' }
        );

        if (result.rows.length === 0) {
          return res.status(404).json({ error: 'Workflow instance not found' });
        }

        instance = result.rows[0];
        
        // Cache for 5 minutes
        await cacheManager.set(tenantId, cacheKey, instance, 'workflow_state');
      }

      res.json(instance);

    } catch (error) {
      console.error('Get workflow instance error:', error);
      res.status(500).json({ error: 'Failed to retrieve workflow instance' });
    }
  }

  async getWorkflowSteps(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      const query = `
        SELECT ws.*, 
               array_agg(dep_ws.step_name) as dependencies
        FROM workflow_steps ws
        LEFT JOIN workflow_step_dependencies wsd ON ws.id = wsd.step_id
        LEFT JOIN workflow_steps dep_ws ON wsd.dependency_step_id = dep_ws.id
        WHERE ws.instance_id = $1
        GROUP BY ws.id, ws.step_name, ws.step_type, ws.step_order, 
                 ws.status, ws.created_at, ws.started_at, ws.completed_at
        ORDER BY ws.step_order
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [id],
        { type: 'read' }
      );

      res.json(result.rows);

    } catch (error) {
      console.error('Get workflow steps error:', error);
      res.status(500).json({ error: 'Failed to retrieve workflow steps' });
    }
  }

  async getWorkflowPerformance(req, res) {
    try {
      const tenantId = req.user?.tenantId;

      // Get workflow performance metrics
      const query = `
        SELECT 
          AVG(EXTRACT(epoch FROM (completed_at - started_at))) as avg_duration_seconds,
          COUNT(*) as total_workflows,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_workflows,
          COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_workflows
        FROM workflow_instances
        WHERE tenant_id = $1 AND started_at IS NOT NULL
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [tenantId],
        { type: 'read' }
      );

      res.json(result.rows[0]);

    } catch (error) {
      console.error('Get workflow performance error:', error);
      res.status(500).json({ error: 'Failed to retrieve workflow performance' });
    }
  }

  async getWorkflowBottlenecks(req, res) {
    try {
      const tenantId = req.user?.tenantId;

      // Identify workflow bottlenecks
      const query = `
        SELECT 
          ws.step_type,
          AVG(EXTRACT(epoch FROM (completed_at - started_at))) as avg_duration_seconds,
          COUNT(*) as step_count,
          COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count
        FROM workflow_steps ws
        JOIN workflow_instances wi ON ws.instance_id = wi.id
        WHERE wi.tenant_id = $1 AND ws.started_at IS NOT NULL
        GROUP BY ws.step_type
        ORDER BY avg_duration_seconds DESC
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [tenantId],
        { type: 'read' }
      );

      res.json(result.rows);

    } catch (error) {
      console.error('Get workflow bottlenecks error:', error);
      res.status(500).json({ error: 'Failed to retrieve workflow bottlenecks' });
    }
  }

  // Additional methods for pause, resume, cancel, approve, reject...
  async pauseWorkflowInstance(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_instances SET status = 'paused' WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        { type: 'write' }
      );

      res.json({ instanceId: id, status: 'paused' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to pause workflow' });
    }
  }

  async resumeWorkflowInstance(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_instances SET status = 'running' WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        { type: 'write' }
      );

      await this.workflowEngine.queueNextSteps(id, tenantId);

      res.json({ instanceId: id, status: 'running' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to resume workflow' });
    }
  }

  async cancelWorkflowInstance(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      await connectionManager.executeQuery(
        tenantId,
        `UPDATE workflow_instances SET status = 'cancelled' WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        { type: 'write' }
      );

      res.json({ instanceId: id, status: 'cancelled' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to cancel workflow' });
    }
  }

  async approveWorkflowStep(req, res) {
    try {
      // Implementation for step approval
      res.json({ message: 'Step approved' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to approve step' });
    }
  }

  async rejectWorkflowStep(req, res) {
    try {
      // Implementation for step rejection
      res.json({ message: 'Step rejected' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to reject step' });
    }
  }

  async getWorkflowTemplate(req, res) {
    try {
      // Implementation for getting workflow template
      res.json({ template: {} });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get template' });
    }
  }

  async updateWorkflowTemplate(req, res) {
    try {
      // Implementation for updating workflow template
      res.json({ message: 'Template updated' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update template' });
    }
  }

  async getWorkflowInstances(req, res) {
    try {
      // Implementation for getting workflow instances list
      res.json({ instances: [] });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get instances' });
    }
  }

  setupErrorHandling() {
    this.app.use((error, req, res, next) => {
      console.error('Workflow service error:', error);
      
      res.status(error.status || 500).json({
        error: error.message || 'Internal Server Error',
        service: this.serviceName,
        timestamp: new Date().toISOString()
      });
    });
  }

  async start() {
    try {
      this.server = this.app.listen(this.port, () => {
        console.log(`⚙️ Workflow Service running on port ${this.port}`);
      });

      process.on('SIGTERM', () => this.shutdown());
      process.on('SIGINT', () => this.shutdown());

    } catch (error) {
      console.error('Failed to start workflow service:', error);
      process.exit(1);
    }
  }

  async shutdown() {
    console.log('🔄 Shutting down Workflow Service...');
    
    if (this.server) {
      await new Promise(resolve => this.server.close(resolve));
    }
    
    await this.workflowEngine.queue.close();
    console.log('✅ Workflow Service shutdown complete');
    process.exit(0);
  }
}

const workflowService = new WorkflowService();

if (import.meta.url === `file://${process.argv[1]}`) {
  workflowService.start().catch(console.error);
}

export default workflowService;