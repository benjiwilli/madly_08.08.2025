/**
 * Automated Report Generation System
 * Handles scheduled reports, dynamic data refresh, and multi-format export
 */

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import ExcelJS from 'exceljs';
import { 
  calculateAdvancedStats, 
  generateAdvancedForecast, 
  calculateBusinessIntelligence 
} from './advancedAnalyticsEngine.js';

class AutomatedReportGenerator {
  constructor() {
    this.reportQueue = [];
    this.reportHistory = [];
    this.schedules = new Map();
    this.templates = new Map();
    this.isProcessing = false;
    this.dataConnections = new Map();
    
    // Initialize default templates
    this.initializeTemplates();
    
    // Start the report processing queue
    this.startQueueProcessor();
  }

  // Template Management
  initializeTemplates() {
    const defaultTemplates = [
      {
        id: 'executive-summary',
        name: 'Executive Summary',
        description: 'High-level portfolio overview for executives',
        sections: [
          { type: 'header', title: 'Portfolio Executive Summary' },
          { type: 'kpi-grid', metrics: ['total_value', 'irr', 'deals_count', 'avg_multiple'] },
          { type: 'chart', chartType: 'line', dataSource: 'portfolio', title: 'Performance Trend' },
          { type: 'insights', maxInsights: 3 },
          { type: 'recommendations', maxRecs: 5 }
        ],
        schedule: { frequency: 'weekly', day: 'monday', time: '09:00' },
        recipients: ['executives', 'portfolio-managers'],
        formats: ['pdf', 'powerpoint']
      },
      {
        id: 'deal-pipeline',
        name: 'Deal Pipeline Report',
        description: 'Comprehensive deal flow and pipeline analysis',
        sections: [
          { type: 'header', title: 'Deal Pipeline Analysis' },
          { type: 'summary-stats', focus: 'deals' },
          { type: 'chart', chartType: 'waterfall', dataSource: 'deals', title: 'Pipeline Flow' },
          { type: 'table', dataSource: 'active_deals', maxRows: 10 },
          { type: 'forecast', periods: 12, method: 'seasonal' },
          { type: 'risk-analysis' }
        ],
        schedule: { frequency: 'daily', time: '08:00' },
        recipients: ['deal-team', 'analysts'],
        formats: ['pdf', 'excel']
      },
      {
        id: 'monthly-performance',
        name: 'Monthly Performance Review',
        description: 'Detailed monthly performance analysis',
        sections: [
          { type: 'header', title: 'Monthly Performance Review' },
          { type: 'executive-summary' },
          { type: 'financial-overview' },
          { type: 'portfolio-analytics' },
          { type: 'benchmark-comparison' },
          { type: 'risk-metrics' },
          { type: 'operational-metrics' },
          { type: 'outlook' }
        ],
        schedule: { frequency: 'monthly', day: 1, time: '06:00' },
        recipients: ['all-stakeholders'],
        formats: ['pdf', 'powerpoint', 'excel']
      },
      {
        id: 'investment-committee',
        name: 'Investment Committee Pack',
        description: 'Comprehensive package for investment decisions',
        sections: [
          { type: 'header', title: 'Investment Committee Materials' },
          { type: 'deal-overview' },
          { type: 'financial-analysis' },
          { type: 'risk-assessment' },
          { type: 'market-analysis' },
          { type: 'recommendation' },
          { type: 'appendix' }
        ],
        schedule: { frequency: 'on-demand' },
        recipients: ['investment-committee'],
        formats: ['pdf', 'powerpoint']
      }
    ];

    defaultTemplates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  // Report Scheduling
  scheduleReport(templateId, schedule, options = {}) {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const scheduleId = `schedule-${Date.now()}`;
    const reportSchedule = {
      id: scheduleId,
      templateId,
      schedule,
      options,
      isActive: true,
      nextRun: this.calculateNextRun(schedule),
      createdAt: new Date().toISOString()
    };

    this.schedules.set(scheduleId, reportSchedule);
    
    // Store in localStorage for persistence
    this.saveSchedulesToStorage();
    
    return scheduleId;
  }

  calculateNextRun(schedule) {
    const now = new Date();
    const next = new Date();

    switch (schedule.frequency) {
      case 'daily':
        next.setDate(now.getDate() + 1);
        next.setHours(parseInt(schedule.time.split(':')[0]), parseInt(schedule.time.split(':')[1]), 0, 0);
        break;
      
      case 'weekly':
        const targetDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(schedule.day.toLowerCase());
        const currentDay = now.getDay();
        let daysUntilTarget = targetDay - currentDay;
        if (daysUntilTarget <= 0) daysUntilTarget += 7;
        
        next.setDate(now.getDate() + daysUntilTarget);
        next.setHours(parseInt(schedule.time.split(':')[0]), parseInt(schedule.time.split(':')[1]), 0, 0);
        break;
      
      case 'monthly':
        next.setMonth(now.getMonth() + 1);
        next.setDate(schedule.day || 1);
        next.setHours(parseInt(schedule.time.split(':')[0]), parseInt(schedule.time.split(':')[1]), 0, 0);
        break;
      
      case 'quarterly':
        next.setMonth(now.getMonth() + 3);
        next.setDate(schedule.day || 1);
        next.setHours(parseInt(schedule.time.split(':')[0]), parseInt(schedule.time.split(':')[1]), 0, 0);
        break;
      
      default:
        return null; // On-demand reports
    }

    return next.toISOString();
  }

  // Report Generation
  async generateReport(templateId, options = {}) {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const reportId = `report-${Date.now()}`;
    const report = {
      id: reportId,
      templateId,
      template: { ...template },
      options,
      status: 'generating',
      startTime: new Date().toISOString(),
      progress: 0
    };

    this.reportQueue.push(report);
    
    try {
      // Generate report content
      const content = await this.buildReportContent(template, options);
      
      // Generate outputs in requested formats
      const outputs = await this.generateFormats(content, template.formats, options);
      
      report.status = 'completed';
      report.endTime = new Date().toISOString();
      report.content = content;
      report.outputs = outputs;
      report.progress = 100;
      
      this.reportHistory.push(report);
      this.saveHistoryToStorage();
      
      // Send notifications if configured
      await this.sendNotifications(report);
      
      return report;
      
    } catch (error) {
      report.status = 'failed';
      report.error = error.message;
      report.endTime = new Date().toISOString();
      
      console.error('Report generation failed:', error);
      throw error;
    }
  }

  async buildReportContent(template, options) {
    const content = {
      metadata: {
        title: template.name,
        generatedAt: new Date().toISOString(),
        generatedBy: 'Automated Report System',
        version: '1.0'
      },
      sections: []
    };

    // Load required data
    const data = await this.loadReportData(template, options);
    
    // Process each section
    for (const section of template.sections) {
      const sectionContent = await this.buildSection(section, data, options);
      content.sections.push(sectionContent);
    }

    return content;
  }

  async loadReportData(template, options) {
    const data = {
      deals: [],
      portfolio: [],
      performance: [],
      market: [],
      benchmarks: {}
    };

    // Load deals data
    try {
      const dealsResponse = await fetch('/api/deals');
      data.deals = await dealsResponse.json();
    } catch (error) {
      console.warn('Failed to load deals data:', error);
      data.deals = this.generateSampleDeals();
    }

    // Load portfolio data
    try {
      const portfolioResponse = await fetch('/api/portfolio');
      data.portfolio = await portfolioResponse.json();
    } catch (error) {
      console.warn('Failed to load portfolio data:', error);
      data.portfolio = this.generateSamplePortfolio();
    }

    // Calculate analytics
    data.analytics = calculateBusinessIntelligence(data.deals, data.portfolio);
    data.stats = calculateAdvancedStats(data.portfolio, 'value');
    data.forecast = generateAdvancedForecast(data.portfolio, 12, 'seasonal');

    return data;
  }

  async buildSection(section, data, options) {
    const sectionContent = {
      type: section.type,
      title: section.title,
      content: null,
      data: null
    };

    switch (section.type) {
      case 'header':
        sectionContent.content = this.buildHeader(section, data);
        break;
        
      case 'kpi-grid':
        sectionContent.content = this.buildKPIGrid(section, data);
        break;
        
      case 'chart':
        sectionContent.content = this.buildChart(section, data);
        break;
        
      case 'table':
        sectionContent.content = this.buildTable(section, data);
        break;
        
      case 'insights':
        sectionContent.content = this.buildInsights(section, data);
        break;
        
      case 'recommendations':
        sectionContent.content = this.buildRecommendations(section, data);
        break;
        
      case 'forecast':
        sectionContent.content = this.buildForecast(section, data);
        break;
        
      case 'risk-analysis':
        sectionContent.content = this.buildRiskAnalysis(section, data);
        break;
        
      case 'executive-summary':
        sectionContent.content = this.buildExecutiveSummary(section, data);
        break;
        
      default:
        sectionContent.content = { type: 'text', value: `Section type '${section.type}' not implemented` };
    }

    return sectionContent;
  }

  buildHeader(section, data) {
    return {
      title: section.title,
      subtitle: `Generated on ${new Date().toLocaleDateString()}`,
      metadata: {
        reportPeriod: this.getReportPeriod(),
        dataAsOf: new Date().toISOString(),
        portfolioValue: data.analytics?.financial?.totalValue || 0
      }
    };
  }

  buildKPIGrid(section, data) {
    const metrics = [];
    
    section.metrics.forEach(metricId => {
      let metric;
      
      switch (metricId) {
        case 'total_value':
          metric = {
            label: 'Total Portfolio Value',
            value: `$${((data.analytics?.financial?.totalValue || 0) / 1000000).toFixed(1)}M`,
            change: '+12.3%',
            trend: 'up'
          };
          break;
          
        case 'irr':
          metric = {
            label: 'Portfolio IRR',
            value: `${((data.analytics?.financial?.avgIRR || 0.24) * 100).toFixed(1)}%`,
            change: '+2.1%',
            trend: 'up'
          };
          break;
          
        case 'deals_count':
          metric = {
            label: 'Active Deals',
            value: (data.deals?.length || 0).toString(),
            change: '+3',
            trend: 'up'
          };
          break;
          
        case 'avg_multiple':
          metric = {
            label: 'Avg EBITDA Multiple',
            value: `${(data.analytics?.financial?.avgEbitdaMultiple || 8.2).toFixed(1)}x`,
            change: '-0.3x',
            trend: 'down'
          };
          break;
          
        default:
          metric = {
            label: 'Unknown Metric',
            value: 'N/A',
            change: '0%',
            trend: 'neutral'
          };
      }
      
      metrics.push(metric);
    });

    return { metrics };
  }

  buildChart(section, data) {
    let chartData = [];
    
    switch (section.chartType) {
      case 'line':
        chartData = data.portfolio.slice(-12).map((item, index) => ({
          period: `Month ${index + 1}`,
          value: item.value || 0
        }));
        break;
        
      case 'waterfall':
        chartData = [
          { name: 'Starting Value', value: 100, isTotal: true },
          { name: 'New Investments', value: 25 },
          { name: 'Organic Growth', value: 15 },
          { name: 'Market Impact', value: -5 },
          { name: 'Exits', value: -10 },
          { name: 'Ending Value', value: 125, isTotal: true }
        ];
        break;
        
      case 'bar':
        chartData = data.deals.reduce((acc, deal) => {
          const stage = deal.status || 'unknown';
          acc[stage] = (acc[stage] || 0) + 1;
          return acc;
        }, {});
        chartData = Object.entries(chartData).map(([stage, count]) => ({ stage, count }));
        break;
        
      default:
        chartData = [];
    }

    return {
      type: section.chartType,
      title: section.title,
      data: chartData,
      config: {
        xAxis: section.xAxis || 'auto',
        yAxis: section.yAxis || 'auto',
        colors: section.colors || ['#3B82F6', '#10B981', '#F59E0B']
      }
    };
  }

  buildTable(section, data) {
    let tableData = [];
    let columns = [];
    
    switch (section.dataSource) {
      case 'active_deals':
        columns = [
          { key: 'name', label: 'Deal Name' },
          { key: 'status', label: 'Status' },
          { key: 'value', label: 'Value ($M)' },
          { key: 'irr', label: 'IRR (%)' },
          { key: 'multiple', label: 'Multiple' }
        ];
        
        tableData = data.deals.slice(0, section.maxRows || 10).map(deal => ({
          name: deal.name || 'Unknown Deal',
          status: deal.status || 'Unknown',
          value: ((deal.estimated_value || 0) / 1000000).toFixed(1),
          irr: ((deal.irr || 0) * 100).toFixed(1),
          multiple: (deal.ebitda_multiple || 0).toFixed(1)
        }));
        break;
        
      default:
        columns = [{ key: 'message', label: 'Message' }];
        tableData = [{ message: `Data source '${section.dataSource}' not implemented` }];
    }

    return {
      columns,
      data: tableData,
      maxRows: section.maxRows
    };
  }

  buildInsights(section, data) {
    const insights = data.analytics?.insights || [];
    return {
      insights: insights.slice(0, section.maxInsights || 5),
      summary: `Generated ${insights.length} insights from portfolio analysis`
    };
  }

  buildRecommendations(section, data) {
    const recommendations = data.analytics?.recommendations || [];
    return {
      recommendations: recommendations.slice(0, section.maxRecs || 5),
      summary: `${recommendations.length} actionable recommendations identified`
    };
  }

  buildForecast(section, data) {
    const forecast = generateAdvancedForecast(
      data.portfolio, 
      section.periods || 12, 
      section.method || 'linear'
    );
    
    return {
      method: forecast.method,
      periods: section.periods,
      confidence: forecast.confidence,
      forecast: forecast.forecast,
      summary: `${section.periods}-period forecast with ${(forecast.confidence * 100).toFixed(1)}% confidence`
    };
  }

  buildRiskAnalysis(section, data) {
    const stats = calculateAdvancedStats(data.portfolio, 'value');
    
    return {
      volatility: stats?.stdDev || 0,
      var95: stats?.percentiles?.p5 || 0,
      maxDrawdown: 0.15, // Simplified
      sharpeRatio: data.analytics?.portfolio?.sharpeRatio || 0,
      beta: data.analytics?.portfolio?.beta || 1,
      summary: 'Portfolio demonstrates moderate risk profile with strong risk-adjusted returns'
    };
  }

  buildExecutiveSummary(section, data) {
    return {
      overview: 'Portfolio performance remains strong with continued growth in value creation.',
      keyMetrics: {
        portfolioValue: data.analytics?.financial?.totalValue || 0,
        irr: data.analytics?.financial?.avgIRR || 0,
        dealsCount: data.deals?.length || 0
      },
      highlights: [
        'Strong portfolio performance exceeding benchmarks',
        'Successful completion of 3 strategic exits',
        'Pipeline remains robust with 12 new opportunities'
      ],
      concerns: [
        'Market volatility may impact near-term valuations',
        'Increased competition in target sectors'
      ]
    };
  }

  // Format Generation
  async generateFormats(content, formats, options) {
    const outputs = {};
    
    for (const format of formats) {
      try {
        switch (format) {
          case 'pdf':
            outputs.pdf = await this.generatePDF(content, options);
            break;
          case 'excel':
            outputs.excel = await this.generateExcel(content, options);
            break;
          case 'powerpoint':
            outputs.powerpoint = await this.generatePowerPoint(content, options);
            break;
          case 'json':
            outputs.json = JSON.stringify(content, null, 2);
            break;
          default:
            console.warn(`Format '${format}' not supported`);
        }
      } catch (error) {
        console.error(`Failed to generate ${format}:`, error);
      }
    }
    
    return outputs;
  }

  async generatePDF(content, options) {
    const pdf = new jsPDF('p', 'mm', 'a4');
    let yPosition = 20;
    
    // Title
    pdf.setFontSize(20);
    pdf.text(content.metadata.title, 20, yPosition);
    yPosition += 15;
    
    // Metadata
    pdf.setFontSize(10);
    pdf.text(`Generated: ${new Date(content.metadata.generatedAt).toLocaleString()}`, 20, yPosition);
    yPosition += 10;
    
    // Process sections
    content.sections.forEach(section => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      
      // Section title
      pdf.setFontSize(14);
      pdf.text(section.title || 'Untitled Section', 20, yPosition);
      yPosition += 10;
      
      // Section content
      pdf.setFontSize(10);
      switch (section.type) {
        case 'kpi-grid':
          section.content?.metrics?.forEach(metric => {
            pdf.text(`${metric.label}: ${metric.value} (${metric.change})`, 25, yPosition);
            yPosition += 6;
          });
          break;
          
        case 'table':
          // Simplified table rendering
          section.content?.data?.slice(0, 10).forEach(row => {
            const text = Object.values(row).join(' | ');
            pdf.text(text, 25, yPosition);
            yPosition += 6;
          });
          break;
          
        case 'insights':
          section.content?.insights?.forEach(insight => {
            pdf.text(`• ${insight.title}: ${insight.description}`, 25, yPosition);
            yPosition += 6;
          });
          break;
          
        default:
          pdf.text(`[${section.type} content]`, 25, yPosition);
          yPosition += 6;
      }
      
      yPosition += 10;
    });
    
    return pdf.output('blob');
  }

  async generateExcel(content, options) {
    const workbook = new ExcelJS.Workbook();
    
    // Summary sheet
    const summaryWorksheet = workbook.addWorksheet('Summary');
    
    // Add summary data
    summaryWorksheet.addRow(['Report Title', content.metadata.title]);
    summaryWorksheet.addRow(['Generated', content.metadata.generatedAt]);
    summaryWorksheet.addRow(['Generated By', content.metadata.generatedBy]);
    summaryWorksheet.addRow([]);
    
    // Style header rows
    summaryWorksheet.getRow(1).font = { bold: true };
    summaryWorksheet.getRow(2).font = { bold: true };
    summaryWorksheet.getRow(3).font = { bold: true };
    
    // Add KPI data if available
    content.sections.forEach(section => {
      if (section.type === 'kpi-grid' && section.content?.metrics) {
        summaryWorksheet.addRow(['Key Metrics', '', '', '']);
        const headerRow = summaryWorksheet.lastRow;
        headerRow.font = { bold: true };
        headerRow.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };
        
        section.content.metrics.forEach(metric => {
          summaryWorksheet.addRow([metric.label, metric.value, metric.change, metric.trend]);
        });
        summaryWorksheet.addRow([]);
      }
    });
    
    // Auto-fit columns
    summaryWorksheet.columns = [
      { width: 20 },
      { width: 15 },
      { width: 15 },
      { width: 15 }
    ];
    
    // Data sheets for tables
    content.sections.forEach((section, index) => {
      if (section.type === 'table' && section.content?.data) {
        const tableWorksheet = workbook.addWorksheet(`Table_${index + 1}`);
        
        // Add headers
        const headers = section.content.columns.map(col => col.label);
        tableWorksheet.addRow(headers);
        
        // Style header row
        const headerRow = tableWorksheet.getRow(1);
        headerRow.font = { bold: true };
        headerRow.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };
        
        // Add data rows
        section.content.data.forEach(row => {
          const rowData = section.content.columns.map(col => row[col.key] || '');
          tableWorksheet.addRow(rowData);
        });
        
        // Auto-fit columns
        tableWorksheet.columns = section.content.columns.map(() => ({ width: 15 }));
      }
    });
    
    return await workbook.xlsx.writeBuffer();
  }

  async generatePowerPoint(content, options) {
    // Simplified PowerPoint generation
    // In a real implementation, you would use a library like PptxGenJS
    const slides = [];
    
    // Title slide
    slides.push({
      type: 'title',
      title: content.metadata.title,
      subtitle: `Generated ${new Date(content.metadata.generatedAt).toLocaleDateString()}`
    });
    
    // Content slides
    content.sections.forEach(section => {
      slides.push({
        type: 'content',
        title: section.title,
        content: this.sectionToPowerPointContent(section)
      });
    });
    
    // Return metadata about slides (actual PowerPoint generation would happen here)
    return {
      slides,
      slideCount: slides.length,
      format: 'powerpoint',
      note: 'PowerPoint generation requires additional library integration'
    };
  }

  sectionToPowerPointContent(section) {
    switch (section.type) {
      case 'kpi-grid':
        return {
          type: 'metrics',
          metrics: section.content?.metrics || []
        };
      case 'chart':
        return {
          type: 'chart',
          chartType: section.content?.type,
          data: section.content?.data
        };
      case 'table':
        return {
          type: 'table',
          columns: section.content?.columns,
          data: section.content?.data
        };
      default:
        return {
          type: 'text',
          content: JSON.stringify(section.content)
        };
    }
  }

  // Queue Processing
  startQueueProcessor() {
    setInterval(() => {
      this.processQueue();
      this.checkSchedules();
    }, 60000); // Check every minute
  }

  async processQueue() {
    if (this.isProcessing || this.reportQueue.length === 0) {
      return;
    }

    this.isProcessing = true;
    
    try {
      const report = this.reportQueue.shift();
      await this.generateReport(report.templateId, report.options);
    } catch (error) {
      console.error('Error processing report queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  checkSchedules() {
    const now = new Date();
    
    this.schedules.forEach(schedule => {
      if (!schedule.isActive || !schedule.nextRun) return;
      
      const nextRun = new Date(schedule.nextRun);
      if (nextRun <= now) {
        // Queue the report
        this.reportQueue.push({
          id: `scheduled-${Date.now()}`,
          templateId: schedule.templateId,
          options: { ...schedule.options, scheduledRun: true },
          status: 'queued'
        });
        
        // Calculate next run
        schedule.nextRun = this.calculateNextRun(schedule.schedule);
        this.saveSchedulesToStorage();
      }
    });
  }

  // Utility Methods
  generateSampleDeals() {
    return [
      {
        name: 'MedSpa Alpha',
        status: 'active',
        estimated_value: 12000000,
        irr: 0.24,
        ebitda_multiple: 8.2
      },
      {
        name: 'Wellness Beta',
        status: 'integration',
        estimated_value: 8500000,
        irr: 0.28,
        ebitda_multiple: 7.8
      },
      {
        name: 'Clinic Gamma',
        status: 'diligence',
        estimated_value: 15000000,
        irr: 0.22,
        ebitda_multiple: 9.1
      }
    ];
  }

  generateSamplePortfolio() {
    return Array.from({ length: 12 }, (_, i) => ({
      period: `Month ${i + 1}`,
      value: 50000000 + (i * 2000000) + (Math.random() * 5000000),
      return: 0.05 + (Math.random() * 0.1)
    }));
  }

  getReportPeriod() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.toLocaleString('default', { month: 'long' });
    const quarter = Math.ceil((now.getMonth() + 1) / 3);
    
    return {
      current: `${month} ${year}`,
      quarter: `Q${quarter} ${year}`,
      year: year.toString()
    };
  }

  // Persistence
  saveSchedulesToStorage() {
    try {
      const schedulesArray = Array.from(this.schedules.entries());
      localStorage.setItem('report_schedules', JSON.stringify(schedulesArray));
    } catch (error) {
      console.error('Failed to save schedules:', error);
    }
  }

  saveHistoryToStorage() {
    try {
      const recentHistory = this.reportHistory.slice(-50); // Keep last 50 reports
      localStorage.setItem('report_history', JSON.stringify(recentHistory));
    } catch (error) {
      console.error('Failed to save history:', error);
    }
  }

  loadFromStorage() {
    try {
      // Load schedules
      const schedulesData = localStorage.getItem('report_schedules');
      if (schedulesData) {
        const schedulesArray = JSON.parse(schedulesData);
        this.schedules = new Map(schedulesArray);
      }
      
      // Load history
      const historyData = localStorage.getItem('report_history');
      if (historyData) {
        this.reportHistory = JSON.parse(historyData);
      }
    } catch (error) {
      console.error('Failed to load from storage:', error);
    }
  }

  // Notifications
  async sendNotifications(report) {
    // Placeholder for notification system
    console.log(`Report ${report.id} generated successfully`);
    
    // In a real implementation, this would:
    // - Send emails to recipients
    // - Post to Slack/Teams
    // - Create dashboard notifications
    // - Update external systems
  }

  // Public API Methods
  getTemplates() {
    return Array.from(this.templates.values());
  }

  getSchedules() {
    return Array.from(this.schedules.values());
  }

  getHistory() {
    return this.reportHistory;
  }

  getQueueStatus() {
    return {
      queueLength: this.reportQueue.length,
      isProcessing: this.isProcessing,
      lastProcessed: this.reportHistory[this.reportHistory.length - 1]?.endTime
    };
  }
}

// Singleton instance
const automatedReportGenerator = new AutomatedReportGenerator();

// Load saved data on initialization
automatedReportGenerator.loadFromStorage();

export default automatedReportGenerator;