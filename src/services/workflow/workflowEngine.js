/**
 * Enterprise Workflow Engine
 * Manages complex deal workflows with conditional logic, approvals, and automation
 * Supports custom workflows for different deal types and investment strategies
 */

import { v4 as uuidv4 } from 'uuid';
import { auditService } from '../auditService.js';
import { rbacService } from '../rbacService.js';

class WorkflowEngine {
  constructor() {
    this.workflows = new Map();
    this.workflowInstances = new Map();
    this.workflowTemplates = new Map();
    this.approvalChains = new Map();
    this.automationRules = new Map();
    
    this.initializeDefaultWorkflows();
  }

  // Initialize default enterprise workflows
  initializeDefaultWorkflows() {
    // Growth Capital Investment Workflow
    this.registerWorkflow({
      id: 'growth_capital_workflow',
      name: 'Growth Capital Investment Process',
      description: 'Standard workflow for growth capital investments',
      dealTypes: ['Growth Capital', 'Expansion Capital'],
      stages: [
        {
          id: 'initial_screening',
          name: 'Initial Screening',
          description: 'Preliminary evaluation of investment opportunity',
          requiredFields: ['company_name', 'sector', 'revenue', 'growth_rate'],
          approvals: ['analyst'],
          automationRules: ['lead_scoring', 'sector_check'],
          slaHours: 48,
          nextStages: ['deep_dive_research']
        },
        {
          id: 'deep_dive_research',
          name: 'Deep Dive Research',
          description: 'Comprehensive market and company analysis',
          requiredFields: ['market_analysis', 'competitive_landscape', 'management_assessment'],
          approvals: ['senior_analyst', 'principal'],
          automationRules: ['data_room_setup', 'research_template'],
          slaHours: 120,
          nextStages: ['investment_committee_presentation', 'pass']
        },
        {
          id: 'investment_committee_presentation',
          name: 'Investment Committee',
          description: 'Present opportunity to investment committee',
          requiredFields: ['ic_memo', 'financial_model', 'risk_assessment'],
          approvals: ['investment_committee'],
          automationRules: ['ic_scheduling', 'document_distribution'],
          slaHours: 168,
          nextStages: ['term_sheet_negotiation', 'conditional_approval', 'pass']
        },
        {
          id: 'term_sheet_negotiation',
          name: 'Term Sheet Negotiation',
          description: 'Negotiate investment terms with target company',
          requiredFields: ['term_sheet', 'valuation_analysis', 'negotiation_log'],
          approvals: ['managing_director'],
          automationRules: ['legal_review_initiation'],
          slaHours: 240,
          nextStages: ['due_diligence', 'pass']
        },
        {
          id: 'due_diligence',
          name: 'Due Diligence',
          description: 'Comprehensive due diligence process',
          requiredFields: ['dd_checklist', 'management_presentations', 'expert_calls'],
          approvals: ['due_diligence_lead'],
          automationRules: ['dd_checklist_automation', 'expert_network_engagement'],
          slaHours: 720, // 30 days
          nextStages: ['final_investment_committee', 'pass']
        },
        {
          id: 'final_investment_committee',
          name: 'Final Investment Committee',
          description: 'Final investment decision',
          requiredFields: ['final_ic_memo', 'dd_summary', 'investment_recommendation'],
          approvals: ['investment_committee_final'],
          automationRules: ['final_documentation_prep'],
          slaHours: 72,
          nextStages: ['legal_documentation', 'pass']
        },
        {
          id: 'legal_documentation',
          name: 'Legal Documentation',
          description: 'Prepare and execute legal documents',
          requiredFields: ['spa', 'subscription_agreement', 'governance_documents'],
          approvals: ['legal_counsel'],
          automationRules: ['document_execution', 'closing_coordination'],
          slaHours: 480, // 20 days
          nextStages: ['closing']
        },
        {
          id: 'closing',
          name: 'Closing',
          description: 'Complete investment transaction',
          requiredFields: ['wire_instructions', 'closing_conditions', 'board_resolutions'],
          approvals: ['managing_director', 'operations'],
          automationRules: ['portfolio_company_onboarding', 'board_setup'],
          slaHours: 24,
          nextStages: ['portfolio_monitoring']
        },
        {
          id: 'portfolio_monitoring',
          name: 'Portfolio Monitoring',
          description: 'Ongoing portfolio company monitoring',
          requiredFields: ['board_package_template', 'kpi_dashboard'],
          approvals: [],
          automationRules: ['monthly_reporting', 'performance_tracking'],
          slaHours: null, // Ongoing
          nextStages: []
        }
      ],
      conditionalLogic: {
        'initial_screening': {
          conditions: [
            {
              field: 'lead_score',
              operator: 'gte',
              value: 70,
              nextStage: 'deep_dive_research'
            },
            {
              field: 'lead_score',
              operator: 'lt',
              value: 70,
              nextStage: 'pass'
            }
          ]
        }
      },
      escalationRules: {
        slaBreachHours: 24,
        escalationChain: ['team_lead', 'principal', 'managing_director']
      }
    });

    // Buyout Investment Workflow
    this.registerWorkflow({
      id: 'buyout_workflow',
      name: 'Buyout Investment Process',
      description: 'Standard workflow for buyout investments',
      dealTypes: ['Buyout', 'Management Buyout', 'Leveraged Buyout'],
      stages: [
        {
          id: 'origination',
          name: 'Deal Origination',
          description: 'Initial deal identification and qualification',
          requiredFields: ['company_name', 'sector', 'revenue', 'ebitda'],
          approvals: ['origination_team'],
          automationRules: ['initial_valuation', 'comparables_analysis'],
          slaHours: 72,
          nextStages: ['preliminary_diligence']
        },
        {
          id: 'preliminary_diligence',
          name: 'Preliminary Diligence',
          description: 'Initial assessment and management meetings',
          requiredFields: ['management_presentation', 'financial_analysis', 'market_overview'],
          approvals: ['investment_team'],
          automationRules: ['cim_analysis', 'industry_research'],
          slaHours: 168,
          nextStages: ['loi_submission', 'pass']
        },
        {
          id: 'loi_submission',
          name: 'LOI Submission',
          description: 'Submit letter of intent',
          requiredFields: ['loi', 'valuation_rationale', 'process_timeline'],
          approvals: ['principal', 'managing_director'],
          automationRules: ['auction_tracking', 'competitive_analysis'],
          slaHours: 120,
          nextStages: ['confirmatory_diligence', 'pass']
        },
        {
          id: 'confirmatory_diligence',
          name: 'Confirmatory Due Diligence',
          description: 'Comprehensive due diligence process',
          requiredFields: ['financial_dd', 'commercial_dd', 'operational_dd', 'legal_dd'],
          approvals: ['due_diligence_committee'],
          automationRules: ['dd_workstream_coordination', 'expert_calls_scheduling'],
          slaHours: 1080, // 45 days
          nextStages: ['investment_committee_final', 'pass']
        }
      ]
    });
  }

  // Register new workflow template
  registerWorkflow(workflowConfig) {
    this.workflowTemplates.set(workflowConfig.id, {
      ...workflowConfig,
      created: new Date(),
      version: '1.0',
      active: true
    });
    
    console.log(`Registered workflow: ${workflowConfig.name}`);
  }

  // Start new workflow instance
  async startWorkflow(workflowId, dealId, initialData, userId) {
    const template = this.workflowTemplates.get(workflowId);
    if (!template) {
      throw new Error(`Workflow template not found: ${workflowId}`);
    }

    // Check permissions
    if (!rbacService.hasPermission(userId, dealId, 'workflow.start')) {
      throw new Error('Insufficient permissions to start workflow');
    }

    const instanceId = uuidv4();
    const instance = {
      id: instanceId,
      workflowId: workflowId,
      dealId: dealId,
      currentStage: template.stages[0].id,
      status: 'active',
      data: { ...initialData },
      history: [],
      approvals: new Map(),
      startedBy: userId,
      startedAt: new Date(),
      updatedAt: new Date(),
      slaBreaches: [],
      notifications: []
    };

    this.workflowInstances.set(instanceId, instance);

    // Start first stage
    await this.executeStage(instanceId, template.stages[0].id, userId);

    // Audit workflow start
    await auditService.logEvent('workflow_started', {
      action: 'start',
      resource: 'workflow_instance',
      resourceId: instanceId,
      details: {
        workflowId,
        dealId,
        initialStage: template.stages[0].id
      },
      userId,
      component: 'workflow_engine'
    });

    return instance;
  }

  // Execute workflow stage
  async executeStage(instanceId, stageId, userId) {
    const instance = this.workflowInstances.get(instanceId);
    const template = this.workflowTemplates.get(instance.workflowId);
    const stage = template.stages.find(s => s.id === stageId);

    if (!stage) {
      throw new Error(`Stage not found: ${stageId}`);
    }

    // Execute automation rules
    for (const ruleId of stage.automationRules) {
      await this.executeAutomationRule(ruleId, instance, stage);
    }

    // Set SLA timer if specified
    if (stage.slaHours) {
      const slaDeadline = new Date(Date.now() + (stage.slaHours * 60 * 60 * 1000));
      this.scheduleSlaCheck(instanceId, stageId, slaDeadline);
    }

    // Update instance
    instance.currentStage = stageId;
    instance.updatedAt = new Date();
    instance.history.push({
      stage: stageId,
      enteredAt: new Date(),
      enteredBy: userId,
      status: 'in_progress'
    });

    // Notify required approvers
    await this.notifyApprovers(instance, stage);
  }

  // Execute automation rule
  async executeAutomationRule(ruleId, instance, stage) {
    const automationRules = {
      'lead_scoring': async () => {
        // Auto-calculate lead score
        if (instance.data.company_details) {
          const score = this.calculateLeadScore(instance.data.company_details);
          instance.data.lead_score = score;
        }
      },
      'data_room_setup': async () => {
        // Auto-setup data room
        instance.data.data_room = {
          id: uuidv4(),
          url: `https://dataroom.deallab.com/${instance.dealId}`,
          created: new Date(),
          status: 'setup_pending'
        };
      },
      'ic_scheduling': async () => {
        // Auto-schedule investment committee meeting
        const nextIcDate = this.getNextIcDate();
        instance.data.ic_meeting = {
          scheduled: nextIcDate,
          location: 'Conference Room A',
          duration: 60,
          attendees: this.getIcAttendees()
        };
      },
      'dd_checklist_automation': async () => {
        // Auto-generate due diligence checklist
        const checklist = this.generateDdChecklist(instance.data.deal_type);
        instance.data.dd_checklist = checklist;
      }
    };

    const rule = automationRules[ruleId];
    if (rule) {
      await rule();
      console.log(`Executed automation rule: ${ruleId} for instance: ${instance.id}`);
    }
  }

  // Approve stage
  async approveStage(instanceId, stageId, userId, approvalData) {
    const instance = this.workflowInstances.get(instanceId);
    const template = this.workflowTemplates.get(instance.workflowId);
    const stage = template.stages.find(s => s.id === stageId);

    // Check if user can approve this stage
    if (!this.canApproveStage(userId, stage)) {
      throw new Error('User not authorized to approve this stage');
    }

    // Record approval
    const approvalId = uuidv4();
    instance.approvals.set(approvalId, {
      stageId,
      userId,
      timestamp: new Date(),
      decision: 'approved',
      comments: approvalData.comments,
      conditions: approvalData.conditions
    });

    // Check if all required approvals are complete
    const requiredApprovals = stage.approvals;
    const stageApprovals = Array.from(instance.approvals.values())
      .filter(a => a.stageId === stageId && a.decision === 'approved');

    if (this.areAllApprovalsComplete(requiredApprovals, stageApprovals)) {
      await this.completeStage(instanceId, stageId, userId);
    }

    // Audit approval
    await auditService.logEvent('workflow_approval', {
      action: 'approve',
      resource: 'workflow_approval',
      resourceId: approvalId,
      details: {
        instanceId,
        stageId,
        decision: 'approved'
      },
      userId,
      component: 'workflow_engine'
    });
  }

  // Complete stage and advance workflow
  async completeStage(instanceId, stageId, userId) {
    const instance = this.workflowInstances.get(instanceId);
    const template = this.workflowTemplates.get(instance.workflowId);
    const stage = template.stages.find(s => s.id === stageId);

    // Mark stage as complete
    const historyEntry = instance.history.find(h => h.stage === stageId);
    if (historyEntry) {
      historyEntry.status = 'completed';
      historyEntry.completedAt = new Date();
      historyEntry.completedBy = userId;
    }

    // Determine next stage based on conditional logic
    const nextStageId = this.determineNextStage(instance, stage);
    
    if (nextStageId) {
      await this.executeStage(instanceId, nextStageId, userId);
    } else {
      // Workflow complete
      instance.status = 'completed';
      instance.completedAt = new Date();
    }

    instance.updatedAt = new Date();
  }

  // Determine next stage based on conditional logic
  determineNextStage(instance, currentStage) {
    const template = this.workflowTemplates.get(instance.workflowId);
    const conditionalLogic = template.conditionalLogic?.[currentStage.id];

    if (conditionalLogic) {
      for (const condition of conditionalLogic.conditions) {
        if (this.evaluateCondition(instance.data, condition)) {
          return condition.nextStage;
        }
      }
    }

    // Default to first next stage if no conditions match
    return currentStage.nextStages?.[0];
  }

  // Evaluate conditional logic
  evaluateCondition(data, condition) {
    const fieldValue = this.getNestedValue(data, condition.field);
    
    switch (condition.operator) {
      case 'eq': return fieldValue === condition.value;
      case 'ne': return fieldValue !== condition.value;
      case 'gt': return fieldValue > condition.value;
      case 'gte': return fieldValue >= condition.value;
      case 'lt': return fieldValue < condition.value;
      case 'lte': return fieldValue <= condition.value;
      case 'contains': return fieldValue?.includes(condition.value);
      case 'in': return condition.value.includes(fieldValue);
      default: return false;
    }
  }

  // Get nested object value
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Check if user can approve stage
  canApproveStage(userId, stage) {
    // This would integrate with RBAC service
    const userRoles = rbacService.getUserRoles(userId);
    return stage.approvals.some(role => userRoles.includes(role));
  }

  // Check if all required approvals are complete
  areAllApprovalsComplete(requiredApprovals, stageApprovals) {
    return requiredApprovals.every(role => 
      stageApprovals.some(approval => 
        rbacService.getUserRoles(approval.userId).includes(role)
      )
    );
  }

  // Schedule SLA check
  scheduleSlaCheck(instanceId, stageId, deadline) {
    const delay = deadline.getTime() - Date.now();
    
    setTimeout(() => {
      this.checkSlaCompliance(instanceId, stageId);
    }, delay);
  }

  // Check SLA compliance and escalate if needed
  async checkSlaCompliance(instanceId, stageId) {
    const instance = this.workflowInstances.get(instanceId);
    const template = this.workflowTemplates.get(instance.workflowId);
    
    if (instance.currentStage === stageId && instance.status === 'active') {
      // SLA breach detected
      instance.slaBreaches.push({
        stageId,
        breachedAt: new Date(),
        escalated: false
      });

      // Trigger escalation
      await this.escalateSlaBreach(instance, stageId);
    }
  }

  // Escalate SLA breach
  async escalateSlaBreach(instance, stageId) {
    const template = this.workflowTemplates.get(instance.workflowId);
    const escalationChain = template.escalationRules?.escalationChain || [];

    for (const role of escalationChain) {
      // Send escalation notification
      await this.sendEscalationNotification(instance, stageId, role);
    }

    // Mark as escalated
    const breach = instance.slaBreaches.find(b => b.stageId === stageId);
    if (breach) {
      breach.escalated = true;
      breach.escalatedAt = new Date();
    }
  }

  // Send escalation notification
  async sendEscalationNotification(instance, stageId, role) {
    // This would integrate with notification service
    console.log(`SLA breach escalation - Instance: ${instance.id}, Stage: ${stageId}, Role: ${role}`);
  }

  // Notify required approvers
  async notifyApprovers(instance, stage) {
    for (const role of stage.approvals) {
      // Send notification to users with this role
      console.log(`Notification sent to ${role} for approval of stage ${stage.id}`);
    }
  }

  // Get workflow instance status
  getWorkflowStatus(instanceId) {
    const instance = this.workflowInstances.get(instanceId);
    if (!instance) {
      return null;
    }

    const template = this.workflowTemplates.get(instance.workflowId);
    const currentStage = template.stages.find(s => s.id === instance.currentStage);

    return {
      instance: {
        id: instance.id,
        status: instance.status,
        currentStage: currentStage?.name,
        progress: this.calculateProgress(instance, template),
        slaStatus: this.getSlaStatus(instance),
        pendingApprovals: this.getPendingApprovals(instance)
      },
      template: {
        name: template.name,
        totalStages: template.stages.length
      }
    };
  }

  // Calculate workflow progress
  calculateProgress(instance, template) {
    const completedStages = instance.history.filter(h => h.status === 'completed').length;
    const totalStages = template.stages.length;
    return Math.round((completedStages / totalStages) * 100);
  }

  // Get SLA status
  getSlaStatus(instance) {
    const breaches = instance.slaBreaches.length;
    const currentStageHistory = instance.history.find(h => h.stage === instance.currentStage);
    
    if (currentStageHistory) {
      const hoursInStage = (Date.now() - currentStageHistory.enteredAt.getTime()) / (1000 * 60 * 60);
      return {
        breaches,
        currentStageHours: Math.round(hoursInStage),
        status: breaches > 0 ? 'breach' : 'compliant'
      };
    }

    return { breaches, status: 'unknown' };
  }

  // Get pending approvals
  getPendingApprovals(instance) {
    const template = this.workflowTemplates.get(instance.workflowId);
    const currentStage = template.stages.find(s => s.id === instance.currentStage);
    
    if (!currentStage) return [];

    const stageApprovals = Array.from(instance.approvals.values())
      .filter(a => a.stageId === instance.currentStage);

    return currentStage.approvals.filter(role => 
      !stageApprovals.some(approval => 
        rbacService.getUserRoles(approval.userId).includes(role)
      )
    );
  }

  // Helper methods for automation rules
  calculateLeadScore(companyDetails) {
    // Simplified lead scoring algorithm
    let score = 50;
    
    if (companyDetails.revenue > 50000000) score += 20;
    if (companyDetails.growth_rate > 0.3) score += 15;
    if (companyDetails.employees > 100) score += 10;
    
    return Math.min(100, score);
  }

  getNextIcDate() {
    // Return next Tuesday at 2 PM
    const next = new Date();
    next.setDate(next.getDate() + (2 - next.getDay() + 7) % 7);
    next.setHours(14, 0, 0, 0);
    return next;
  }

  getIcAttendees() {
    return [
      'managing_director@firm.com',
      'principal@firm.com', 
      'investment_committee@firm.com'
    ];
  }

  generateDdChecklist(dealType) {
    const baseItems = [
      'Financial statements (3 years)',
      'Management presentations',
      'Legal structure review',
      'Market analysis',
      'Competitive landscape',
      'Customer references'
    ];

    const dealSpecificItems = {
      'Growth Capital': [
        'SaaS metrics analysis',
        'Customer cohort analysis',
        'Technology stack review'
      ],
      'Buyout': [
        'Working capital analysis',
        'Debt capacity assessment',
        'Management incentive plan'
      ]
    };

    return [
      ...baseItems,
      ...(dealSpecificItems[dealType] || [])
    ].map(item => ({
      id: uuidv4(),
      description: item,
      status: 'pending',
      assignee: null,
      dueDate: null
    }));
  }
}

// Create singleton instance
export const workflowEngine = new WorkflowEngine();
export default workflowEngine;