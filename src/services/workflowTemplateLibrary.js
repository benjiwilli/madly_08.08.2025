/**
 * Workflow Template Library
 * Phase 7.2: Pre-built M&A workflow templates
 * Comprehensive template library for common M&A processes
 */

import { multiTenantDB } from './multiTenantDatabase.js';

class WorkflowTemplateLibrary {
  constructor() {
    this.templates = new Map();
    this.categories = new Map();
    this.initializeDefaultTemplates();
  }

  /**
   * Initialize default M&A workflow templates
   */
  initializeDefaultTemplates() {
    // Due Diligence Templates
    this.addTemplate(this.createDueDiligenceTemplate());
    this.addTemplate(this.createFinancialDDTemplate());
    this.addTemplate(this.createLegalDDTemplate());
    this.addTemplate(this.createOperationalDDTemplate());
    
    // LOI and Term Sheet Templates
    this.addTemplate(this.createLOIProcessTemplate());
    this.addTemplate(this.createTermSheetNegotiationTemplate());
    
    // Closing Process Templates
    this.addTemplate(this.createClosingProcessTemplate());
    this.addTemplate(this.createPostClosingIntegrationTemplate());
    
    // Approval and Governance Templates
    this.addTemplate(this.createInvestmentCommitteeTemplate());
    this.addTemplate(this.createComplianceReviewTemplate());
    
    // Fund Formation Templates
    this.addTemplate(this.createFundFormationTemplate());
    this.addTemplate(this.createLPOnboardingTemplate());
    
    // Portfolio Management Templates
    this.addTemplate(this.createPortfolioReviewTemplate());
    this.addTemplate(this.createExitPreparationTemplate());
  }

  /**
   * Add a template to the library
   * @param {Object} template - Template definition
   */
  addTemplate(template) {
    this.templates.set(template.id, template);
    
    // Add to category
    if (!this.categories.has(template.category)) {
      this.categories.set(template.category, []);
    }
    this.categories.get(template.category).push(template.id);
  }

  /**
   * Get all templates
   * @returns {Array} All templates
   */
  getAllTemplates() {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by category
   * @param {string} category - Template category
   * @returns {Array} Templates in category
   */
  getTemplatesByCategory(category) {
    const templateIds = this.categories.get(category) || [];
    return templateIds.map(id => this.templates.get(id));
  }

  /**
   * Get template by ID
   * @param {string} templateId - Template ID
   * @returns {Object} Template
   */
  getTemplate(templateId) {
    return this.templates.get(templateId);
  }

  /**
   * Create workflow from template
   * @param {string} templateId - Template ID
   * @param {Object} parameters - Template parameters
   * @returns {Object} Workflow definition
   */
  createWorkflowFromTemplate(templateId, parameters = {}) {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    // Clone template and apply parameters
    const workflow = JSON.parse(JSON.stringify(template.workflow));
    
    // Replace parameter placeholders
    this.applyParameters(workflow, parameters);
    
    // Generate unique IDs for nodes and edges
    this.generateUniqueIds(workflow);
    
    return {
      ...workflow,
      name: parameters.name || template.name,
      description: parameters.description || template.description,
      createdFrom: templateId,
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Apply parameters to workflow template
   * @param {Object} workflow - Workflow definition
   * @param {Object} parameters - Parameters to apply
   */
  applyParameters(workflow, parameters) {
    const applyToObject = (obj) => {
      if (typeof obj === 'string') {
        return obj.replace(/\{\{(\w+)\}\}/g, (match, key) => {
          return parameters[key] || match;
        });
      } else if (Array.isArray(obj)) {
        return obj.map(applyToObject);
      } else if (obj && typeof obj === 'object') {
        const newObj = {};
        for (const [key, value] of Object.entries(obj)) {
          newObj[key] = applyToObject(value);
        }
        return newObj;
      }
      return obj;
    };

    workflow.nodes = applyToObject(workflow.nodes);
    workflow.edges = applyToObject(workflow.edges);
  }

  /**
   * Generate unique IDs for workflow elements
   * @param {Object} workflow - Workflow definition
   */
  generateUniqueIds(workflow) {
    const idMap = new Map();
    const generateId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Generate new node IDs
    workflow.nodes.forEach(node => {
      const newId = generateId(node.type);
      idMap.set(node.id, newId);
      node.id = newId;
    });

    // Update edge references
    workflow.edges.forEach(edge => {
      edge.id = generateId('edge');
      edge.source = idMap.get(edge.source) || edge.source;
      edge.target = idMap.get(edge.target) || edge.target;
    });
  }

  // Template Creation Methods

  createDueDiligenceTemplate() {
    return {
      id: 'due_diligence_comprehensive',
      name: 'Comprehensive Due Diligence Process',
      description: 'Complete due diligence workflow with all major workstreams',
      category: 'due_diligence',
      tags: ['due diligence', 'financial', 'legal', 'operational'],
      estimatedDuration: '4-8 weeks',
      complexity: 'high',
      workflow: {
        nodes: [
          {
            id: 'start_dd',
            type: 'start',
            position: { x: 400, y: 50 },
            data: { label: 'Start Due Diligence' }
          },
          {
            id: 'dd_kickoff',
            type: 'task',
            position: { x: 400, y: 150 },
            data: {
              label: 'DD Kickoff Meeting',
              config: {
                assignee: '{{lead_partner}}',
                priority: 'high',
                checklist: [
                  'Schedule kickoff meeting',
                  'Distribute DD checklist',
                  'Set up data room access',
                  'Assign workstream leads'
                ]
              }
            }
          },
          {
            id: 'parallel_dd',
            type: 'parallel',
            position: { x: 400, y: 250 },
            data: { label: 'Parallel DD Workstreams' }
          },
          {
            id: 'financial_dd',
            type: 'due_diligence',
            position: { x: 100, y: 350 },
            data: {
              label: 'Financial Due Diligence',
              config: {
                workstream: 'financial',
                assignee: '{{financial_lead}}',
                checklist: 'financial_dd_comprehensive'
              }
            }
          },
          {
            id: 'legal_dd',
            type: 'due_diligence',
            position: { x: 300, y: 350 },
            data: {
              label: 'Legal Due Diligence',
              config: {
                workstream: 'legal',
                assignee: '{{legal_lead}}',
                checklist: 'legal_dd_comprehensive'
              }
            }
          },
          {
            id: 'operational_dd',
            type: 'due_diligence',
            position: { x: 500, y: 350 },
            data: {
              label: 'Operational Due Diligence',
              config: {
                workstream: 'operational',
                assignee: '{{operational_lead}}',
                checklist: 'operational_dd_comprehensive'
              }
            }
          },
          {
            id: 'commercial_dd',
            type: 'due_diligence',
            position: { x: 700, y: 350 },
            data: {
              label: 'Commercial Due Diligence',
              config: {
                workstream: 'commercial',
                assignee: '{{commercial_lead}}',
                checklist: 'commercial_dd_comprehensive'
              }
            }
          },
          {
            id: 'merge_dd',
            type: 'merge',
            position: { x: 400, y: 450 },
            data: { label: 'Consolidate DD Findings' }
          },
          {
            id: 'dd_report',
            type: 'task',
            position: { x: 400, y: 550 },
            data: {
              label: 'Generate DD Report',
              config: {
                assignee: '{{lead_partner}}',
                template: 'dd_executive_summary'
              }
            }
          },
          {
            id: 'ic_decision',
            type: 'decision',
            position: { x: 400, y: 650 },
            data: {
              label: 'Investment Committee Decision',
              config: {
                condition: {
                  left: 'dd_recommendation',
                  operator: '===',
                  right: 'proceed'
                }
              }
            }
          },
          {
            id: 'proceed_loi',
            type: 'task',
            position: { x: 300, y: 750 },
            data: {
              label: 'Proceed to LOI',
              config: {
                assignee: '{{lead_partner}}',
                nextPhase: 'loi_generation'
              }
            }
          },
          {
            id: 'pass_deal',
            type: 'task',
            position: { x: 500, y: 750 },
            data: {
              label: 'Pass on Deal',
              config: {
                assignee: '{{lead_partner}}',
                notification: 'deal_pass_notification'
              }
            }
          },
          {
            id: 'end_dd',
            type: 'end',
            position: { x: 400, y: 850 },
            data: { label: 'End Due Diligence' }
          }
        ],
        edges: [
          { id: 'e1', source: 'start_dd', target: 'dd_kickoff' },
          { id: 'e2', source: 'dd_kickoff', target: 'parallel_dd' },
          { id: 'e3', source: 'parallel_dd', target: 'financial_dd' },
          { id: 'e4', source: 'parallel_dd', target: 'legal_dd' },
          { id: 'e5', source: 'parallel_dd', target: 'operational_dd' },
          { id: 'e6', source: 'parallel_dd', target: 'commercial_dd' },
          { id: 'e7', source: 'financial_dd', target: 'merge_dd' },
          { id: 'e8', source: 'legal_dd', target: 'merge_dd' },
          { id: 'e9', source: 'operational_dd', target: 'merge_dd' },
          { id: 'e10', source: 'commercial_dd', target: 'merge_dd' },
          { id: 'e11', source: 'merge_dd', target: 'dd_report' },
          { id: 'e12', source: 'dd_report', target: 'ic_decision' },
          { id: 'e13', source: 'ic_decision', target: 'proceed_loi', condition: 'true' },
          { id: 'e14', source: 'ic_decision', target: 'pass_deal', condition: 'false' },
          { id: 'e15', source: 'proceed_loi', target: 'end_dd' },
          { id: 'e16', source: 'pass_deal', target: 'end_dd' }
        ]
      },
      parameters: [
        { key: 'lead_partner', label: 'Lead Partner', type: 'user', required: true },
        { key: 'financial_lead', label: 'Financial DD Lead', type: 'user', required: true },
        { key: 'legal_lead', label: 'Legal DD Lead', type: 'user', required: true },
        { key: 'operational_lead', label: 'Operational DD Lead', type: 'user', required: true },
        { key: 'commercial_lead', label: 'Commercial DD Lead', type: 'user', required: true },
        { key: 'target_company', label: 'Target Company', type: 'text', required: true },
        { key: 'deal_size', label: 'Deal Size', type: 'number', required: true }
      ]
    };
  }

  createLOIProcessTemplate() {
    return {
      id: 'loi_generation_process',
      name: 'Letter of Intent Generation Process',
      description: 'Complete LOI negotiation and execution workflow',
      category: 'negotiations',
      tags: ['loi', 'negotiations', 'legal'],
      estimatedDuration: '2-4 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [
          {
            id: 'start_loi',
            type: 'start',
            position: { x: 400, y: 50 },
            data: { label: 'Start LOI Process' }
          },
          {
            id: 'draft_loi',
            type: 'loi_generation',
            position: { x: 400, y: 150 },
            data: {
              label: 'Draft Initial LOI',
              config: {
                template: 'standard_loi',
                assignee: '{{legal_counsel}}'
              }
            }
          },
          {
            id: 'internal_review',
            type: 'approval_workflow',
            position: { x: 400, y: 250 },
            data: {
              label: 'Internal LOI Review',
              config: {
                approvers: ['{{lead_partner}}', '{{managing_director}}'],
                requiredApprovals: 2
              }
            }
          },
          {
            id: 'send_loi',
            type: 'email',
            position: { x: 400, y: 350 },
            data: {
              label: 'Send LOI to Target',
              config: {
                to: '{{target_contact}}',
                template: 'loi_submission',
                attachments: ['loi_document']
              }
            }
          },
          {
            id: 'negotiation_loop',
            type: 'decision',
            position: { x: 400, y: 450 },
            data: {
              label: 'Negotiation Required?',
              config: {
                condition: {
                  left: 'response_status',
                  operator: '===',
                  right: 'changes_requested'
                }
              }
            }
          },
          {
            id: 'negotiate_terms',
            type: 'task',
            position: { x: 200, y: 550 },
            data: {
              label: 'Negotiate Terms',
              config: {
                assignee: '{{lead_partner}}',
                deadline: '{{negotiation_deadline}}'
              }
            }
          },
          {
            id: 'finalize_loi',
            type: 'task',
            position: { x: 600, y: 550 },
            data: {
              label: 'Finalize LOI',
              config: {
                assignee: '{{legal_counsel}}'
              }
            }
          },
          {
            id: 'execute_loi',
            type: 'docusign',
            position: { x: 600, y: 650 },
            data: {
              label: 'Execute LOI',
              config: {
                template: 'loi_execution',
                signers: ['{{company_signatory}}', '{{target_signatory}}']
              }
            }
          },
          {
            id: 'end_loi',
            type: 'end',
            position: { x: 400, y: 750 },
            data: { label: 'LOI Executed' }
          }
        ],
        edges: [
          { id: 'e1', source: 'start_loi', target: 'draft_loi' },
          { id: 'e2', source: 'draft_loi', target: 'internal_review' },
          { id: 'e3', source: 'internal_review', target: 'send_loi' },
          { id: 'e4', source: 'send_loi', target: 'negotiation_loop' },
          { id: 'e5', source: 'negotiation_loop', target: 'negotiate_terms', condition: 'true' },
          { id: 'e6', source: 'negotiation_loop', target: 'finalize_loi', condition: 'false' },
          { id: 'e7', source: 'negotiate_terms', target: 'negotiation_loop' },
          { id: 'e8', source: 'finalize_loi', target: 'execute_loi' },
          { id: 'e9', source: 'execute_loi', target: 'end_loi' }
        ]
      },
      parameters: [
        { key: 'legal_counsel', label: 'Legal Counsel', type: 'user', required: true },
        { key: 'lead_partner', label: 'Lead Partner', type: 'user', required: true },
        { key: 'managing_director', label: 'Managing Director', type: 'user', required: true },
        { key: 'target_contact', label: 'Target Company Contact', type: 'email', required: true },
        { key: 'company_signatory', label: 'Company Signatory', type: 'user', required: true },
        { key: 'target_signatory', label: 'Target Signatory', type: 'email', required: true },
        { key: 'negotiation_deadline', label: 'Negotiation Deadline', type: 'date', required: false }
      ]
    };
  }

  createClosingProcessTemplate() {
    return {
      id: 'closing_process_comprehensive',
      name: 'Deal Closing Process',
      description: 'Complete deal closing workflow with all required steps',
      category: 'closing',
      tags: ['closing', 'legal', 'funding', 'execution'],
      estimatedDuration: '6-12 weeks',
      complexity: 'high',
      workflow: {
        nodes: [
          {
            id: 'start_closing',
            type: 'start',
            position: { x: 400, y: 50 },
            data: { label: 'Start Closing Process' }
          },
          {
            id: 'definitive_agreement',
            type: 'contract_review',
            position: { x: 400, y: 150 },
            data: {
              label: 'Finalize Definitive Agreement',
              config: {
                document_type: 'purchase_agreement',
                reviewers: ['{{legal_team}}']
              }
            }
          },
          {
            id: 'closing_conditions',
            type: 'task',
            position: { x: 400, y: 250 },
            data: {
              label: 'Satisfy Closing Conditions',
              config: {
                checklist: 'closing_conditions_checklist',
                assignee: '{{deal_lead}}'
              }
            }
          },
          {
            id: 'funding_ready',
            type: 'decision',
            position: { x: 400, y: 350 },
            data: {
              label: 'Funding Ready?',
              config: {
                condition: {
                  left: 'funding_status',
                  operator: '===',
                  right: 'committed'
                }
              }
            }
          },
          {
            id: 'wire_funds',
            type: 'task',
            position: { x: 400, y: 450 },
            data: {
              label: 'Wire Funds',
              config: {
                assignee: '{{finance_team}}',
                amount: '{{deal_amount}}'
              }
            }
          },
          {
            id: 'closing_docs',
            type: 'docusign',
            position: { x: 400, y: 550 },
            data: {
              label: 'Execute Closing Documents',
              config: {
                template: 'closing_package',
                signers: ['{{all_parties}}']
              }
            }
          },
          {
            id: 'post_closing',
            type: 'task',
            position: { x: 400, y: 650 },
            data: {
              label: 'Post-Closing Activities',
              config: {
                checklist: 'post_closing_checklist',
                assignee: '{{deal_lead}}'
              }
            }
          },
          {
            id: 'end_closing',
            type: 'end',
            position: { x: 400, y: 750 },
            data: { label: 'Deal Closed' }
          }
        ],
        edges: [
          { id: 'e1', source: 'start_closing', target: 'definitive_agreement' },
          { id: 'e2', source: 'definitive_agreement', target: 'closing_conditions' },
          { id: 'e3', source: 'closing_conditions', target: 'funding_ready' },
          { id: 'e4', source: 'funding_ready', target: 'wire_funds', condition: 'true' },
          { id: 'e5', source: 'wire_funds', target: 'closing_docs' },
          { id: 'e6', source: 'closing_docs', target: 'post_closing' },
          { id: 'e7', source: 'post_closing', target: 'end_closing' }
        ]
      },
      parameters: [
        { key: 'deal_lead', label: 'Deal Lead', type: 'user', required: true },
        { key: 'legal_team', label: 'Legal Team', type: 'user_group', required: true },
        { key: 'finance_team', label: 'Finance Team', type: 'user_group', required: true },
        { key: 'deal_amount', label: 'Deal Amount', type: 'number', required: true },
        { key: 'all_parties', label: 'All Signing Parties', type: 'email_list', required: true }
      ]
    };
  }

  // Additional template creation methods would follow the same pattern
  createFinancialDDTemplate() {
    return {
      id: 'financial_dd_focused',
      name: 'Financial Due Diligence',
      description: 'Focused financial due diligence workflow',
      category: 'due_diligence',
      tags: ['financial', 'analysis', 'modeling'],
      estimatedDuration: '3-4 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [
          // Simplified financial DD workflow nodes
        ],
        edges: []
      },
      parameters: []
    };
  }

  createLegalDDTemplate() {
    return {
      id: 'legal_dd_focused',
      name: 'Legal Due Diligence',
      description: 'Comprehensive legal due diligence workflow',
      category: 'due_diligence',
      tags: ['legal', 'compliance', 'contracts'],
      estimatedDuration: '2-3 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createOperationalDDTemplate() {
    return {
      id: 'operational_dd_focused',
      name: 'Operational Due Diligence',
      description: 'Operational and management due diligence workflow',
      category: 'due_diligence',
      tags: ['operational', 'management', 'processes'],
      estimatedDuration: '3-4 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createTermSheetNegotiationTemplate() {
    return {
      id: 'term_sheet_negotiation',
      name: 'Term Sheet Negotiation',
      description: 'Term sheet development and negotiation process',
      category: 'negotiations',
      tags: ['term sheet', 'negotiations', 'structuring'],
      estimatedDuration: '2-3 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createPostClosingIntegrationTemplate() {
    return {
      id: 'post_closing_integration',
      name: 'Post-Closing Integration',
      description: 'Portfolio company integration workflow',
      category: 'portfolio',
      tags: ['integration', 'portfolio', 'management'],
      estimatedDuration: '3-6 months',
      complexity: 'high',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createInvestmentCommitteeTemplate() {
    return {
      id: 'investment_committee_process',
      name: 'Investment Committee Process',
      description: 'IC presentation and decision workflow',
      category: 'governance',
      tags: ['investment committee', 'approval', 'governance'],
      estimatedDuration: '1-2 weeks',
      complexity: 'low',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createComplianceReviewTemplate() {
    return {
      id: 'compliance_review_process',
      name: 'Compliance Review Process',
      description: 'Regulatory and compliance review workflow',
      category: 'compliance',
      tags: ['compliance', 'regulatory', 'review'],
      estimatedDuration: '1-2 weeks',
      complexity: 'low',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createFundFormationTemplate() {
    return {
      id: 'fund_formation_process',
      name: 'Fund Formation Process',
      description: 'New fund formation and launch workflow',
      category: 'fund_management',
      tags: ['fund formation', 'legal', 'fundraising'],
      estimatedDuration: '6-12 months',
      complexity: 'high',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createLPOnboardingTemplate() {
    return {
      id: 'lp_onboarding_process',
      name: 'LP Onboarding Process',
      description: 'Limited partner onboarding workflow',
      category: 'fund_management',
      tags: ['lp onboarding', 'kyc', 'documentation'],
      estimatedDuration: '2-4 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createPortfolioReviewTemplate() {
    return {
      id: 'portfolio_review_process',
      name: 'Portfolio Review Process',
      description: 'Quarterly portfolio company review workflow',
      category: 'portfolio',
      tags: ['portfolio review', 'monitoring', 'reporting'],
      estimatedDuration: '2-3 weeks',
      complexity: 'medium',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  createExitPreparationTemplate() {
    return {
      id: 'exit_preparation_process',
      name: 'Exit Preparation Process',
      description: 'Portfolio company exit preparation workflow',
      category: 'exits',
      tags: ['exit prep', 'divestiture', 'ipo'],
      estimatedDuration: '6-12 months',
      complexity: 'high',
      workflow: {
        nodes: [],
        edges: []
      },
      parameters: []
    };
  }

  /**
   * Save custom template to database
   * @param {Object} template - Template to save
   * @returns {Promise} Save result
   */
  async saveTemplate(template) {
    const templateData = {
      id: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      tags: template.tags,
      workflow: template.workflow,
      parameters: template.parameters,
      is_custom: true,
      created_at: new Date().toISOString()
    };

    return await multiTenantDB.query('workflow_templates', {
      operation: 'upsert',
      data: templateData
    });
  }

  /**
   * Load custom templates from database
   * @returns {Promise} Custom templates
   */
  async loadCustomTemplates() {
    const { data, error } = await multiTenantDB.query('workflow_templates', {
      operation: 'select',
      filters: { is_custom: true }
    });

    if (error) {
      throw new Error(`Failed to load custom templates: ${error.message}`);
    }

    // Add custom templates to library
    data.forEach(template => {
      this.addTemplate(template);
    });

    return data;
  }

  /**
   * Search templates
   * @param {string} query - Search query
   * @param {Array} filters - Search filters
   * @returns {Array} Matching templates
   */
  searchTemplates(query, filters = {}) {
    let templates = this.getAllTemplates();

    // Apply category filter
    if (filters.category) {
      templates = templates.filter(t => t.category === filters.category);
    }

    // Apply complexity filter
    if (filters.complexity) {
      templates = templates.filter(t => t.complexity === filters.complexity);
    }

    // Apply tag filter
    if (filters.tags && filters.tags.length > 0) {
      templates = templates.filter(t => 
        filters.tags.some(tag => t.tags.includes(tag))
      );
    }

    // Apply text search
    if (query) {
      const searchTerm = query.toLowerCase();
      templates = templates.filter(t =>
        t.name.toLowerCase().includes(searchTerm) ||
        t.description.toLowerCase().includes(searchTerm) ||
        t.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    return templates;
  }

  /**
   * Get template categories
   * @returns {Array} Available categories
   */
  getCategories() {
    return Array.from(this.categories.keys());
  }

  /**
   * Get template statistics
   * @returns {Object} Template usage statistics
   */
  getTemplateStats() {
    const templates = this.getAllTemplates();
    const categories = this.getCategories();
    
    return {
      totalTemplates: templates.length,
      categoryCounts: categories.reduce((acc, cat) => {
        acc[cat] = this.getTemplatesByCategory(cat).length;
        return acc;
      }, {}),
      complexityDistribution: templates.reduce((acc, t) => {
        acc[t.complexity] = (acc[t.complexity] || 0) + 1;
        return acc;
      }, {})
    };
  }
}

// Create singleton instance
export const workflowTemplateLibrary = new WorkflowTemplateLibrary();
export default WorkflowTemplateLibrary;
