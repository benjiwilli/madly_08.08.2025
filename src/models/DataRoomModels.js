/**
 * Data Room Models
 * Data models for automated data room generation, document management, and access control
 */

// Data room types and configurations
export const DATA_ROOM_TYPES = {
  DUE_DILIGENCE: 'due_diligence',
  MANAGEMENT_PRESENTATION: 'management_presentation',
  VENDOR_DILIGENCE: 'vendor_diligence',
  EXIT_PREPARATION: 'exit_preparation',
  BOARD_MATERIALS: 'board_materials',
  COMPLIANCE_AUDIT: 'compliance_audit'
};

export const DATA_ROOM_TYPE_CONFIG = {
  [DATA_ROOM_TYPES.DUE_DILIGENCE]: {
    name: 'Due Diligence',
    description: 'Comprehensive due diligence data room for potential investors',
    color: '#3B82F6',
    typical_duration: 60,
    access_levels: ['full_access', 'limited_access', 'view_only'],
    required_sections: ['financials', 'legal', 'operational', 'commercial', 'technical']
  },
  [DATA_ROOM_TYPES.MANAGEMENT_PRESENTATION]: {
    name: 'Management Presentation',
    description: 'Management presentation materials and supporting documents',
    color: '#10B981',
    typical_duration: 30,
    access_levels: ['full_access', 'view_only'],
    required_sections: ['executive_summary', 'financials', 'market_analysis', 'strategy']
  },
  [DATA_ROOM_TYPES.VENDOR_DILIGENCE]: {
    name: 'Vendor Diligence',
    description: 'Vendor diligence package for sell-side processes',
    color: '#F59E0B',
    typical_duration: 45,
    access_levels: ['full_access', 'limited_access', 'view_only'],
    required_sections: ['financials', 'legal', 'operational', 'commercial']
  },
  [DATA_ROOM_TYPES.EXIT_PREPARATION]: {
    name: 'Exit Preparation',
    description: 'Exit readiness documentation and buyer materials',
    color: '#EF4444',
    typical_duration: 90,
    access_levels: ['full_access', 'limited_access', 'view_only'],
    required_sections: ['cim', 'financials', 'legal', 'operational', 'commercial', 'management']
  },
  [DATA_ROOM_TYPES.BOARD_MATERIALS]: {
    name: 'Board Materials',
    description: 'Board meeting materials and governance documents',
    color: '#8B5CF6',
    typical_duration: 14,
    access_levels: ['board_member', 'observer', 'management'],
    required_sections: ['board_deck', 'financials', 'governance', 'strategic_updates']
  },
  [DATA_ROOM_TYPES.COMPLIANCE_AUDIT]: {
    name: 'Compliance Audit',
    description: 'Compliance and regulatory audit documentation',
    color: '#6B7280',
    typical_duration: 30,
    access_levels: ['auditor', 'compliance_officer', 'management'],
    required_sections: ['compliance', 'policies', 'financials', 'governance']
  }
};

// Document categories and requirements
export const DOCUMENT_CATEGORIES = {
  FINANCIALS: 'financials',
  LEGAL: 'legal',
  OPERATIONAL: 'operational',
  COMMERCIAL: 'commercial',
  TECHNICAL: 'technical',
  GOVERNANCE: 'governance',
  COMPLIANCE: 'compliance',
  STRATEGIC: 'strategic',
  MANAGEMENT: 'management',
  MARKET: 'market'
};

export const DOCUMENT_CATEGORY_CONFIG = {
  [DOCUMENT_CATEGORIES.FINANCIALS]: {
    name: 'Financial Information',
    icon: 'DollarSign',
    priority: 1,
    required_documents: [
      'audited_financials_3_years',
      'management_accounts_ttm',
      'cash_flow_statements',
      'budget_forecasts',
      'working_capital_analysis'
    ],
    optional_documents: [
      'tax_returns',
      'management_reporting_pack',
      'kpi_dashboards',
      'pricing_analysis'
    ]
  },
  [DOCUMENT_CATEGORIES.LEGAL]: {
    name: 'Legal Documentation',
    icon: 'Scale',
    priority: 2,
    required_documents: [
      'corporate_structure',
      'material_contracts',
      'ip_portfolio',
      'employment_agreements',
      'regulatory_filings'
    ],
    optional_documents: [
      'litigation_summary',
      'insurance_policies',
      'real_estate_documents',
      'supplier_agreements'
    ]
  },
  [DOCUMENT_CATEGORIES.OPERATIONAL]: {
    name: 'Operations',
    icon: 'Settings',
    priority: 3,
    required_documents: [
      'organizational_chart',
      'operational_procedures',
      'quality_certifications',
      'supplier_analysis',
      'facility_information'
    ],
    optional_documents: [
      'process_flowcharts',
      'capacity_analysis',
      'inventory_management',
      'logistics_overview'
    ]
  },
  [DOCUMENT_CATEGORIES.COMMERCIAL]: {
    name: 'Commercial',
    icon: 'TrendingUp',
    priority: 4,
    required_documents: [
      'customer_analysis',
      'market_position',
      'competitive_analysis',
      'sales_pipeline',
      'marketing_strategy'
    ],
    optional_documents: [
      'customer_contracts',
      'pricing_strategy',
      'channel_analysis',
      'brand_analysis'
    ]
  },
  [DOCUMENT_CATEGORIES.TECHNICAL]: {
    name: 'Technology',
    icon: 'Cpu',
    priority: 5,
    required_documents: [
      'technology_stack',
      'product_roadmap',
      'r_and_d_pipeline',
      'technical_architecture',
      'cybersecurity_overview'
    ],
    optional_documents: [
      'patent_portfolio',
      'development_processes',
      'infrastructure_overview',
      'data_management'
    ]
  },
  [DOCUMENT_CATEGORIES.GOVERNANCE]: {
    name: 'Governance',
    icon: 'Shield',
    priority: 6,
    required_documents: [
      'board_materials',
      'governance_policies',
      'risk_management',
      'internal_controls',
      'audit_reports'
    ],
    optional_documents: [
      'board_minutes',
      'committee_charters',
      'ethics_policies',
      'whistleblower_procedures'
    ]
  }
};

/**
 * Data Room Class
 * Comprehensive data room management with automated generation and access control
 */
export class DataRoom {
  constructor(data = {}) {
    this.id = data.id || `dr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.name = data.name || '';
    this.description = data.description || '';
    this.type = data.type || DATA_ROOM_TYPES.DUE_DILIGENCE;
    this.status = data.status || 'draft';
    
    // Portfolio company association
    this.portfolio_company_id = data.portfolio_company_id;
    this.deal_id = data.deal_id;
    this.process_id = data.process_id;
    
    // Configuration
    this.template_id = data.template_id;
    this.access_expiry = data.access_expiry;
    this.download_enabled = data.download_enabled || false;
    this.watermark_enabled = data.watermark_enabled || true;
    this.print_enabled = data.print_enabled || false;
    
    // Structure and content
    this.sections = data.sections || [];
    this.documents = data.documents || [];
    this.custom_sections = data.custom_sections || [];
    this.completion_percentage = data.completion_percentage || 0;
    
    // Access control
    this.access_groups = data.access_groups || [];
    this.individual_access = data.individual_access || [];
    this.access_logs = data.access_logs || [];
    
    // Analytics
    this.view_analytics = data.view_analytics || {
      total_views: 0,
      unique_viewers: 0,
      most_viewed_documents: [],
      average_session_time: 0
    };
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
    this.published_at = data.published_at;
    this.last_accessed = data.last_accessed;
    
    // Initialize sections if not provided
    if (this.sections.length === 0) {
      this.initializeDefaultSections();
    }
    
    // Calculate completion if not provided
    if (!data.completion_percentage) {
      this.calculateCompletion();
    }
  }

  /**
   * Initialize default sections based on data room type
   */
  initializeDefaultSections() {
    const typeConfig = DATA_ROOM_TYPE_CONFIG[this.type];
    if (!typeConfig) return;

    this.sections = typeConfig.required_sections.map(sectionId => ({
      id: `section_${sectionId}`,
      name: DOCUMENT_CATEGORY_CONFIG[sectionId]?.name || sectionId,
      category: sectionId,
      required: true,
      documents: [],
      completion_status: 'pending',
      order: DOCUMENT_CATEGORY_CONFIG[sectionId]?.priority || 999
    }));

    this.sections.sort((a, b) => a.order - b.order);
    this.updated_at = new Date().toISOString();
  }

  /**
   * Calculate completion percentage
   */
  calculateCompletion() {
    if (this.sections.length === 0) {
      this.completion_percentage = 0;
      return;
    }

    let totalRequired = 0;
    let completed = 0;

    this.sections.forEach(section => {
      const categoryConfig = DOCUMENT_CATEGORY_CONFIG[section.category];
      if (categoryConfig) {
        const requiredCount = categoryConfig.required_documents.length;
        totalRequired += requiredCount;
        
        const sectionDocuments = this.documents.filter(doc => doc.section_id === section.id);
        const requiredDocs = categoryConfig.required_documents.filter(reqDoc => 
          sectionDocuments.some(doc => doc.document_type === reqDoc)
        );
        completed += requiredDocs.length;
      }
    });

    this.completion_percentage = totalRequired > 0 ? Math.round((completed / totalRequired) * 100) : 0;
    this.updated_at = new Date().toISOString();
  }

  /**
   * Add document to data room
   */
  addDocument(documentData) {
    const document = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: documentData.name,
      description: documentData.description || '',
      section_id: documentData.section_id,
      document_type: documentData.document_type,
      file_path: documentData.file_path,
      file_size: documentData.file_size || 0,
      file_type: documentData.file_type,
      version: documentData.version || '1.0',
      upload_date: new Date().toISOString(),
      uploaded_by: documentData.uploaded_by,
      status: documentData.status || 'active',
      access_level: documentData.access_level || 'full_access',
      download_count: 0,
      view_count: 0,
      last_viewed: null,
      tags: documentData.tags || [],
      metadata: documentData.metadata || {}
    };

    this.documents.push(document);
    this.calculateCompletion();
    this.updated_at = new Date().toISOString();
    
    return document;
  }

  /**
   * Add custom section
   */
  addCustomSection(sectionData) {
    const section = {
      id: `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: sectionData.name,
      description: sectionData.description || '',
      category: 'custom',
      required: sectionData.required || false,
      documents: [],
      completion_status: 'pending',
      order: sectionData.order || this.sections.length + 1
    };

    this.sections.push(section);
    this.custom_sections.push(section.id);
    this.updated_at = new Date().toISOString();
    
    return section;
  }

  /**
   * Grant access to user or group
   */
  grantAccess(accessData) {
    const access = {
      id: `access_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: accessData.user_id,
      user_email: accessData.user_email,
      user_name: accessData.user_name,
      access_level: accessData.access_level,
      granted_by: accessData.granted_by,
      granted_at: new Date().toISOString(),
      expires_at: accessData.expires_at,
      permissions: accessData.permissions || {
        view: true,
        download: this.download_enabled,
        print: this.print_enabled,
        comment: false
      },
      restrictions: accessData.restrictions || [],
      status: 'active'
    };

    this.individual_access.push(access);
    this.updated_at = new Date().toISOString();
    
    return access;
  }

  /**
   * Revoke access from user
   */
  revokeAccess(userId) {
    const accessIndex = this.individual_access.findIndex(access => access.user_id === userId);
    if (accessIndex !== -1) {
      this.individual_access[accessIndex].status = 'revoked';
      this.individual_access[accessIndex].revoked_at = new Date().toISOString();
      this.updated_at = new Date().toISOString();
      return true;
    }
    return false;
  }

  /**
   * Log access activity
   */
  logAccess(accessLog) {
    const log = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: accessLog.user_id,
      user_email: accessLog.user_email,
      action: accessLog.action, // view, download, print, etc.
      document_id: accessLog.document_id,
      section_id: accessLog.section_id,
      timestamp: new Date().toISOString(),
      ip_address: accessLog.ip_address,
      user_agent: accessLog.user_agent,
      session_duration: accessLog.session_duration,
      metadata: accessLog.metadata || {}
    };

    this.access_logs.push(log);
    this.updateAnalytics(log);
    this.last_accessed = new Date().toISOString();
    this.updated_at = new Date().toISOString();
    
    return log;
  }

  /**
   * Update view analytics
   */
  updateAnalytics(accessLog) {
    if (accessLog.action === 'view') {
      this.view_analytics.total_views++;
      
      // Update unique viewers
      const existingViewer = this.access_logs.find(log => 
        log.user_id === accessLog.user_id && log.action === 'view'
      );
      if (!existingViewer) {
        this.view_analytics.unique_viewers++;
      }
      
      // Update most viewed documents
      if (accessLog.document_id) {
        const docViews = this.view_analytics.most_viewed_documents.find(
          doc => doc.document_id === accessLog.document_id
        );
        if (docViews) {
          docViews.view_count++;
        } else {
          this.view_analytics.most_viewed_documents.push({
            document_id: accessLog.document_id,
            view_count: 1
          });
        }
        
        // Sort and keep top 10
        this.view_analytics.most_viewed_documents.sort((a, b) => b.view_count - a.view_count);
        this.view_analytics.most_viewed_documents = this.view_analytics.most_viewed_documents.slice(0, 10);
      }
    }
  }

  /**
   * Publish data room
   */
  publish() {
    this.status = 'published';
    this.published_at = new Date().toISOString();
    this.updated_at = new Date().toISOString();
  }

  /**
   * Archive data room
   */
  archive() {
    this.status = 'archived';
    this.updated_at = new Date().toISOString();
  }

  /**
   * Get access statistics
   */
  getAccessStatistics() {
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const recentLogs = this.access_logs.filter(log => new Date(log.timestamp) >= last7Days);
    const monthlyLogs = this.access_logs.filter(log => new Date(log.timestamp) >= last30Days);

    return {
      total_accesses: this.access_logs.length,
      recent_accesses: recentLogs.length,
      monthly_accesses: monthlyLogs.length,
      unique_users: [...new Set(this.access_logs.map(log => log.user_id))].length,
      active_users: this.individual_access.filter(access => access.status === 'active').length,
      most_active_users: this.getMostActiveUsers(),
      document_popularity: this.getDocumentPopularity(),
      access_timeline: this.getAccessTimeline()
    };
  }

  /**
   * Get most active users
   */
  getMostActiveUsers() {
    const userActivity = {};
    
    this.access_logs.forEach(log => {
      if (!userActivity[log.user_id]) {
        userActivity[log.user_id] = {
          user_id: log.user_id,
          user_email: log.user_email,
          total_actions: 0,
          last_access: log.timestamp
        };
      }
      userActivity[log.user_id].total_actions++;
      if (new Date(log.timestamp) > new Date(userActivity[log.user_id].last_access)) {
        userActivity[log.user_id].last_access = log.timestamp;
      }
    });

    return Object.values(userActivity)
      .sort((a, b) => b.total_actions - a.total_actions)
      .slice(0, 10);
  }

  /**
   * Get document popularity
   */
  getDocumentPopularity() {
    const docStats = {};
    
    this.access_logs.forEach(log => {
      if (log.document_id) {
        if (!docStats[log.document_id]) {
          const doc = this.documents.find(d => d.id === log.document_id);
          docStats[log.document_id] = {
            document_id: log.document_id,
            document_name: doc?.name || 'Unknown',
            views: 0,
            downloads: 0,
            last_accessed: log.timestamp
          };
        }
        
        if (log.action === 'view') docStats[log.document_id].views++;
        if (log.action === 'download') docStats[log.document_id].downloads++;
        
        if (new Date(log.timestamp) > new Date(docStats[log.document_id].last_accessed)) {
          docStats[log.document_id].last_accessed = log.timestamp;
        }
      }
    });

    return Object.values(docStats)
      .sort((a, b) => (b.views + b.downloads) - (a.views + a.downloads))
      .slice(0, 10);
  }

  /**
   * Get access timeline
   */
  getAccessTimeline() {
    const timeline = {};
    
    this.access_logs.forEach(log => {
      const date = log.timestamp.substr(0, 10); // YYYY-MM-DD
      if (!timeline[date]) {
        timeline[date] = { date, views: 0, downloads: 0, unique_users: new Set() };
      }
      
      if (log.action === 'view') timeline[date].views++;
      if (log.action === 'download') timeline[date].downloads++;
      timeline[date].unique_users.add(log.user_id);
    });

    return Object.values(timeline)
      .map(day => ({
        ...day,
        unique_users: day.unique_users.size
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Check if user has access
   */
  hasAccess(userId, accessLevel = 'view') {
    const userAccess = this.individual_access.find(
      access => access.user_id === userId && access.status === 'active'
    );
    
    if (!userAccess) return false;
    
    // Check if access has expired
    if (userAccess.expires_at && new Date() > new Date(userAccess.expires_at)) {
      return false;
    }
    
    // Check access level permissions
    const hasPermission = userAccess.permissions[accessLevel] || false;
    return hasPermission;
  }

  /**
   * Get section completion status
   */
  getSectionCompletion(sectionId) {
    const section = this.sections.find(s => s.id === sectionId);
    if (!section) return { completed: 0, total: 0, percentage: 0 };

    const categoryConfig = DOCUMENT_CATEGORY_CONFIG[section.category];
    if (!categoryConfig) return { completed: 0, total: 0, percentage: 0 };

    const total = categoryConfig.required_documents.length;
    const sectionDocuments = this.documents.filter(doc => doc.section_id === sectionId);
    const completed = categoryConfig.required_documents.filter(reqDoc => 
      sectionDocuments.some(doc => doc.document_type === reqDoc)
    ).length;

    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  /**
   * Generate data room URL
   */
  generateAccessUrl(userId, options = {}) {
    const baseUrl = options.baseUrl || 'https://dataroom.deallab.com';
    const token = `${this.id}_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      url: `${baseUrl}/room/${this.id}?token=${token}`,
      token,
      expires_at: options.expires_at || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };
  }
}

/**
 * Data Room Template Class
 * Predefined templates for different types of data rooms
 */
export class DataRoomTemplate {
  constructor(data = {}) {
    this.id = data.id || `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.name = data.name || '';
    this.description = data.description || '';
    this.type = data.type || DATA_ROOM_TYPES.DUE_DILIGENCE;
    this.category = data.category || 'standard';
    
    // Template configuration
    this.sections = data.sections || [];
    this.document_requirements = data.document_requirements || {};
    this.default_permissions = data.default_permissions || {};
    this.workflow_steps = data.workflow_steps || [];
    
    // Usage and analytics
    this.usage_count = data.usage_count || 0;
    this.rating = data.rating || 0;
    this.reviews = data.reviews || [];
    
    // Metadata
    this.created_by = data.created_by;
    this.is_public = data.is_public || false;
    this.tags = data.tags || [];
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  /**
   * Create data room from template
   */
  createDataRoom(dataRoomData) {
    const dataRoom = new DataRoom({
      ...dataRoomData,
      template_id: this.id,
      type: this.type,
      sections: [...this.sections],
      documents: []
    });

    this.usage_count++;
    this.updated_at = new Date().toISOString();

    return dataRoom;
  }

  /**
   * Add review
   */
  addReview(review) {
    const newReview = {
      id: `review_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: review.user_id,
      rating: review.rating,
      comment: review.comment || '',
      created_at: new Date().toISOString()
    };

    this.reviews.push(newReview);
    this.calculateAverageRating();
    this.updated_at = new Date().toISOString();

    return newReview;
  }

  /**
   * Calculate average rating
   */
  calculateAverageRating() {
    if (this.reviews.length === 0) {
      this.rating = 0;
      return;
    }

    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.rating = Math.round((totalRating / this.reviews.length) * 10) / 10;
  }
}
