// Reporting Data Service - Provides dynamic data for charts and reports

// Mock data generators
const generatePortfolioData = () => {
  const quarters = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025'];
  return quarters.map((quarter, index) => ({
    name: quarter,
    value: 2.4 + (index * 0.3) + (Math.random() * 0.4),
    target: 2.8 + (index * 0.2),
    growth: 10 + (index * 2) + (Math.random() * 5),
    actual: 2.4 + (index * 0.3) + (Math.random() * 0.4),
    variance: (Math.random() - 0.5) * 0.5
  }));
};

const generateDealData = () => {
  const deals = [
    'MedSpa Alpha',
    'Wellness Beta', 
    'Clinic Gamma',
    'Beauty Delta',
    'Spa Epsilon',
    'Wellness Zeta',
    'Clinic Eta',
    'Beauty Theta'
  ];
  
  return deals.map((deal, index) => ({
    name: deal,
    ebitda: 0.8 + (Math.random() * 1.5),
    revenue: 3.0 + (Math.random() * 4.0),
    margin: 20 + (Math.random() * 15),
    multiple: 7.0 + (Math.random() * 3.0),
    irr: 20 + (Math.random() * 15),
    status: ['active', 'integration', 'diligence', 'closed'][Math.floor(Math.random() * 4)]
  }));
};

const generateServiceData = () => {
  const services = [
    { name: 'Injectables', baseValue: 45 },
    { name: 'Devices', baseValue: 30 },
    { name: 'Wellness', baseValue: 15 },
    { name: 'Retail', baseValue: 10 }
  ];
  
  return services.map(service => ({
    name: service.name,
    value: service.baseValue + (Math.random() - 0.5) * 10,
    color: getServiceColor(service.name),
    growth: 10 + (Math.random() * 20),
    revenue: service.baseValue * 100000 + (Math.random() * 500000)
  }));
};

const generatePerformanceData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((month, index) => ({
    month,
    deals: 10 + (index * 2) + Math.floor(Math.random() * 5),
    value: 2000000 + (index * 500000) + (Math.random() * 1000000),
    avgSize: 180000 + (Math.random() * 40000),
    irr: 22 + (index * 0.5) + (Math.random() * 3),
    efficiency: 85 + (Math.random() * 20)
  }));
};

const generateKPIData = () => {
  return {
    totalEbitda: {
      value: '$4.4M',
      change: '+12.5%',
      positive: true,
      icon: 'DollarSign',
      trend: 'up'
    },
    portfolioIrr: {
      value: '24.8%',
      change: '+2.1%',
      positive: true,
      icon: 'TrendingUp',
      trend: 'up'
    },
    activeDeals: {
      value: '12',
      change: '+3',
      positive: true,
      icon: 'Target',
      trend: 'up'
    },
    avgMultiple: {
      value: '8.2x',
      change: '-0.3x',
      positive: false,
      icon: 'BarChart3',
      trend: 'down'
    }
  };
};

// Helper functions
const getServiceColor = (serviceName) => {
  const colors = {
    'Injectables': '#0059B3',
    'Devices': '#00A86B',
    'Wellness': '#F59E0B',
    'Retail': '#EF4444'
  };
  return colors[serviceName] || '#6B7280';
};

const applyFilters = (data, filters) => {
  let filteredData = [...data];
  
  if (filters.dateRange) {
    // Apply date range filtering
    filteredData = filteredData.filter(item => {
      // This is a simplified filter - in real app you'd parse dates
      return true;
    });
  }
  
  if (filters.selectedDeals && filters.selectedDeals.length > 0) {
    filteredData = filteredData.filter(item => 
      filters.selectedDeals.includes(item.name)
    );
  }
  
  if (filters.customFilters) {
    Object.entries(filters.customFilters).forEach(([key, value]) => {
      if (value) {
        switch (key) {
          case 'ebitda_min':
            filteredData = filteredData.filter(item => item.ebitda >= parseFloat(value));
            break;
          case 'ebitda_max':
            filteredData = filteredData.filter(item => item.ebitda <= parseFloat(value));
            break;
          case 'irr_min':
            filteredData = filteredData.filter(item => item.irr >= parseFloat(value));
            break;
          case 'status':
            filteredData = filteredData.filter(item => item.status === value);
            break;
        }
      }
    });
  }
  
  return filteredData;
};

// Main service functions
export const getChartData = (dataType, filters = {}) => {
  let data;
  
  switch (dataType) {
    case 'portfolio':
      data = generatePortfolioData();
      break;
    case 'deals':
      data = generateDealData();
      break;
    case 'services':
      data = generateServiceData();
      break;
    case 'performance':
      data = generatePerformanceData();
      break;
    default:
      data = [];
  }
  
  return applyFilters(data, filters);
};

export const getKPIData = (filters = {}) => {
  return generateKPIData();
};

export const getReportTemplates = () => {
  return [
    {
      id: 'executive-summary',
      name: 'Executive Summary',
      category: 'executive',
      description: 'High-level portfolio performance overview for Partners',
      icon: 'TrendingUp',
      lastUsed: '2025-07-30',
      usage: 45,
      charts: [
        {
          id: 'kpi-cards',
          name: 'KPI Cards',
          icon: 'BarChart3',
          type: 'kpi',
          description: 'Key performance indicators display',
          dataKey: 'portfolio'
        },
        {
          id: 'portfolio-performance',
          name: 'Portfolio Performance',
          icon: 'BarChart',
          type: 'bar',
          description: 'Quarterly performance comparison',
          dataKey: 'portfolio'
        },
        {
          id: 'performance-trends',
          name: 'Performance Trends',
          icon: 'TrendingUp',
          type: 'area',
          description: 'Monthly performance trends',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'deal-performance',
      name: 'Deal Performance Analysis',
      category: 'analytical',
      description: 'Detailed individual deal metrics and comparisons',
      icon: 'BarChart3',
      lastUsed: '2025-07-31',
      usage: 32,
      charts: [
        {
          id: 'deal-comparison',
          name: 'Deal Comparison',
          icon: 'GitCompare',
          type: 'line',
          description: 'Multi-deal metrics comparison',
          dataKey: 'deals'
        },
        {
          id: 'service-mix',
          name: 'Service Mix',
          icon: 'PieChart',
          type: 'pie',
          description: 'Revenue breakdown by service type',
          dataKey: 'services'
        },
        {
          id: 'composed-analysis',
          name: 'Composed Analysis',
          icon: 'Activity',
          type: 'composed',
          description: 'Combined bar and line analysis',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'portfolio-dashboard',
      name: 'Portfolio Dashboard',
      category: 'operational',
      description: 'Real-time KPI monitoring with drill-down capabilities',
      icon: 'Monitor',
      lastUsed: '2025-07-29',
      usage: 67,
      charts: [
        {
          id: 'kpi-cards',
          name: 'KPI Cards',
          icon: 'BarChart3',
          type: 'kpi',
          description: 'Key performance indicators display',
          dataKey: 'portfolio'
        },
        {
          id: 'portfolio-performance',
          name: 'Portfolio Performance',
          icon: 'BarChart',
          type: 'bar',
          description: 'Quarterly performance comparison',
          dataKey: 'portfolio'
        },
        {
          id: 'performance-trends',
          name: 'Performance Trends',
          icon: 'TrendingUp',
          type: 'area',
          description: 'Monthly performance trends',
          dataKey: 'performance'
        }
      ]
    }
  ];
};

export const getSavedReports = () => {
  return [
    {
      id: 'saved-report-1',
      name: 'Q3 Portfolio Review',
      description: 'Quarterly portfolio performance review',
      createdAt: '2025-07-15T10:30:00Z',
      lastModified: '2025-07-20T14:45:00Z',
      template: 'executive-summary',
      charts: [
        {
          id: 'kpi-cards',
          name: 'KPI Cards',
          type: 'kpi',
          dataKey: 'portfolio'
        },
        {
          id: 'portfolio-performance',
          name: 'Portfolio Performance',
          type: 'bar',
          dataKey: 'portfolio'
        }
      ]
    },
    {
      id: 'saved-report-2',
      name: 'Deal Analysis Report',
      description: 'Comprehensive deal performance analysis',
      createdAt: '2025-07-10T09:15:00Z',
      lastModified: '2025-07-18T16:20:00Z',
      template: 'deal-performance',
      charts: [
        {
          id: 'deal-comparison',
          name: 'Deal Comparison',
          type: 'line',
          dataKey: 'deals'
        },
        {
          id: 'service-mix',
          name: 'Service Mix',
          type: 'pie',
          dataKey: 'services'
        }
      ]
    }
  ];
};

export const saveReport = (report) => {
  // In a real application, this would save to a backend
  console.log('Saving report:', report);
  return Promise.resolve({ success: true, reportId: report.id });
};

export const exportReport = (report, config) => {
  // In a real application, this would generate and return the export file
  console.log('Exporting report:', report, 'with config:', config);
  return Promise.resolve({ 
    success: true, 
    downloadUrl: `/api/reports/${report.id}/export`,
    filename: `${config.filename}.${config.format}`
  });
};

// Real-time data updates (for live dashboards)
export const subscribeToDataUpdates = (callback) => {
  // In a real application, this would set up WebSocket or polling
  const interval = setInterval(() => {
    callback({
      timestamp: new Date().toISOString(),
      data: {
        portfolio: generatePortfolioData(),
        deals: generateDealData(),
        services: generateServiceData(),
        performance: generatePerformanceData()
      }
    });
  }, 30000); // Update every 30 seconds
  
  return () => clearInterval(interval);
}; 