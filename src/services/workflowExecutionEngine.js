/**
 * Workflow Execution Engine
 * Phase 7.2: Advanced No-Code Workflow Automation
 * Multi-tenant workflow execution with state management and error handling
 */

import { multiTenantDB } from './multiTenantDatabase.js';

class WorkflowExecutionEngine {
  constructor() {
    this.activeExecutions = new Map();
    this.nodeProcessors = new Map();
    this.integrationConnectors = new Map();
    this.executionHistory = new Map();
    
    // Initialize built-in node processors
    this.initializeNodeProcessors();
  }

  /**
   * Initialize built-in node processors
   */
  initializeNodeProcessors() {
    // Core workflow nodes
    this.registerNodeProcessor('start', this.processStartNode.bind(this));
    this.registerNodeProcessor('end', this.processEndNode.bind(this));
    this.registerNodeProcessor('task', this.processTaskNode.bind(this));
    this.registerNodeProcessor('decision', this.processDecisionNode.bind(this));
    this.registerNodeProcessor('parallel', this.processParallelNode.bind(this));
    this.registerNodeProcessor('merge', this.processMergeNode.bind(this));
    this.registerNodeProcessor('delay', this.processDelayNode.bind(this));
    this.registerNodeProcessor('script', this.processScriptNode.bind(this));
    
    // M&A specific nodes
    this.registerNodeProcessor('due_diligence', this.processDueDiligenceNode.bind(this));
    this.registerNodeProcessor('loi_generation', this.processLOIGenerationNode.bind(this));
    this.registerNodeProcessor('contract_review', this.processContractReviewNode.bind(this));
    this.registerNodeProcessor('financial_model', this.processFinancialModelNode.bind(this));
    this.registerNodeProcessor('approval_workflow', this.processApprovalWorkflowNode.bind(this));
    
    // Integration nodes
    this.registerNodeProcessor('email', this.processEmailNode.bind(this));
    this.registerNodeProcessor('slack', this.processSlackNode.bind(this));
    this.registerNodeProcessor('docusign', this.processDocuSignNode.bind(this));
    this.registerNodeProcessor('salesforce', this.processSalesforceNode.bind(this));
    this.registerNodeProcessor('webhook', this.processWebhookNode.bind(this));
    this.registerNodeProcessor('api_call', this.processApiCallNode.bind(this));
    
    // Data transformation nodes
    this.registerNodeProcessor('data_mapper', this.processDataMapperNode.bind(this));
    this.registerNodeProcessor('aggregator', this.processAggregatorNode.bind(this));
    this.registerNodeProcessor('filter', this.processFilterNode.bind(this));
    this.registerNodeProcessor('transformer', this.processTransformerNode.bind(this));
  }

  /**
   * Register a custom node processor
   * @param {string} nodeType - Type of node
   * @param {Function} processor - Processing function
   */
  registerNodeProcessor(nodeType, processor) {
    this.nodeProcessors.set(nodeType, processor);
  }

  /**
   * Execute a workflow with tenant context
   * @param {string} workflowId - ID of workflow to execute
   * @param {Object} context - Initial execution context
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Execution result
   */
  async executeWorkflow(workflowId, context = {}, options = {}) {
    const executionId = this.generateExecutionId();
    
    try {
      // Ensure tenant context is set
      if (!multiTenantDB.currentTenant && !options.allowSuperAdmin) {
        throw new Error('Tenant context required for workflow execution');
      }

      // Load workflow definition
      const workflow = await this.loadWorkflow(workflowId);
      if (!workflow) {
        throw new Error(`Workflow ${workflowId} not found`);
      }

      // Create execution context
      const execution = {
        id: executionId,
        workflowId,
        status: 'running',
        startTime: new Date(),
        context: { ...context },
        currentNodes: [],
        completedNodes: new Set(),
        failedNodes: new Set(),
        nodeStates: new Map(),
        variables: new Map(),
        logs: [],
        errors: [],
        workflow,
        options: {
          timeout: options.timeout || 3600000, // 1 hour default
          maxRetries: options.maxRetries || 3,
          debugMode: options.debugMode || false,
          ...options
        }
      };

      // Store execution
      this.activeExecutions.set(executionId, execution);
      
      // Log execution start
      await this.logExecution(execution, 'info', 'Workflow execution started');
      
      // Log audit event for workflow execution start
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_execution_started',
        entity_type: 'workflow_execution',
        entity_id: executionId,
        action: 'start',
        data: { workflowId, executionId, context },
        user_id: context.userId || 'system'
      });
      
      // Find start nodes
      const startNodes = workflow.nodes.filter(node => node.type === 'start');
      if (startNodes.length === 0) {
        throw new Error('No start node found in workflow');
      }

      // Begin execution from start nodes
      execution.currentNodes = startNodes.map(node => node.id);
      
      // Process nodes
      const result = await this.processNodes(execution);
      
      // Update final status
      execution.status = result.success ? 'completed' : 'failed';
      execution.endTime = new Date();
      execution.duration = execution.endTime - execution.startTime;
      
      // Store execution history
      await this.storeExecutionHistory(execution);
      
      // Log audit event for workflow execution completion
      await multiTenantDB.logWorkflowAudit({
        type: result.success ? 'workflow_execution_completed' : 'workflow_execution_failed',
        entity_type: 'workflow_execution',
        entity_id: executionId,
        action: result.success ? 'complete' : 'fail',
        data: { 
          workflowId, 
          executionId, 
          status: execution.status,
          duration: execution.duration,
          errors: execution.errors 
        },
        user_id: context.userId || 'system'
      });
      
      // Clean up active execution
      this.activeExecutions.delete(executionId);
      
      return {
        executionId,
        success: result.success,
        status: execution.status,
        duration: execution.duration,
        output: result.output,
        errors: execution.errors,
        logs: execution.logs
      };
      
    } catch (error) {
      // Handle execution failure
      const execution = this.activeExecutions.get(executionId);
      if (execution) {
        execution.status = 'failed';
        execution.endTime = new Date();
        execution.errors.push({
          timestamp: new Date(),
          error: error.message,
          stack: error.stack
        });
        
        await this.logExecution(execution, 'error', `Workflow execution failed: ${error.message}`);
        
        // Log audit event for workflow execution failure
        await multiTenantDB.logWorkflowAudit({
          type: 'workflow_execution_failed',
          entity_type: 'workflow_execution',
          entity_id: executionId,
          action: 'fail',
          data: { 
            workflowId: execution?.workflowId, 
            executionId, 
            error: error.message 
          },
          user_id: context?.userId || 'system'
        });
        
        await this.storeExecutionHistory(execution);
        this.activeExecutions.delete(executionId);
      }
      
      throw error;
    }
  }

  /**
   * Process workflow nodes
   * @param {Object} execution - Execution context
   * @returns {Promise<Object>} Processing result
   */
  async processNodes(execution) {
    const { workflow } = execution;
    const maxIterations = 10000; // Prevent infinite loops
    let iterations = 0;
    
    while (execution.currentNodes.length > 0 && iterations < maxIterations) {
      iterations++;
      
      const currentNodeIds = [...execution.currentNodes];
      execution.currentNodes = [];
      
      // Process current nodes in parallel
      const nodePromises = currentNodeIds.map(async (nodeId) => {
        try {
          const node = workflow.nodes.find(n => n.id === nodeId);
          if (!node) {
            throw new Error(`Node ${nodeId} not found`);
          }

          // Skip if already completed
          if (execution.completedNodes.has(nodeId)) {
            return { nodeId, success: true, nextNodes: [] };
          }

          // Check if node dependencies are met
          if (!this.areNodeDependenciesMet(node, execution)) {
            return { nodeId, success: true, nextNodes: [], waiting: true };
          }

          // Process the node
          const result = await this.processNode(node, execution);
          
          if (result.success) {
            execution.completedNodes.add(nodeId);
            await this.logExecution(execution, 'info', `Node ${nodeId} completed successfully`);
            
            // Get next nodes
            const nextNodes = this.getNextNodes(node, workflow, result.output);
            return { nodeId, success: true, nextNodes, output: result.output };
          } else {
            execution.failedNodes.add(nodeId);
            await this.logExecution(execution, 'error', `Node ${nodeId} failed: ${result.error}`);
            return { nodeId, success: false, error: result.error };
          }
          
        } catch (error) {
          execution.failedNodes.add(nodeId);
          await this.logExecution(execution, 'error', `Node ${nodeId} error: ${error.message}`);
          return { nodeId, success: false, error: error.message };
        }
      });

      const results = await Promise.all(nodePromises);
      
      // Collect next nodes
      const nextNodes = [];
      let hasFailures = false;
      
      for (const result of results) {
        if (!result.success) {
          hasFailures = true;
          execution.errors.push({
            nodeId: result.nodeId,
            error: result.error,
            timestamp: new Date()
          });
        } else if (result.nextNodes && !result.waiting) {
          nextNodes.push(...result.nextNodes);
        } else if (result.waiting) {
          // Node is waiting for dependencies, add back to current nodes
          execution.currentNodes.push(result.nodeId);
        }
      }
      
      // Handle failures based on workflow error handling
      if (hasFailures && !execution.options.continueOnError) {
        return {
          success: false,
          output: null,
          error: 'Workflow execution failed due to node errors'
        };
      }
      
      // Add unique next nodes
      const uniqueNextNodes = [...new Set(nextNodes)];
      execution.currentNodes.push(...uniqueNextNodes);
    }
    
    if (iterations >= maxIterations) {
      throw new Error('Workflow execution exceeded maximum iterations (possible infinite loop)');
    }
    
    // Check if we reached any end nodes
    const endNodes = workflow.nodes.filter(node => node.type === 'end');
    const reachedEnd = endNodes.some(node => execution.completedNodes.has(node.id));
    
    return {
      success: reachedEnd || execution.currentNodes.length === 0,
      output: execution.context,
      completedNodes: Array.from(execution.completedNodes),
      failedNodes: Array.from(execution.failedNodes)
    };
  }

  /**
   * Process a single node
   * @param {Object} node - Node to process
   * @param {Object} execution - Execution context
   * @returns {Promise<Object>} Processing result
   */
  async processNode(node, execution) {
    const processor = this.nodeProcessors.get(node.type);
    if (!processor) {
      throw new Error(`No processor found for node type: ${node.type}`);
    }

    const startTime = Date.now();
    
    try {
      // Set node state
      execution.nodeStates.set(node.id, {
        status: 'running',
        startTime,
        attempts: (execution.nodeStates.get(node.id)?.attempts || 0) + 1
      });

      // Process node with timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Node execution timeout')), 
          node.config?.timeout || 30000);
      });

      const result = await Promise.race([
        processor(node, execution),
        timeoutPromise
      ]);

      // Update node state
      execution.nodeStates.set(node.id, {
        ...execution.nodeStates.get(node.id),
        status: 'completed',
        endTime: Date.now(),
        duration: Date.now() - startTime,
        output: result
      });

      return { success: true, output: result };
      
    } catch (error) {
      // Update node state with error
      execution.nodeStates.set(node.id, {
        ...execution.nodeStates.get(node.id),
        status: 'failed',
        endTime: Date.now(),
        duration: Date.now() - startTime,
        error: error.message
      });

      // Handle retries
      const nodeState = execution.nodeStates.get(node.id);
      const maxRetries = node.config?.maxRetries || execution.options.maxRetries;
      
      if (nodeState.attempts < maxRetries) {
        await this.logExecution(execution, 'warn', 
          `Node ${node.id} failed, retrying (attempt ${nodeState.attempts}/${maxRetries})`);
        
        // Wait before retry
        if (node.config?.retryDelay) {
          await this.delay(node.config.retryDelay);
        }
        
        return this.processNode(node, execution);
      }

      return { success: false, error: error.message };
    }
  }

  /**
   * Check if node dependencies are met
   * @param {Object} node - Node to check
   * @param {Object} execution - Execution context
   * @returns {boolean} Dependencies met
   */
  areNodeDependenciesMet(node, execution) {
    if (!node.dependencies || node.dependencies.length === 0) {
      return true;
    }

    return node.dependencies.every(depId => execution.completedNodes.has(depId));
  }

  /**
   * Get next nodes from current node
   * @param {Object} node - Current node
   * @param {Object} workflow - Workflow definition
   * @param {Object} output - Node output
   * @returns {Array} Next node IDs
   */
  getNextNodes(node, workflow, output) {
    const connections = workflow.connections.filter(conn => conn.source === node.id);
    
    if (node.type === 'decision') {
      // Handle conditional branching
      const condition = this.evaluateCondition(node.config.condition, output, workflow);
      const targetConnection = connections.find(conn => 
        conn.condition === condition || (condition && conn.condition === 'true') || (!condition && conn.condition === 'false')
      );
      return targetConnection ? [targetConnection.target] : [];
    }
    
    return connections.map(conn => conn.target);
  }

  /**
   * Evaluate conditional logic
   * @param {Object} condition - Condition to evaluate
   * @param {Object} context - Current context
   * @param {Object} workflow - Workflow definition
   * @returns {boolean} Condition result
   */
  evaluateCondition(condition, context, workflow) {
    if (!condition) return true;

    try {
      // Simple condition evaluation
      // In production, this would use a more sophisticated expression parser
      const { left, operator, right } = condition;
      
      const leftValue = this.resolveValue(left, context);
      const rightValue = this.resolveValue(right, context);
      
      switch (operator) {
        case '==': return leftValue === rightValue; // Loose equality converted to strict
        case '===': return leftValue === rightValue;
        case '!=': return leftValue !== rightValue; // Loose inequality converted to strict
        case '!==': return leftValue !== rightValue;
        case '>': return leftValue > rightValue;
        case '>=': return leftValue >= rightValue;
        case '<': return leftValue < rightValue;
        case '<=': return leftValue <= rightValue;
        case 'contains': return String(leftValue).includes(rightValue);
        case 'startsWith': return String(leftValue).startsWith(rightValue);
        case 'endsWith': return String(leftValue).endsWith(rightValue);
        case 'exists': return leftValue !== undefined && leftValue !== null;
        default: return false;
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Resolve variable or literal value
   * @param {string|Object} value - Value to resolve
   * @param {Object} context - Current context
   * @returns {*} Resolved value
   */
  resolveValue(value, context) {
    if (typeof value === 'string' && value.startsWith('$')) {
      // Variable reference
      const varName = value.substring(1);
      return context[varName];
    }
    return value;
  }

  // Node Processors
  async processStartNode(node, execution) {
    return execution.context;
  }

  async processEndNode(node, execution) {
    return execution.context;
  }

  async processTaskNode(node, execution) {
    // Create task in task management system
    const task = await this.createTask(node.config, execution);
    
    if (node.config.waitForCompletion) {
      // Wait for task completion
      return await this.waitForTaskCompletion(task.id, execution);
    }
    
    return { taskId: task.id, status: 'created' };
  }

  async processDecisionNode(node, execution) {
    const condition = this.evaluateCondition(node.config.condition, execution.context, execution.workflow);
    return { decision: condition, path: condition ? 'true' : 'false' };
  }

  async processParallelNode(node, execution) {
    // Mark this as a parallel split point
    return { parallel: true, branches: node.config.branches || [] };
  }

  async processMergeNode(node, execution) {
    // Wait for all parallel branches to complete
    const branches = node.config.waitForBranches || [];
    const allCompleted = branches.every(branchId => execution.completedNodes.has(branchId));
    
    if (!allCompleted) {
      throw new Error('Not all parallel branches completed');
    }
    
    return { merged: true };
  }

  async processDelayNode(node, execution) {
    const delay = node.config.delay || 1000;
    await this.delay(delay);
    return { delayed: delay };
  }

  async processScriptNode(node, execution) {
    // Execute custom script (sandboxed)
    const script = node.config.script;
    const result = await this.executeScript(script, execution.context);
    
    // Update context with script output
    if (result.variables) {
      Object.assign(execution.context, result.variables);
    }
    
    return result;
  }

  // M&A Specific Nodes
  async processDueDiligenceNode(node, execution) {
    // Create due diligence checklist and tasks
    const checklist = await this.createDueDiligenceChecklist(node.config, execution);
    return { checklistId: checklist.id, status: 'created' };
  }

  async processLOIGenerationNode(node, execution) {
    // Generate Letter of Intent
    const loi = await this.generateLOI(node.config, execution);
    return { loiId: loi.id, status: 'generated' };
  }

  async processContractReviewNode(node, execution) {
    // Create contract review workflow
    const review = await this.createContractReview(node.config, execution);
    return { reviewId: review.id, status: 'created' };
  }

  async processFinancialModelNode(node, execution) {
    // Generate or update financial model
    const model = await this.processFinancialModel(node.config, execution);
    return { modelId: model.id, status: 'processed' };
  }

  async processApprovalWorkflowNode(node, execution) {
    // Create approval workflow
    const approval = await this.createApprovalWorkflow(node.config, execution);
    return { approvalId: approval.id, status: 'pending' };
  }

  // Integration Nodes
  async processEmailNode(node, execution) {
    // Send email via configured email service
    const email = await this.sendEmail(node.config, execution);
    return { emailId: email.id, status: 'sent' };
  }

  async processSlackNode(node, execution) {
    // Send Slack message
    const message = await this.sendSlackMessage(node.config, execution);
    return { messageId: message.id, status: 'sent' };
  }

  async processDocuSignNode(node, execution) {
    // Create DocuSign envelope
    const envelope = await this.createDocuSignEnvelope(node.config, execution);
    return { envelopeId: envelope.id, status: 'sent' };
  }

  async processSalesforceNode(node, execution) {
    // Interact with Salesforce
    const result = await this.salesforceOperation(node.config, execution);
    return result;
  }

  async processWebhookNode(node, execution) {
    // Send webhook
    const webhook = await this.sendWebhook(node.config, execution);
    return { webhookId: webhook.id, status: 'sent' };
  }

  async processApiCallNode(node, execution) {
    // Make API call
    const response = await this.makeApiCall(node.config, execution);
    return response;
  }

  // Data Transformation Nodes
  async processDataMapperNode(node, execution) {
    // Map data according to configuration
    const mappedData = this.mapData(node.config.mapping, execution.context);
    Object.assign(execution.context, mappedData);
    return mappedData;
  }

  async processAggregatorNode(node, execution) {
    // Aggregate data
    const aggregatedData = this.aggregateData(node.config, execution.context);
    return aggregatedData;
  }

  async processFilterNode(node, execution) {
    // Filter data
    const filteredData = this.filterData(node.config, execution.context);
    return filteredData;
  }

  async processTransformerNode(node, execution) {
    // Transform data
    const transformedData = this.transformData(node.config, execution.context);
    Object.assign(execution.context, transformedData);
    return transformedData;
  }

  // Utility Methods
  generateExecutionId() {
    return `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async loadWorkflow(workflowId) {
    // Load workflow from database using dedicated method
    try {
      const workflow = await multiTenantDB.getWorkflowDefinition(workflowId);
      return workflow;
    } catch (error) {
      console.error('Failed to load workflow:', error);
      return null;
    }
  }

  async logExecution(execution, level, message) {
    const logEntry = {
      timestamp: new Date(),
      level,
      message,
      executionId: execution.id,
      workflowId: execution.workflowId
    };
    
    execution.logs.push(logEntry);
    
    // Store in database if needed
    if (execution.options.persistLogs) {
      await this.storeLog(logEntry);
    }
  }

  async storeExecutionHistory(execution) {
    const historyEntry = {
      execution_id: execution.id,
      workflow_id: execution.workflowId,
      status: execution.status,
      start_time: execution.startTime,
      end_time: execution.endTime,
      duration: execution.duration,
      context: execution.context,
      logs: execution.logs,
      errors: execution.errors,
      completed_nodes: Array.from(execution.completedNodes),
      failed_nodes: Array.from(execution.failedNodes)
    };

    try {
      await multiTenantDB.logWorkflowExecution(historyEntry);
    } catch (error) {
      console.error('Failed to store execution history:', error);
      // Don't throw to prevent breaking workflow execution
    }
  }

  // Placeholder methods for external integrations with tenant context
  async createTask(config, execution) {
    try {
      // Create task using multiTenantDB to ensure tenant isolation
      const result = await multiTenantDB.query('tasks', {
        operation: 'insert',
        data: {
          title: config.title || 'Workflow Task',
          description: config.description || '',
          status: 'created',
          priority: config.priority || 'medium',
          assigned_to: config.assignedTo,
          due_date: config.dueDate,
          workflow_execution_id: execution.id,
          created_by: execution.context.userId || 'system'
        }
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
      return result.data[0] || { id: 'task_' + Date.now(), status: 'created' };
    } catch (error) {
      console.error('Failed to create task:', error);
      return { id: 'task_' + Date.now(), status: 'created' };
    }
  }

  async waitForTaskCompletion(taskId, execution) {
    // Implementation would poll task status
    return { completed: true, result: 'success' };
  }

  async executeScript(script, context) {
    // Sandboxed script execution
    return { success: true, variables: {} };
  }

  async createDueDiligenceChecklist(config, execution) {
    try {
      // Create due diligence checklist using multiTenantDB
      const result = await multiTenantDB.query('due_diligence_checklists', {
        operation: 'insert',
        data: {
          name: config.name || 'Due Diligence Checklist',
          description: config.description || '',
          deal_id: execution.context.dealId,
          workflow_execution_id: execution.id,
          checklist_items: config.items || [],
          status: 'active',
          created_by: execution.context.userId || 'system'
        }
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
      return result.data[0] || { id: 'dd_' + Date.now() };
    } catch (error) {
      console.error('Failed to create due diligence checklist:', error);
      return { id: 'dd_' + Date.now() };
    }
  }

  async generateLOI(config, execution) {
    try {
      // Generate LOI document using multiTenantDB
      const result = await multiTenantDB.query('documents', {
        operation: 'insert',
        data: {
          name: config.name || 'Letter of Intent',
          type: 'loi',
          deal_id: execution.context.dealId,
          workflow_execution_id: execution.id,
          template_id: config.templateId,
          content: config.content || {},
          status: 'generated',
          created_by: execution.context.userId || 'system'
        }
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
      return result.data[0] || { id: 'loi_' + Date.now() };
    } catch (error) {
      console.error('Failed to generate LOI:', error);
      return { id: 'loi_' + Date.now() };
    }
  }

  async createContractReview(config, execution) {
    try {
      // Create contract review using multiTenantDB
      const result = await multiTenantDB.query('contract_reviews', {
        operation: 'insert',
        data: {
          name: config.name || 'Contract Review',
          deal_id: execution.context.dealId,
          workflow_execution_id: execution.id,
          document_id: config.documentId,
          reviewers: config.reviewers || [],
          status: 'pending',
          created_by: execution.context.userId || 'system'
        }
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
      return result.data[0] || { id: 'review_' + Date.now() };
    } catch (error) {
      console.error('Failed to create contract review:', error);
      return { id: 'review_' + Date.now() };
    }
  }

  async processFinancialModel(config, execution) {
    return { id: 'model_' + Date.now() };
  }

  async createApprovalWorkflow(config, execution) {
    try {
      // Create approval workflow using multiTenantDB
      const result = await multiTenantDB.query('approval_workflows', {
        operation: 'insert',
        data: {
          name: config.name || 'Approval Workflow',
          deal_id: execution.context.dealId,
          workflow_execution_id: execution.id,
          approvers: config.approvers || [],
          approval_type: config.type || 'sequential',
          status: 'pending',
          created_by: execution.context.userId || 'system'
        }
      });
      
      if (result.error) {
        throw new Error(result.error.message);
      }
      
      return result.data[0] || { id: 'approval_' + Date.now() };
    } catch (error) {
      console.error('Failed to create approval workflow:', error);
      return { id: 'approval_' + Date.now() };
    }
  }

  async sendEmail(config, execution) {
    return { id: 'email_' + Date.now() };
  }

  async sendSlackMessage(config, execution) {
    return { id: 'slack_' + Date.now() };
  }

  async createDocuSignEnvelope(config, execution) {
    return { id: 'docusign_' + Date.now() };
  }

  async salesforceOperation(config, execution) {
    return { success: true, id: 'sf_' + Date.now() };
  }

  async sendWebhook(config, execution) {
    return { id: 'webhook_' + Date.now() };
  }

  async makeApiCall(config, execution) {
    return { success: true, data: {} };
  }

  mapData(mapping, context) {
    const mapped = {};
    for (const [key, path] of Object.entries(mapping)) {
      mapped[key] = this.getNestedValue(context, path);
    }
    return mapped;
  }

  aggregateData(config, context) {
    // Aggregate data based on configuration
    return { aggregated: true };
  }

  filterData(config, context) {
    // Filter data based on configuration
    return { filtered: true };
  }

  transformData(config, context) {
    // Transform data based on configuration
    return { transformed: true };
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  async storeLog(logEntry) {
    try {
      await multiTenantDB.query('workflow_logs', {
        operation: 'insert',
        data: logEntry
      });
    } catch (error) {
      console.error('Failed to store log entry:', error);
      // Don't throw to prevent breaking workflow execution
    }
  }

  /**
   * Get execution status
   * @param {string} executionId - Execution ID
   * @returns {Object} Execution status
   */
  getExecutionStatus(executionId) {
    const execution = this.activeExecutions.get(executionId);
    if (!execution) {
      return { status: 'not_found' };
    }

    return {
      id: execution.id,
      workflowId: execution.workflowId,
      status: execution.status,
      startTime: execution.startTime,
      currentNodes: execution.currentNodes,
      completedNodes: Array.from(execution.completedNodes),
      failedNodes: Array.from(execution.failedNodes),
      progress: {
        total: execution.workflow.nodes.length,
        completed: execution.completedNodes.size,
        failed: execution.failedNodes.size,
        percentage: Math.round((execution.completedNodes.size / execution.workflow.nodes.length) * 100)
      }
    };
  }

  /**
   * Cancel workflow execution
   * @param {string} executionId - Execution ID
   * @returns {boolean} Success
   */
  async cancelExecution(executionId) {
    const execution = this.activeExecutions.get(executionId);
    if (!execution) {
      return false;
    }

    execution.status = 'cancelled';
    execution.endTime = new Date();
    
    await this.logExecution(execution, 'info', 'Workflow execution cancelled');
    
    // Log audit event for workflow execution cancellation
    await multiTenantDB.logWorkflowAudit({
      type: 'workflow_execution_cancelled',
      entity_type: 'workflow_execution',
      entity_id: executionId,
      action: 'cancel',
      data: { 
        workflowId: execution.workflowId,
        executionId,
        cancelledAt: execution.endTime
      },
      user_id: execution.context?.userId || 'system'
    });
    
    await this.storeExecutionHistory(execution);
    
    this.activeExecutions.delete(executionId);
    return true;
  }
}

// Create singleton instance
export const workflowEngine = new WorkflowExecutionEngine();
export default WorkflowExecutionEngine;
