/**
 * Data Room Automation Service
 * Business logic for automated data room generation, document management, and access control
 */

import { DataRoom, DataRoomTemplate, DATA_ROOM_TYPES } from '../models/DataRoomModels.js';
import { auditService } from './auditService.js';
import analyticsEngine from '../utils/analytics.js';
import { rbacService } from './rbacService.js';

class DataRoomService {
  constructor() {
    this.dataRooms = new Map();
    this.templates = new Map();
    this.accessTokens = new Map();
    this.uploadQueue = [];
    this.processingStatus = new Map();
    
    // Initialize with mock data for demo
    this.initializeMockData();
  }

  /**
   * Initialize mock data for demonstration
   */
  async initializeMockData() {
    try {
      // Mock data room templates
      const mockTemplates = [
        {
          id: 'template_dd_standard',
          name: 'Standard Due Diligence',
          description: 'Comprehensive due diligence data room with all standard sections',
          type: DATA_ROOM_TYPES.DUE_DILIGENCE,
          category: 'standard',
          sections: [
            { id: 'sec_exec', name: 'Executive Summary', category: 'strategic', required: true, order: 1 },
            { id: 'sec_fin', name: 'Financial Information', category: 'financials', required: true, order: 2 },
            { id: 'sec_legal', name: 'Legal Documentation', category: 'legal', required: true, order: 3 },
            { id: 'sec_ops', name: 'Operations', category: 'operational', required: true, order: 4 },
            { id: 'sec_comm', name: 'Commercial', category: 'commercial', required: true, order: 5 },
            { id: 'sec_tech', name: 'Technology', category: 'technical', required: false, order: 6 }
          ],
          usage_count: 15,
          rating: 4.6,
          is_public: true,
          tags: ['due_diligence', 'standard', 'comprehensive']
        },
        {
          id: 'template_mgmt_pres',
          name: 'Management Presentation',
          description: 'Focused management presentation materials for investor meetings',
          type: DATA_ROOM_TYPES.MANAGEMENT_PRESENTATION,
          category: 'presentation',
          sections: [
            { id: 'sec_exec', name: 'Executive Summary', category: 'strategic', required: true, order: 1 },
            { id: 'sec_market', name: 'Market Analysis', category: 'market', required: true, order: 2 },
            { id: 'sec_fin_sum', name: 'Financial Summary', category: 'financials', required: true, order: 3 },
            { id: 'sec_strategy', name: 'Strategy & Growth', category: 'strategic', required: true, order: 4 }
          ],
          usage_count: 8,
          rating: 4.3,
          is_public: true,
          tags: ['management', 'presentation', 'investor']
        },
        {
          id: 'template_exit_prep',
          name: 'Exit Preparation Package',
          description: 'Comprehensive exit preparation data room with buyer materials',
          type: DATA_ROOM_TYPES.EXIT_PREPARATION,
          category: 'exit',
          sections: [
            { id: 'sec_cim', name: 'Confidential Information Memorandum', category: 'strategic', required: true, order: 1 },
            { id: 'sec_fin_full', name: 'Full Financial Package', category: 'financials', required: true, order: 2 },
            { id: 'sec_legal_full', name: 'Complete Legal Documentation', category: 'legal', required: true, order: 3 },
            { id: 'sec_ops_full', name: 'Operations Deep Dive', category: 'operational', required: true, order: 4 },
            { id: 'sec_mgmt', name: 'Management Information', category: 'management', required: true, order: 5 },
            { id: 'sec_synergies', name: 'Synergy Analysis', category: 'strategic', required: false, order: 6 }
          ],
          usage_count: 5,
          rating: 4.8,
          is_public: true,
          tags: ['exit', 'comprehensive', 'buyer_materials']
        }
      ];

      // Create template instances
      for (const templateData of mockTemplates) {
        const template = new DataRoomTemplate(templateData);
        this.templates.set(template.id, template);
      }

      // Mock data rooms
      const mockDataRooms = [
        {
          id: 'dr_techflow_dd_2024',
          name: 'TechFlow Solutions - Due Diligence',
          description: 'Due diligence data room for potential Series B investors',
          type: DATA_ROOM_TYPES.DUE_DILIGENCE,
          status: 'published',
          portfolio_company_id: 'pc_techflow_2024',
          template_id: 'template_dd_standard',
          access_expiry: '2024-10-15T00:00:00.000Z',
          download_enabled: true,
          watermark_enabled: true,
          print_enabled: false,
          completion_percentage: 85,
          published_at: '2024-07-15T00:00:00.000Z'
        },
        {
          id: 'dr_healthtech_mgmt_2024',
          name: 'HealthTech Analytics - Management Presentation',
          description: 'Q3 board presentation and supporting materials',
          type: DATA_ROOM_TYPES.MANAGEMENT_PRESENTATION,
          status: 'published',
          portfolio_company_id: 'pc_healthtech_2024',
          template_id: 'template_mgmt_pres',
          access_expiry: '2024-09-30T00:00:00.000Z',
          download_enabled: false,
          watermark_enabled: true,
          print_enabled: true,
          completion_percentage: 100,
          published_at: '2024-08-01T00:00:00.000Z'
        },
        {
          id: 'dr_finserv_exit_2024',
          name: 'FinServ Innovations - Exit Preparation',
          description: 'Comprehensive exit preparation package for strategic buyers',
          type: DATA_ROOM_TYPES.EXIT_PREPARATION,
          status: 'draft',
          portfolio_company_id: 'pc_finserv_2023',
          template_id: 'template_exit_prep',
          access_expiry: '2025-01-31T00:00:00.000Z',
          download_enabled: true,
          watermark_enabled: true,
          print_enabled: false,
          completion_percentage: 65
        }
      ];

      // Create data room instances with mock documents
      for (const dataRoomData of mockDataRooms) {
        const dataRoom = new DataRoom(dataRoomData);
        
        // Add mock documents
        this.addMockDocuments(dataRoom);
        
        // Add mock access permissions
        this.addMockAccess(dataRoom);
        
        // Add mock access logs
        this.addMockAccessLogs(dataRoom);
        
        this.dataRooms.set(dataRoom.id, dataRoom);
      }

      console.log('Data Room Automation mock data initialized successfully');
    } catch (error) {
      console.error('Error initializing Data Room Automation mock data:', error);
    }
  }

  /**
   * Add mock documents to data room
   */
  addMockDocuments(dataRoom) {
    const mockDocuments = [
      // Financial documents
      {
        name: 'Audited Financial Statements (2021-2023)',
        description: 'Three years of audited financial statements',
        section_id: dataRoom.sections.find(s => s.category === 'financials')?.id,
        document_type: 'audited_financials_3_years',
        file_type: 'pdf',
        file_size: 2500000,
        version: '1.0',
        uploaded_by: 'CFO',
        access_level: 'full_access'
      },
      {
        name: 'Management Accounts TTM',
        description: 'Trailing twelve months management accounts',
        section_id: dataRoom.sections.find(s => s.category === 'financials')?.id,
        document_type: 'management_accounts_ttm',
        file_type: 'xlsx',
        file_size: 850000,
        version: '2.1',
        uploaded_by: 'Finance Team',
        access_level: 'full_access'
      },
      // Legal documents
      {
        name: 'Corporate Structure Chart',
        description: 'Current corporate structure and ownership',
        section_id: dataRoom.sections.find(s => s.category === 'legal')?.id,
        document_type: 'corporate_structure',
        file_type: 'pdf',
        file_size: 450000,
        version: '1.0',
        uploaded_by: 'Legal Counsel',
        access_level: 'full_access'
      },
      {
        name: 'Material Contracts Summary',
        description: 'Summary of all material customer and supplier contracts',
        section_id: dataRoom.sections.find(s => s.category === 'legal')?.id,
        document_type: 'material_contracts',
        file_type: 'pdf',
        file_size: 1200000,
        version: '1.3',
        uploaded_by: 'Legal Counsel',
        access_level: 'limited_access'
      },
      // Operational documents
      {
        name: 'Organizational Chart',
        description: 'Current organizational structure and reporting lines',
        section_id: dataRoom.sections.find(s => s.category === 'operational')?.id,
        document_type: 'organizational_chart',
        file_type: 'pdf',
        file_size: 350000,
        version: '1.0',
        uploaded_by: 'HR Director',
        access_level: 'full_access'
      }
    ];

    mockDocuments.forEach(docData => {
      if (docData.section_id) {
        dataRoom.addDocument(docData);
      }
    });
  }

  /**
   * Add mock access permissions
   */
  addMockAccess(dataRoom) {
    const mockAccess = [
      {
        user_id: 'user_investor_1',
        user_email: 'investor1@fundpartners.com',
        user_name: 'Sarah Johnson',
        access_level: 'full_access',
        granted_by: 'Deal Manager',
        expires_at: '2024-12-31T00:00:00.000Z',
        permissions: { view: true, download: true, print: false, comment: true }
      },
      {
        user_id: 'user_investor_2',
        user_email: 'analyst@growthequity.com',
        user_name: 'Michael Chen',
        access_level: 'limited_access',
        granted_by: 'Deal Manager',
        expires_at: '2024-11-15T00:00:00.000Z',
        permissions: { view: true, download: false, print: false, comment: false }
      },
      {
        user_id: 'user_advisor_1',
        user_email: 'advisor@strategicpartners.com',
        user_name: 'David Williams',
        access_level: 'view_only',
        granted_by: 'Deal Manager',
        expires_at: '2024-10-31T00:00:00.000Z',
        permissions: { view: true, download: false, print: false, comment: true }
      }
    ];

    mockAccess.forEach(accessData => {
      dataRoom.grantAccess(accessData);
    });
  }

  /**
   * Add mock access logs
   */
  addMockAccessLogs(dataRoom) {
    const users = dataRoom.individual_access;
    const documents = dataRoom.documents;

    // Generate random access logs over the past 30 days
    for (let i = 0; i < 50; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomDoc = documents[Math.floor(Math.random() * documents.length)];
      const randomDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const actions = ['view', 'download'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];

      dataRoom.logAccess({
        user_id: randomUser.user_id,
        user_email: randomUser.user_email,
        action: randomAction,
        document_id: randomDoc.id,
        section_id: randomDoc.section_id,
        timestamp: randomDate.toISOString(),
        ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
        session_duration: Math.floor(Math.random() * 1800) + 300 // 5-35 minutes
      });
    }
  }

  /**
   * Data Room Management
   */
  async createDataRoom(dataRoomData) {
    try {
      const canCreate = await rbacService.checkPermission('dataroom:create');
      if (!canCreate) {
        throw new Error('Insufficient permissions to create data room');
      }

      let dataRoom;
      if (dataRoomData.template_id) {
        const template = this.templates.get(dataRoomData.template_id);
        if (!template) {
          throw new Error(`Template not found: ${dataRoomData.template_id}`);
        }
        dataRoom = template.createDataRoom(dataRoomData);
      } else {
        dataRoom = new DataRoom(dataRoomData);
      }

      this.dataRooms.set(dataRoom.id, dataRoom);

      await auditService.logActivity({
        action: 'data_room_created',
        entity_type: 'data_room',
        entity_id: dataRoom.id,
        details: {
          name: dataRoom.name,
          type: dataRoom.type,
          template_id: dataRoom.template_id
        }
      });

      await analyticsEngine.trackEvent('data_room_created', {
        data_room_id: dataRoom.id,
        type: dataRoom.type,
        template_used: !!dataRoom.template_id
      });

      return dataRoom;
    } catch (error) {
      console.error('Error creating data room:', error);
      throw error;
    }
  }

  async getDataRoom(dataRoomId) {
    const dataRoom = this.dataRooms.get(dataRoomId);
    if (!dataRoom) {
      throw new Error(`Data room not found: ${dataRoomId}`);
    }
    return dataRoom;
  }

  async updateDataRoom(dataRoomId, updateData) {
    try {
      const canUpdate = await rbacService.checkPermission('dataroom:update');
      if (!canUpdate) {
        throw new Error('Insufficient permissions to update data room');
      }

      const dataRoom = await this.getDataRoom(dataRoomId);
      const originalData = { ...dataRoom };

      // Update fields
      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          dataRoom[key] = updateData[key];
        }
      });

      dataRoom.updated_at = new Date().toISOString();

      // Recalculate completion if documents or sections were updated
      if (updateData.documents || updateData.sections) {
        dataRoom.calculateCompletion();
      }

      await auditService.logActivity({
        action: 'data_room_updated',
        entity_type: 'data_room',
        entity_id: dataRoomId,
        details: {
          updated_fields: Object.keys(updateData),
          previous_completion: originalData.completion_percentage,
          new_completion: dataRoom.completion_percentage
        }
      });

      return dataRoom;
    } catch (error) {
      console.error('Error updating data room:', error);
      throw error;
    }
  }

  async getAllDataRooms(filters = {}) {
    let dataRooms = Array.from(this.dataRooms.values());

    // Apply filters
    if (filters.type) {
      dataRooms = dataRooms.filter(dr => dr.type === filters.type);
    }
    if (filters.status) {
      dataRooms = dataRooms.filter(dr => dr.status === filters.status);
    }
    if (filters.portfolio_company_id) {
      dataRooms = dataRooms.filter(dr => dr.portfolio_company_id === filters.portfolio_company_id);
    }
    if (filters.completion_min) {
      dataRooms = dataRooms.filter(dr => dr.completion_percentage >= filters.completion_min);
    }

    // Sort by creation date (newest first)
    dataRooms.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return dataRooms;
  }

  /**
   * Document Management
   */
  async uploadDocument(dataRoomId, documentData, fileBuffer) {
    try {
      const dataRoom = await this.getDataRoom(dataRoomId);
      
      // Mock file upload process
      const uploadResult = await this.mockFileUpload(fileBuffer, documentData.file_type);
      
      const document = dataRoom.addDocument({
        ...documentData,
        file_path: uploadResult.file_path,
        file_size: uploadResult.file_size
      });

      await auditService.logActivity({
        action: 'document_uploaded',
        entity_type: 'data_room_document',
        entity_id: document.id,
        details: {
          data_room_id: dataRoomId,
          document_name: document.name,
          file_type: document.file_type,
          file_size: document.file_size
        }
      });

      return document;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  async mockFileUpload(fileBuffer, fileType) {
    // Mock upload process with delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      file_path: `/uploads/dataroom/${Date.now()}_document.${fileType}`,
      file_size: fileBuffer?.length || Math.floor(Math.random() * 5000000) + 100000
    };
  }

  async deleteDocument(dataRoomId, documentId) {
    try {
      const dataRoom = await this.getDataRoom(dataRoomId);
      const documentIndex = dataRoom.documents.findIndex(doc => doc.id === documentId);
      
      if (documentIndex === -1) {
        throw new Error(`Document not found: ${documentId}`);
      }

      const document = dataRoom.documents[documentIndex];
      dataRoom.documents.splice(documentIndex, 1);
      dataRoom.calculateCompletion();
      dataRoom.updated_at = new Date().toISOString();

      await auditService.logActivity({
        action: 'document_deleted',
        entity_type: 'data_room_document',
        entity_id: documentId,
        details: {
          data_room_id: dataRoomId,
          document_name: document.name
        }
      });

      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  /**
   * Access Management
   */
  async grantAccess(dataRoomId, accessData) {
    try {
      const dataRoom = await this.getDataRoom(dataRoomId);
      const access = dataRoom.grantAccess(accessData);

      await auditService.logActivity({
        action: 'access_granted',
        entity_type: 'data_room_access',
        entity_id: access.id,
        details: {
          data_room_id: dataRoomId,
          user_email: access.user_email,
          access_level: access.access_level
        }
      });

      return access;
    } catch (error) {
      console.error('Error granting access:', error);
      throw error;
    }
  }

  async revokeAccess(dataRoomId, userId) {
    try {
      const dataRoom = await this.getDataRoom(dataRoomId);
      const success = dataRoom.revokeAccess(userId);

      if (success) {
        await auditService.logActivity({
          action: 'access_revoked',
          entity_type: 'data_room_access',
          entity_id: `${dataRoomId}_${userId}`,
          details: {
            data_room_id: dataRoomId,
            user_id: userId
          }
        });
      }

      return success;
    } catch (error) {
      console.error('Error revoking access:', error);
      throw error;
    }
  }

  async logAccess(dataRoomId, accessLogData) {
    try {
      const dataRoom = await this.getDataRoom(dataRoomId);
      const accessLog = dataRoom.logAccess(accessLogData);

      // Track analytics for popular documents and user behavior
      await analyticsEngine.trackEvent('data_room_access', {
        data_room_id: dataRoomId,
        user_id: accessLogData.user_id,
        action: accessLogData.action,
        document_id: accessLogData.document_id
      });

      return accessLog;
    } catch (error) {
      console.error('Error logging access:', error);
      throw error;
    }
  }

  /**
   * Template Management
   */
  async createTemplate(templateData) {
    try {
      const template = new DataRoomTemplate(templateData);
      this.templates.set(template.id, template);

      await auditService.logActivity({
        action: 'template_created',
        entity_type: 'data_room_template',
        entity_id: template.id,
        details: {
          name: template.name,
          type: template.type
        }
      });

      return template;
    } catch (error) {
      console.error('Error creating template:', error);
      throw error;
    }
  }

  async getAllTemplates(filters = {}) {
    let templates = Array.from(this.templates.values());

    if (filters.type) {
      templates = templates.filter(t => t.type === filters.type);
    }
    if (filters.category) {
      templates = templates.filter(t => t.category === filters.category);
    }
    if (filters.is_public !== undefined) {
      templates = templates.filter(t => t.is_public === filters.is_public);
    }

    // Sort by usage count and rating
    templates.sort((a, b) => {
      const aScore = a.usage_count * 0.7 + a.rating * 0.3;
      const bScore = b.usage_count * 0.7 + b.rating * 0.3;
      return bScore - aScore;
    });

    return templates;
  }

  /**
   * Analytics and Reporting
   */
  async getDataRoomAnalytics(dataRoomId) {
    try {
      const dataRoom = await this.getDataRoom(dataRoomId);
      const accessStats = dataRoom.getAccessStatistics();
      
      return {
        basic_stats: {
          total_documents: dataRoom.documents.length,
          completion_percentage: dataRoom.completion_percentage,
          total_sections: dataRoom.sections.length,
          active_users: dataRoom.individual_access.filter(a => a.status === 'active').length
        },
        access_analytics: accessStats,
        document_analytics: {
          most_viewed: dataRoom.view_analytics.most_viewed_documents,
          total_views: dataRoom.view_analytics.total_views,
          unique_viewers: dataRoom.view_analytics.unique_viewers
        },
        completion_by_section: dataRoom.sections.map(section => ({
          section_id: section.id,
          section_name: section.name,
          ...dataRoom.getSectionCompletion(section.id)
        }))
      };
    } catch (error) {
      console.error('Error getting data room analytics:', error);
      throw error;
    }
  }

  async getPortfolioDataRoomSummary() {
    const dataRooms = Array.from(this.dataRooms.values());
    
    const summary = {
      total_data_rooms: dataRooms.length,
      by_status: {
        draft: dataRooms.filter(dr => dr.status === 'draft').length,
        published: dataRooms.filter(dr => dr.status === 'published').length,
        archived: dataRooms.filter(dr => dr.status === 'archived').length
      },
      by_type: {},
      average_completion: 0,
      total_documents: 0,
      total_users: 0,
      recent_activity: await this.getRecentActivity()
    };

    // Calculate by type
    Object.values(DATA_ROOM_TYPES).forEach(type => {
      summary.by_type[type] = dataRooms.filter(dr => dr.type === type).length;
    });

    // Calculate averages
    if (dataRooms.length > 0) {
      summary.average_completion = Math.round(
        dataRooms.reduce((sum, dr) => sum + dr.completion_percentage, 0) / dataRooms.length
      );
      summary.total_documents = dataRooms.reduce((sum, dr) => sum + dr.documents.length, 0);
      summary.total_users = [...new Set(
        dataRooms.flatMap(dr => dr.individual_access.map(a => a.user_id))
      )].length;
    }

    return summary;
  }

  async getRecentActivity(limit = 10) {
    const activities = [];
    
    this.dataRooms.forEach(dataRoom => {
      dataRoom.access_logs.forEach(log => {
        activities.push({
          id: log.id,
          type: 'access',
          action: log.action,
          data_room_id: dataRoom.id,
          data_room_name: dataRoom.name,
          user_email: log.user_email,
          document_name: dataRoom.documents.find(d => d.id === log.document_id)?.name,
          timestamp: log.timestamp
        });
      });
    });

    return activities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  /**
   * Automation Features
   */
  async generateDataRoomFromDeal(dealId) {
    try {
      // Mock deal data retrieval
      const dealData = await this.mockGetDealData(dealId);
      
      // Determine appropriate template based on deal stage
      const templateId = this.selectTemplateForDeal(dealData);
      const template = this.templates.get(templateId);
      
      if (!template) {
        throw new Error(`No suitable template found for deal: ${dealId}`);
      }

      // Create data room from template
      const dataRoom = template.createDataRoom({
        name: `${dealData.company_name} - ${template.name}`,
        description: `Auto-generated data room for ${dealData.company_name}`,
        deal_id: dealId,
        portfolio_company_id: dealData.portfolio_company_id
      });

      this.dataRooms.set(dataRoom.id, dataRoom);

      // Auto-populate with available documents
      await this.autoPopulateDocuments(dataRoom, dealData);

      await auditService.logActivity({
        action: 'data_room_auto_generated',
        entity_type: 'data_room',
        entity_id: dataRoom.id,
        details: {
          deal_id: dealId,
          template_id: templateId,
          auto_populated_documents: dataRoom.documents.length
        }
      });

      return dataRoom;
    } catch (error) {
      console.error('Error generating data room from deal:', error);
      throw error;
    }
  }

  async mockGetDealData(dealId) {
    // Mock deal data
    return {
      id: dealId,
      company_name: 'Example Corp',
      stage: 'due_diligence',
      type: 'growth_equity',
      portfolio_company_id: 'pc_example_2024'
    };
  }

  selectTemplateForDeal(dealData) {
    // Simple logic to select template based on deal stage
    switch (dealData.stage) {
      case 'due_diligence':
        return 'template_dd_standard';
      case 'management_presentation':
        return 'template_mgmt_pres';
      case 'exit_preparation':
        return 'template_exit_prep';
      default:
        return 'template_dd_standard';
    }
  }

  async autoPopulateDocuments(dataRoom, dealData) {
    // Mock document auto-population
    const mockDocs = [
      {
        name: 'Company Overview',
        description: 'Auto-generated company overview document',
        section_id: dataRoom.sections[0]?.id,
        document_type: 'company_overview',
        file_type: 'pdf',
        uploaded_by: 'system'
      }
    ];

    mockDocs.forEach(docData => {
      if (docData.section_id) {
        dataRoom.addDocument(docData);
      }
    });
  }

  /**
   * Search and filtering
   */
  async searchDataRooms(query, filters = {}) {
    const searchTerms = query.toLowerCase().split(' ');
    let dataRooms = Array.from(this.dataRooms.values());

    // Apply text search
    dataRooms = dataRooms.filter(dataRoom => {
      const searchText = `${dataRoom.name} ${dataRoom.description} ${dataRoom.type}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });

    // Apply filters
    if (filters.type) {
      dataRooms = dataRooms.filter(dr => dr.type === filters.type);
    }
    if (filters.status) {
      dataRooms = dataRooms.filter(dr => dr.status === filters.status);
    }

    return dataRooms;
  }

  /**
   * Bulk operations
   */
  async bulkPublishDataRooms(dataRoomIds) {
    const results = [];
    
    for (const dataRoomId of dataRoomIds) {
      try {
        const dataRoom = await this.getDataRoom(dataRoomId);
        dataRoom.publish();
        results.push({ data_room_id: dataRoomId, success: true });
      } catch (error) {
        results.push({ data_room_id: dataRoomId, success: false, error: error.message });
      }
    }

    await auditService.logActivity({
      action: 'bulk_data_room_publish',
      entity_type: 'data_room',
      details: {
        processed_count: dataRoomIds.length,
        success_count: results.filter(r => r.success).length,
        error_count: results.filter(r => !r.success).length
      }
    });

    return results;
  }
}

export const dataRoomService = new DataRoomService();
export default dataRoomService;
