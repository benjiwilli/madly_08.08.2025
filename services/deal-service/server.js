import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { connectionManager } from '../../src/infrastructure/database/ConnectionManager.js';
import { cacheManager } from '../../src/infrastructure/cache/CacheManager.js';

class DealService {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3002;
    this.serviceName = 'deal-service';
    this.version = '1.0.0';
    
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(compression());
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Service context middleware
    this.app.use((req, res, next) => {
      req.service = this.serviceName;
      req.serviceVersion = this.version;
      
      // Extract user context from gateway headers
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

    // Request logging
    this.app.use((req, res, next) => {
      const start = Date.now();
      res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
      });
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

    // Deal CRUD operations
    this.app.get('/deals', this.getDeals.bind(this));
    this.app.get('/deals/:id', this.getDeal.bind(this));
    this.app.post('/deals', this.createDeal.bind(this));
    this.app.put('/deals/:id', this.updateDeal.bind(this));
    this.app.delete('/deals/:id', this.deleteDeal.bind(this));

    // Deal-specific operations
    this.app.get('/deals/:id/valuations', this.getDealValuations.bind(this));
    this.app.post('/deals/:id/valuations', this.createDealValuation.bind(this));
    this.app.get('/deals/:id/documents', this.getDealDocuments.bind(this));
    this.app.post('/deals/:id/documents', this.uploadDealDocument.bind(this));

    // Deal analytics
    this.app.get('/deals/:id/analytics', this.getDealAnalytics.bind(this));
    this.app.get('/portfolio/analytics', this.getPortfolioAnalytics.bind(this));

    // Deal workflow integration
    this.app.post('/deals/:id/workflow/start', this.startDealWorkflow.bind(this));
    this.app.get('/deals/:id/workflow/status', this.getDealWorkflowStatus.bind(this));
  }

  async getDeals(req, res) {
    try {
      const { page = 1, limit = 20, status, deal_type, search } = req.query;
      const offset = (page - 1) * limit;
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        return res.status(400).json({ error: 'Tenant ID required' });
      }

      // Build query with filters
      let query = `
        SELECT d.*, 
               COUNT(*) OVER() as total_count,
               COALESCE(fm.latest_valuation, 0) as current_valuation
        FROM deals d
        LEFT JOIN (
          SELECT deal_id, MAX(enterprise_value) as latest_valuation
          FROM financial_models 
          GROUP BY deal_id
        ) fm ON d.id = fm.deal_id
        WHERE d.tenant_id = $1
      `;
      
      const queryParams = [tenantId];
      let paramCount = 1;

      if (status) {
        query += ` AND d.status = $${++paramCount}`;
        queryParams.push(status);
      }

      if (deal_type) {
        query += ` AND d.deal_type = $${++paramCount}`;
        queryParams.push(deal_type);
      }

      if (search) {
        query += ` AND (d.company_name ILIKE $${++paramCount} OR d.description ILIKE $${++paramCount})`;
        queryParams.push(`%${search}%`, `%${search}%`);
      }

      query += ` ORDER BY d.updated_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
      queryParams.push(limit, offset);

      const result = await connectionManager.executeQuery(tenantId, query, queryParams, { type: 'read' });

      const totalCount = result.rows.length > 0 ? parseInt(result.rows[0].total_count) : 0;
      const totalPages = Math.ceil(totalCount / limit);

      res.json({
        deals: result.rows.map(row => ({
          id: row.id,
          companyName: row.company_name,
          description: row.description,
          dealType: row.deal_type,
          status: row.status,
          currentValuation: row.current_valuation,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          totalCount,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      });

    } catch (error) {
      console.error('Get deals error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to retrieve deals'
      });
    }
  }

  async getDeal(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      // Check cache first
      const cacheKey = `deal:${id}`;
      let deal = await cacheManager.get(tenantId, cacheKey, 'deal_analysis');

      if (!deal) {
        const query = `
          SELECT d.*,
                 fm.enterprise_value,
                 fm.revenue_multiple,
                 fm.ebitda_multiple,
                 fm.irr,
                 fm.moic
          FROM deals d
          LEFT JOIN financial_models fm ON d.id = fm.deal_id AND fm.version = (
            SELECT MAX(version) FROM financial_models WHERE deal_id = d.id
          )
          WHERE d.id = $1 AND d.tenant_id = $2
        `;

        const result = await connectionManager.executeQuery(
          tenantId, 
          query, 
          [id, tenantId], 
          { type: 'read' }
        );

        if (result.rows.length === 0) {
          return res.status(404).json({ error: 'Deal not found' });
        }

        const row = result.rows[0];
        deal = {
          id: row.id,
          companyName: row.company_name,
          description: row.description,
          dealType: row.deal_type,
          status: row.status,
          industry: row.industry,
          location: row.location,
          investmentAmount: row.investment_amount,
          ownershipPercentage: row.ownership_percentage,
          valuation: {
            enterpriseValue: row.enterprise_value,
            revenueMultiple: row.revenue_multiple,
            ebitdaMultiple: row.ebitda_multiple,
            irr: row.irr,
            moic: row.moic
          },
          createdAt: row.created_at,
          updatedAt: row.updated_at
        };

        // Cache for 30 minutes
        await cacheManager.set(tenantId, cacheKey, deal, 'deal_analysis');
      }

      res.json(deal);

    } catch (error) {
      console.error('Get deal error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to retrieve deal'
      });
    }
  }

  async createDeal(req, res) {
    try {
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      
      const {
        companyName,
        description,
        dealType,
        industry,
        location,
        investmentAmount,
        ownershipPercentage
      } = req.body;

      // Validation
      if (!companyName || !dealType) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Company name and deal type are required'
        });
      }

      const query = `
        INSERT INTO deals (
          tenant_id, created_by_user_id, company_name, description, 
          deal_type, industry, location, investment_amount, 
          ownership_percentage, status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active', NOW(), NOW())
        RETURNING *
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [
          tenantId, userId, companyName, description,
          dealType, industry, location, investmentAmount,
          ownershipPercentage
        ],
        { type: 'write' }
      );

      const newDeal = result.rows[0];

      // Invalidate deals list cache
      await cacheManager.invalidatePattern(tenantId, 'deals:list');

      res.status(201).json({
        id: newDeal.id,
        companyName: newDeal.company_name,
        description: newDeal.description,
        dealType: newDeal.deal_type,
        status: newDeal.status,
        createdAt: newDeal.created_at,
        updatedAt: newDeal.updated_at
      });

    } catch (error) {
      console.error('Create deal error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to create deal'
      });
    }
  }

  async updateDeal(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;
      const updates = req.body;

      // Build dynamic update query
      const allowedFields = [
        'company_name', 'description', 'deal_type', 'industry', 
        'location', 'investment_amount', 'ownership_percentage', 'status'
      ];

      const setClause = [];
      const queryParams = [id, tenantId];
      let paramCount = 2;

      Object.keys(updates).forEach(field => {
        if (allowedFields.includes(field)) {
          setClause.push(`${field} = $${++paramCount}`);
          queryParams.push(updates[field]);
        }
      });

      if (setClause.length === 0) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'No valid fields to update'
        });
      }

      const query = `
        UPDATE deals 
        SET ${setClause.join(', ')}, updated_at = NOW()
        WHERE id = $1 AND tenant_id = $2
        RETURNING *
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        queryParams,
        { type: 'write' }
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Deal not found' });
      }

      // Invalidate caches
      await cacheManager.delete(tenantId, `deal:${id}`);
      await cacheManager.invalidatePattern(tenantId, 'deals:list');

      const updatedDeal = result.rows[0];
      res.json({
        id: updatedDeal.id,
        companyName: updatedDeal.company_name,
        description: updatedDeal.description,
        dealType: updatedDeal.deal_type,
        status: updatedDeal.status,
        createdAt: updatedDeal.created_at,
        updatedAt: updatedDeal.updated_at
      });

    } catch (error) {
      console.error('Update deal error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to update deal'
      });
    }
  }

  async deleteDeal(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      const query = `
        UPDATE deals 
        SET status = 'deleted', updated_at = NOW()
        WHERE id = $1 AND tenant_id = $2
        RETURNING id
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [id, tenantId],
        { type: 'write' }
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Deal not found' });
      }

      // Invalidate caches
      await cacheManager.delete(tenantId, `deal:${id}`);
      await cacheManager.invalidatePattern(tenantId, 'deals:list');

      res.status(204).send();

    } catch (error) {
      console.error('Delete deal error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to delete deal'
      });
    }
  }

  async getDealValuations(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      const query = `
        SELECT * FROM financial_models 
        WHERE deal_id = $1 AND tenant_id = $2
        ORDER BY version DESC
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        query,
        [id, tenantId],
        { type: 'read' }
      );

      res.json(result.rows);

    } catch (error) {
      console.error('Get deal valuations error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to retrieve deal valuations'
      });
    }
  }

  async createDealValuation(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      const valuationData = req.body;

      // Get next version number
      const versionQuery = `
        SELECT COALESCE(MAX(version), 0) + 1 as next_version
        FROM financial_models
        WHERE deal_id = $1 AND tenant_id = $2
      `;

      const versionResult = await connectionManager.executeQuery(
        tenantId,
        versionQuery,
        [id, tenantId],
        { type: 'read' }
      );

      const nextVersion = versionResult.rows[0].next_version;

      const insertQuery = `
        INSERT INTO financial_models (
          deal_id, tenant_id, created_by_user_id, version,
          enterprise_value, revenue_multiple, ebitda_multiple,
          irr, moic, assumptions, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
        RETURNING *
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        insertQuery,
        [
          id, tenantId, userId, nextVersion,
          valuationData.enterpriseValue,
          valuationData.revenueMultiple,
          valuationData.ebitdaMultiple,
          valuationData.irr,
          valuationData.moic,
          JSON.stringify(valuationData.assumptions || {})
        ],
        { type: 'write' }
      );

      // Invalidate deal cache
      await cacheManager.delete(tenantId, `deal:${id}`);

      res.status(201).json(result.rows[0]);

    } catch (error) {
      console.error('Create deal valuation error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to create deal valuation'
      });
    }
  }

  async getDealAnalytics(req, res) {
    try {
      const { id } = req.params;
      const tenantId = req.user?.tenantId;

      // Implementation would include comprehensive deal analytics
      // This is a placeholder for the full analytics implementation
      
      res.json({
        dealId: id,
        analytics: {
          performanceMetrics: {},
          riskAnalysis: {},
          marketComparables: {},
          projectedReturns: {}
        }
      });

    } catch (error) {
      console.error('Get deal analytics error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to retrieve deal analytics'
      });
    }
  }

  async getPortfolioAnalytics(req, res) {
    try {
      const tenantId = req.user?.tenantId;

      // Portfolio-level analytics implementation
      res.json({
        portfolio: {
          totalDeals: 0,
          totalInvestment: 0,
          averageIRR: 0,
          topPerformers: [],
          riskDistribution: {}
        }
      });

    } catch (error) {
      console.error('Get portfolio analytics error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to retrieve portfolio analytics'
      });
    }
  }

  async startDealWorkflow(req, res) {
    try {
      // Integration with workflow service
      res.json({ message: 'Workflow integration placeholder' });

    } catch (error) {
      console.error('Start deal workflow error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to start deal workflow'
      });
    }
  }

  async getDealWorkflowStatus(req, res) {
    try {
      // Integration with workflow service
      res.json({ status: 'not_started' });

    } catch (error) {
      console.error('Get deal workflow status error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to retrieve workflow status'
      });
    }
  }

  async getDealDocuments(req, res) {
    try {
      // Document management integration
      res.json({ documents: [] });
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve documents' });
    }
  }

  async uploadDealDocument(req, res) {
    try {
      // Document upload integration
      res.json({ message: 'Document upload placeholder' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to upload document' });
    }
  }

  setupErrorHandling() {
    this.app.use((error, req, res, next) => {
      console.error('Deal service error:', error);
      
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
        console.log(`🏢 Deal Service running on port ${this.port}`);
      });

      // Graceful shutdown
      process.on('SIGTERM', () => this.shutdown());
      process.on('SIGINT', () => this.shutdown());

    } catch (error) {
      console.error('Failed to start deal service:', error);
      process.exit(1);
    }
  }

  async shutdown() {
    console.log('🔄 Shutting down Deal Service...');
    
    if (this.server) {
      await new Promise(resolve => this.server.close(resolve));
    }
    
    console.log('✅ Deal Service shutdown complete');
    process.exit(0);
  }
}

const dealService = new DealService();

if (import.meta.url === `file://${process.argv[1]}`) {
  dealService.start().catch(console.error);
}

export default dealService;