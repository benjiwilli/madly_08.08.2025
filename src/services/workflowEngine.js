/**
 * Advanced Workflow Engine for CPP DealLab
 * Phase 7.2: No-code workflow automation with visual designer
 * Supports complex M&A processes, conditional logic, and external integrations
 */

import { multiTenantDB } from './multiTenantDatabase.js';
import { enterpriseManager } from '../utils/enterprise';

// Workflow node types
export const NODE_TYPES = {
  START: 'start',
  END: 'end',
  TASK: 'task',
  APPROVAL: 'approval',
  CONDITION: 'condition',
  INTEGRATION: 'integration',
  TIMER: 'timer',
  NOTIFICATION: 'notification',
  DOCUMENT: 'document',
  DATA_TRANSFORM: 'data_transform'
};

// Workflow execution status
export const EXECUTION_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  PAUSED: 'paused'
};

// Step execution status
export const STEP_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  SKIPPED: 'skipped'
};

class WorkflowEngine {
  constructor() {
    this.activeExecutions = new Map();
    this.integrationConnectors = new Map();
    this.stepHandlers = new Map();
    this.setupDefaultHandlers();
  }

  // =============================================================================
  // WORKFLOW DEFINITION MANAGEMENT
  // =============================================================================

  async createWorkflowDefinition(workflowData) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      const workflow = await multiTenantDB.saveWorkflowDefinition({
        name: workflowData.name,
        description: workflowData.description,
        category: workflowData.category || 'custom',
        is_template: workflowData.isTemplate || false,
        definition: workflowData.definition,
        metadata: workflowData.metadata || {},
        created_by: enterpriseManager.currentUser?.id
      });

      // Log workflow creation
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_created',
        entity_type: 'workflow_definition',
        entity_id: workflow.id,
        action: 'create',
        data: { workflowId: workflow.id, name: workflow.name },
        user_id: enterpriseManager.currentUser?.id
      });

      return workflow;
    } catch (error) {
      console.error('Failed to create workflow definition:', error);
      throw error;
    }
  }

  async updateWorkflowDefinition(workflowId, updates) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      // Increment version for significant changes
      if (updates.definition) {
        const currentWorkflow = await multiTenantDB.getWorkflowDefinition(workflowId);
        updates.version = (currentWorkflow?.version || 1) + 1;
      }

      const workflow = await multiTenantDB.updateWorkflowDefinition(workflowId, updates);

      // Log workflow update
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_updated',
        entity_type: 'workflow_definition',
        entity_id: workflowId,
        action: 'update',
        data: { workflowId, updates },
        user_id: enterpriseManager.currentUser?.id
      });

      return workflow;
    } catch (error) {
      console.error('Failed to update workflow definition:', error);
      throw error;
    }
  }

  async getWorkflowDefinitions(filters = {}) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      const queryFilters = {
        where: {
          is_active: true
        }
      };

      if (filters.category) {
        queryFilters.where.category = filters.category;
      }

      if (filters.isTemplate !== undefined) {
        queryFilters.where.is_template = filters.isTemplate;
      }

      const workflows = await multiTenantDB.listWorkflowDefinitions(queryFilters);
      return workflows;
    } catch (error) {
      console.error('Failed to get workflow definitions:', error);
      throw error;
    }
  }

  async validateWorkflowDefinition(definition) {
    const errors = [];
    const warnings = [];

    try {
      const { nodes, edges } = definition;

      // Check for required start and end nodes
      const startNodes = nodes.filter(node => node.type === NODE_TYPES.START);
      const endNodes = nodes.filter(node => node.type === NODE_TYPES.END);

      if (startNodes.length === 0) {
        errors.push('Workflow must have at least one start node');
      }

      if (startNodes.length > 1) {
        warnings.push('Multiple start nodes detected');
      }

      if (endNodes.length === 0) {
        errors.push('Workflow must have at least one end node');
      }

      // Check for orphaned nodes
      const connectedNodeIds = new Set();
      edges.forEach(edge => {
        connectedNodeIds.add(edge.source);
        connectedNodeIds.add(edge.target);
      });

      const orphanedNodes = nodes.filter(node => 
        node.type !== NODE_TYPES.START && 
        node.type !== NODE_TYPES.END && 
        !connectedNodeIds.has(node.id)
      );

      if (orphanedNodes.length > 0) {
        warnings.push(`${orphanedNodes.length} orphaned nodes detected`);
      }

      // Check for circular dependencies
      const visited = new Set();
      const recursionStack = new Set();

      const hasCycle = (nodeId) => {
        visited.add(nodeId);
        recursionStack.add(nodeId);

        const outgoingEdges = edges.filter(edge => edge.source === nodeId);
        for (const edge of outgoingEdges) {
          if (!visited.has(edge.target)) {
            if (hasCycle(edge.target)) return true;
          } else if (recursionStack.has(edge.target)) {
            return true;
          }
        }

        recursionStack.delete(nodeId);
        return false;
      };

      for (const node of nodes) {
        if (!visited.has(node.id) && hasCycle(node.id)) {
          errors.push('Circular dependency detected in workflow');
          break;
        }
      }

      // Validate node configurations
      for (const node of nodes) {
        const nodeErrors = this.validateNode(node);
        errors.push(...nodeErrors);
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings
      };
    } catch (error) {
      return {
        isValid: false,
        errors: ['Failed to validate workflow definition'],
        warnings: []
      };
    }
  }

  validateNode(node) {
    const errors = [];

    switch (node.type) {
      case NODE_TYPES.TASK:
        if (!node.data?.title) {
          errors.push(`Task node ${node.id} missing title`);
        }
        if (!node.data?.assignee) {
          errors.push(`Task node ${node.id} missing assignee`);
        }
        break;

      case NODE_TYPES.APPROVAL:
        if (!node.data?.approvers || node.data.approvers.length === 0) {
          errors.push(`Approval node ${node.id} missing approvers`);
        }
        break;

      case NODE_TYPES.CONDITION:
        if (!node.data?.condition) {
          errors.push(`Condition node ${node.id} missing condition logic`);
        }
        break;

      case NODE_TYPES.INTEGRATION:
        if (!node.data?.integration_id) {
          errors.push(`Integration node ${node.id} missing integration configuration`);
        }
        break;

      default:
        // No validation required for other node types
        break;
    }

    return errors;
  }

  // =============================================================================
  // WORKFLOW EXECUTION ENGINE
  // =============================================================================

  async startWorkflow(workflowDefinitionId, dealId, context = {}) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      // Get workflow definition
      const workflow = await multiTenantDB.getWorkflowDefinition(workflowDefinitionId);
      if (!workflow) {
        throw new Error('Workflow definition not found');
      }

      // Validate workflow before execution
      const validation = await this.validateWorkflowDefinition(workflow.definition);
      if (!validation.isValid) {
        throw new Error(`Workflow validation failed: ${validation.errors.join(', ')}`);
      }

      // Create workflow instance
      const instance = await multiTenantDB.createWorkflowInstance({
        workflow_definition_id: workflowDefinitionId,
        deal_id: dealId,
        name: `${workflow.name} - ${new Date().toISOString()}`,
        status: EXECUTION_STATUS.PENDING,
        context: context,
        created_by: enterpriseManager.currentUser?.id
      });

      // Start execution
      await this.executeWorkflow(instance.id);

      // Log workflow start
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_started',
        entity_type: 'workflow_instance',
        entity_id: instance.id,
        action: 'start',
        data: { 
          workflowInstanceId: instance.id, 
          workflowDefinitionId,
          dealId,
          context 
        },
        user_id: enterpriseManager.currentUser?.id
      });

      return instance;
    } catch (error) {
      console.error('Failed to start workflow:', error);
      throw error;
    }
  }

  async executeWorkflow(instanceId) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      // Get workflow instance with definition
      const instances = await multiTenantDB.getWorkflowInstances({
        where: { id: instanceId }
      });
      
      const instance = instances[0];
      if (!instance || !instance.workflow_definitions) {
        throw new Error('Workflow instance not found or missing definition');
      }

      const { nodes } = instance.workflow_definitions.definition;

      // Update status to running
      await this.updateWorkflowStatus(instanceId, EXECUTION_STATUS.RUNNING);

      // Find start nodes
      const startNodes = nodes.filter(node => node.type === NODE_TYPES.START);
      
      // Begin execution from start nodes
      for (const startNode of startNodes) {
        await this.executeNode(instanceId, startNode, instance.context);
      }

    } catch (error) {
      console.error('Failed to execute workflow:', error);
      await this.updateWorkflowStatus(instanceId, EXECUTION_STATUS.FAILED, { error: error.message });
    }
  }

  async executeNode(instanceId, node, context) {
    try {
      // Record step execution start
      const execution = await multiTenantDB.logWorkflowExecution({
        workflow_instance_id: instanceId,
        step_id: node.id,
        step_name: node.data?.title || node.type,
        status: STEP_STATUS.RUNNING,
        input_data: context,
        executed_by: enterpriseManager.currentUser?.id
      });

      const startTime = Date.now();
      let result = { success: true, data: {} };

      // Execute based on node type
      const handler = this.stepHandlers.get(node.type);
      if (handler) {
        result = await handler(node, context, instanceId);
      } else {
        throw new Error(`No handler found for node type: ${node.type}`);
      }

      const duration = Date.now() - startTime;

      // Update execution record
      await multiTenantDB.query('workflow_executions', {
        operation: 'update',
        filters: { id: execution.id },
        data: {
          status: result.success ? STEP_STATUS.COMPLETED : STEP_STATUS.FAILED,
          output_data: result.data,
          error_message: result.error,
          duration_ms: duration
        }
      });

      if (result.success) {
        // Continue to next nodes
        await this.continueToNextNodes(instanceId, node.id, { ...context, ...result.data });
      } else {
        throw new Error(result.error || 'Node execution failed');
      }

    } catch (error) {
      console.error(`Failed to execute node ${node.id}:`, error);
      
      // Update execution record with error
      await multiTenantDB.query('workflow_executions', {
        operation: 'update',
        filters: { 
          workflow_instance_id: instanceId,
          step_id: node.id 
        },
        data: {
          status: STEP_STATUS.FAILED,
          error_message: error.message
        }
      });
    }
  }

  async continueToNextNodes(instanceId, currentNodeId, context) {
    try {
      // Get workflow instance with definition
      const instances = await multiTenantDB.getWorkflowInstances({
        where: { id: instanceId }
      });
      
      const instance = instances[0];
      if (!instance || !instance.workflow_definitions) {
        throw new Error('Workflow instance not found or missing definition');
      }

      const { nodes, edges } = instance.workflow_definitions.definition;

      // Find outgoing edges from current node
      const outgoingEdges = edges.filter(edge => edge.source === currentNodeId);

      for (const edge of outgoingEdges) {
        // Check edge conditions if present
        if (edge.condition && !this.evaluateCondition(edge.condition, context)) {
          continue; // Skip this path
        }

        // Find target node
        const targetNode = nodes.find(node => node.id === edge.target);
        if (targetNode) {
          await this.executeNode(instanceId, targetNode, context);
        }
      }

      // Check if workflow is complete
      await this.checkWorkflowCompletion(instanceId);

    } catch (error) {
      console.error('Failed to continue to next nodes:', error);
    }
  }

  async checkWorkflowCompletion(instanceId) {
    try {
      // Get workflow instance with definition
      const instances = await multiTenantDB.getWorkflowInstances({
        where: { id: instanceId }
      });
      
      const instance = instances[0];
      if (!instance || !instance.workflow_definitions) {
        throw new Error('Workflow instance not found or missing definition');
      }

      const { nodes } = instance.workflow_definitions.definition;
      const endNodes = nodes.filter(node => node.type === NODE_TYPES.END);

      // Check if all end nodes have been reached
      const executions = await multiTenantDB.getExecutionLogs(instanceId);

      const completedEndNodes = endNodes.filter(endNode =>
        executions.some(exec => 
          exec.step_id === endNode.id && exec.status === STEP_STATUS.COMPLETED
        )
      );

      if (completedEndNodes.length > 0) {
        await this.updateWorkflowStatus(instanceId, EXECUTION_STATUS.COMPLETED);
        
        // Calculate progress
        await this.updateWorkflowProgress(instanceId, 100);

        // Log workflow completion
        await multiTenantDB.logWorkflowAudit({
          type: 'workflow_completed',
          entity_type: 'workflow_instance',
          entity_id: instanceId,
          action: 'complete',
          data: { workflowInstanceId: instanceId },
          user_id: enterpriseManager.currentUser?.id
        });
      }

    } catch (error) {
      console.error('Failed to check workflow completion:', error);
    }
  }

  async updateWorkflowStatus(instanceId, status, errorLog = null) {
    const updates = { 
      status,
      ...(status === EXECUTION_STATUS.RUNNING && { started_at: new Date().toISOString() }),
      ...(status === EXECUTION_STATUS.COMPLETED && { completed_at: new Date().toISOString() }),
      ...(errorLog && { error_log: errorLog })
    };

    await multiTenantDB.updateWorkflowInstance(instanceId, updates);
  }

  async updateWorkflowProgress(instanceId, percentage) {
    await multiTenantDB.updateWorkflowInstance(instanceId, { 
      progress_percentage: percentage 
    });
  }

  // =============================================================================
  // STEP HANDLERS
  // =============================================================================

  setupDefaultHandlers() {
    this.stepHandlers.set(NODE_TYPES.START, this.handleStartNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.END, this.handleEndNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.TASK, this.handleTaskNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.APPROVAL, this.handleApprovalNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.CONDITION, this.handleConditionNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.INTEGRATION, this.handleIntegrationNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.TIMER, this.handleTimerNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.NOTIFICATION, this.handleNotificationNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.DOCUMENT, this.handleDocumentNode.bind(this));
    this.stepHandlers.set(NODE_TYPES.DATA_TRANSFORM, this.handleDataTransformNode.bind(this));
  }

  async handleStartNode(node, context, instanceId) {
    return { success: true, data: context };
  }

  async handleEndNode(node, context, instanceId) {
    return { success: true, data: context };
  }

  async handleTaskNode(node, context, instanceId) {
    try {
      // Create task in integration_tasks table using multiTenantDB
      const result = await multiTenantDB.query('integration_tasks', {
        operation: 'insert',
        data: {
          integration_plan_id: context.integration_plan_id, // Assuming this exists in context
          title: node.data.title,
          description: node.data.description,
          status: 'not_started',
          priority: node.data.priority || 'medium',
          assigned_to: node.data.assignee,
          due_date: node.data.due_date
        }
      });

      if (result.error) throw new Error(result.error.message);
      const task = result.data[0];

      return { 
        success: true, 
        data: { 
          task_id: task.id,
          task_status: 'created'
        } 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleApprovalNode(node, context, instanceId) {
    try {
      // Create approval request - this would typically integrate with an approval system
      const approvalId = `approval_${instanceId}_${node.id}`;
      
      // Log approval creation for audit purposes
      await multiTenantDB.logWorkflowAudit({
        type: 'approval_created',
        entity_type: 'approval',
        entity_id: approvalId,
        action: 'create',
        data: {
          approvalId,
          nodeId: node.id,
          title: node.data.title,
          approvers: node.data.approvers
        },
        user_id: enterpriseManager.currentUser?.id
      });

      return { 
        success: true, 
        data: { 
          approval_id: approvalId,
          approval_status: 'pending'
        } 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleConditionNode(node, context, instanceId) {
    try {
      const conditionResult = this.evaluateCondition(node.data.condition, context);
      return { 
        success: true, 
        data: { 
          condition_result: conditionResult,
          condition_evaluated: node.data.condition
        } 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleIntegrationNode(node, context, instanceId) {
    try {
      const integrationId = node.data.integration_id;
      const connector = this.integrationConnectors.get(integrationId);
      
      if (!connector) {
        throw new Error(`Integration connector not found: ${integrationId}`);
      }

      const result = await connector.execute(node.data.action, context);
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleTimerNode(node, context, instanceId) {
    try {
      const delay = node.data.delay || 0; // delay in minutes
      
      if (delay > 0) {
        // Schedule execution continuation
        setTimeout(async () => {
          await this.continueToNextNodes(instanceId, node.id, context);
        }, delay * 60 * 1000);
        
        return { 
          success: true, 
          data: { 
            timer_set: true,
            delay_minutes: delay 
          } 
        };
      }
      
      return { success: true, data: context };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleNotificationNode(node, context, instanceId) {
    try {
      // Send notification (email, Slack, etc.)
      const notification = {
        type: node.data.notification_type || 'email',
        recipients: node.data.recipients,
        subject: node.data.subject,
        message: this.interpolateTemplate(node.data.message, context)
      };

      // This would integrate with notification service
      console.log('Sending notification:', notification);

      return { 
        success: true, 
        data: { 
          notification_sent: true,
          notification_type: notification.type 
        } 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleDocumentNode(node, context, instanceId) {
    try {
      // Generate or process document
      const document = {
        template_id: node.data.template_id,
        name: this.interpolateTemplate(node.data.name, context),
        data: context
      };

      // This would integrate with document generation service
      return { 
        success: true, 
        data: { 
          document_id: `doc_${instanceId}_${node.id}`,
          document_name: document.name 
        } 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async handleDataTransformNode(node, context, instanceId) {
    try {
      const transformation = node.data.transformation;
      const transformedData = this.applyDataTransformation(transformation, context);
      
      return { 
        success: true, 
        data: transformedData 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  evaluateCondition(condition, context) {
    try {
      // Simple condition evaluation
      // In production, this would use a secure expression evaluator
      const { field, operator, value } = condition;
      const contextValue = this.getNestedValue(context, field);

      switch (operator) {
        case 'equals':
          return contextValue === value;
        case 'not_equals':
          return contextValue !== value;
        case 'greater_than':
          return Number(contextValue) > Number(value);
        case 'less_than':
          return Number(contextValue) < Number(value);
        case 'contains':
          return String(contextValue).includes(String(value));
        case 'in':
          return Array.isArray(value) && value.includes(contextValue);
        default:
          return false;
      }
    } catch (error) {
      console.error('Failed to evaluate condition:', error);
      return false;
    }
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  interpolateTemplate(template, context) {
    return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
      return this.getNestedValue(context, path.trim()) || match;
    });
  }

  applyDataTransformation(transformation, context) {
    // Simple data transformation logic
    // In production, this would support complex transformations
    const result = { ...context };
    
    if (transformation.mappings) {
      transformation.mappings.forEach(mapping => {
        const sourceValue = this.getNestedValue(context, mapping.source);
        this.setNestedValue(result, mapping.target, sourceValue);
      });
    }

    return result;
  }

  setNestedValue(obj, path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((current, key) => {
      if (!current[key]) current[key] = {};
      return current[key];
    }, obj);
    target[lastKey] = value;
  }

  // =============================================================================
  // INTEGRATION CONNECTORS
  // =============================================================================

  registerIntegrationConnector(integrationId, connector) {
    this.integrationConnectors.set(integrationId, connector);
  }

  // =============================================================================
  // WORKFLOW MONITORING
  // =============================================================================

  async getWorkflowInstances(filters = {}) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      const queryFilters = {
        where: {}
      };

      if (filters.status) {
        queryFilters.where.status = filters.status;
      }

      if (filters.dealId) {
        queryFilters.where.deal_id = filters.dealId;
      }

      const instances = await multiTenantDB.getWorkflowInstances(queryFilters);
      return instances;
    } catch (error) {
      console.error('Failed to get workflow instances:', error);
      throw error;
    }
  }

  async getWorkflowExecutions(instanceId) {
    try {
      const organizationId = enterpriseManager.getOrganization()?.id;
      if (!organizationId) {
        throw new Error('No organization context');
      }

      // Set tenant context
      multiTenantDB.setTenantContext(organizationId);

      const executions = await multiTenantDB.getExecutionLogs(instanceId);
      return executions;
    } catch (error) {
      console.error('Failed to get workflow executions:', error);
      throw error;
    }
  }

  async pauseWorkflow(instanceId) {
    try {
      await this.updateWorkflowStatus(instanceId, EXECUTION_STATUS.PAUSED);
      
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_paused',
        entity_type: 'workflow_instance',
        entity_id: instanceId,
        action: 'pause',
        data: { workflowInstanceId: instanceId },
        user_id: enterpriseManager.currentUser?.id
      });

      return true;
    } catch (error) {
      console.error('Failed to pause workflow:', error);
      throw error;
    }
  }

  async resumeWorkflow(instanceId) {
    try {
      await this.updateWorkflowStatus(instanceId, EXECUTION_STATUS.RUNNING);
      
      // Continue execution from where it left off
      await this.executeWorkflow(instanceId);
      
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_resumed',
        entity_type: 'workflow_instance',
        entity_id: instanceId,
        action: 'resume',
        data: { workflowInstanceId: instanceId },
        user_id: enterpriseManager.currentUser?.id
      });

      return true;
    } catch (error) {
      console.error('Failed to resume workflow:', error);
      throw error;
    }
  }

  async cancelWorkflow(instanceId) {
    try {
      await this.updateWorkflowStatus(instanceId, EXECUTION_STATUS.CANCELLED);
      
      await multiTenantDB.logWorkflowAudit({
        type: 'workflow_cancelled',
        entity_type: 'workflow_instance',
        entity_id: instanceId,
        action: 'cancel',
        data: { workflowInstanceId: instanceId },
        user_id: enterpriseManager.currentUser?.id
      });

      return true;
    } catch (error) {
      console.error('Failed to cancel workflow:', error);
      throw error;
    }
  }
}

// Create singleton instance
export const workflowEngine = new WorkflowEngine();
export default workflowEngine;
