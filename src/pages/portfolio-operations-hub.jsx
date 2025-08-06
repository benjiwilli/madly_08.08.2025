/**
 * Portfolio Operations Hub
 * Comprehensive portfolio company management, performance tracking, and operational excellence dashboard
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  TrendingUp, 
  AlertTriangle, 
  Target,
  DollarSign,
  Calendar,
  Search,
  Plus,
  Settings,
  BarChart3,
  Activity,
  Clock,
  Star,
  ArrowUpRight,
  AlertCircle,
  Lightbulb,
  Zap,
  Award,
  Brain,
  Home,
  Download,
  Stethoscope
} from 'lucide-react';

// Layout Components
import { Breadcrumb, QuickActionToolbar } from '../components/ui';
import PageToolbar from '../components/layout/PageToolbar';
import Modal from '../components/ui/Modal';
import MedispaPortfolioDashboard from '../components/medispa/MedispaPortfolioDashboard';

// Mock implementations for missing dependencies
const PORTFOLIO_STAGE_CONFIG = {
  integration: { name: 'Integration', color: '#F59E0B' },
  stabilization: { name: 'Stabilization', color: '#3B82F6' },
  optimization: { name: 'Optimization', color: '#8B5CF6' },
  growth: { name: 'Growth', color: '#10B981' },
  exit_prep: { name: 'Exit Preparation', color: '#EF4444' }
};

const buildInsights = (companies) => ({ 
  riskLevel: 'low', 
  summary: { total: companies?.length || 0, avgPerformance: 85, atRisk: 0 } 
});

const applyCompanyFilters = (companies, filters) => {
  if (!companies) return [];
  let filtered = companies;
  
  if (filters.text) {
    const text = filters.text.toLowerCase();
    filtered = filtered.filter(c => 
      c.company_name?.toLowerCase().includes(text) ||
      c.industry?.toLowerCase().includes(text) ||
      c.sector?.toLowerCase().includes(text)
    );
  }
  
  if (filters.stage) {
    filtered = filtered.filter(c => c.current_stage === filters.stage);
  }
  
  if (filters.performance) {
    filtered = filtered.filter(c => {
      const score = c.performance_score || 0;
      switch (filters.performance) {
        case 'excellent': return score >= 90;
        case 'good': return score >= 75 && score < 90;
        case 'average': return score >= 60 && score < 75;
        case 'poor': return score < 60;
        default: return true;
      }
    });
  }
  
  return filtered;
};

const defaultCompanyFilter = { text: '', stage: '', performance: '' };
const persistView = () => {};
const loadView = (key, fallback) => fallback;
const toCSV = (rows = [], headers) => {
  const cols = headers || Object.keys(rows[0] || {});
  const escape = (v) => (`${v ?? ''}`.replaceAll('"', '""'));
  const lines = [cols.join(',')];
  rows.forEach(r => lines.push(cols.map(k => `"${escape(r[k])}"`).join(',')));
  return lines.join('\n');
};

// Simple icon component fallback
const Icon = ({ name, size = 16, className = '' }) => {
  const IconMap = {
    Brain,
    Home,
    Download,
    Plus,
    AlertTriangle,
    Target
  };
  const IconComponent = IconMap[name] || Building2;
  return <IconComponent size={size} className={className} />;
};

// Mock portfolio operations service
const portfolioOperationsService = {
  getAllPortfolioCompanies: () => Promise.resolve([
    {
      id: 'pc_techflow_2024',
      company_name: 'TechFlow Solutions',
      industry: 'Technology',
      sector: 'Software',
      subsector: 'Enterprise SaaS',
      acquisition_date: '2023-08-15T00:00:00.000Z',
      investment_amount: 25000000,
      ownership_percentage: 65,
      current_valuation: 45000000,
      current_stage: 'optimization',
      stage_start_date: '2024-06-01T00:00:00.000Z',
      performance_score: 87,
      getDaysInStage: () => 245,
      isStageOverdue: () => false,
      getCurrentMultiple: () => 1.8
    },
    {
      id: 'pc_healthtech_2024',
      company_name: 'HealthTech Analytics',
      industry: 'Healthcare',
      sector: 'Technology',
      subsector: 'Healthcare IT',
      acquisition_date: '2024-01-20T00:00:00.000Z',
      investment_amount: 18000000,
      ownership_percentage: 72,
      current_valuation: 28000000,
      current_stage: 'stabilization',
      stage_start_date: '2024-05-15T00:00:00.000Z',
      performance_score: 78,
      getDaysInStage: () => 140,
      isStageOverdue: () => false,
      getCurrentMultiple: () => 1.6
    },
    {
      id: 'pc_finserv_2023',
      company_name: 'FinServ Innovations',
      industry: 'Financial Services',
      sector: 'Fintech',
      subsector: 'Payment Processing',
      acquisition_date: '2023-03-10T00:00:00.000Z',
      investment_amount: 35000000,
      ownership_percentage: 58,
      current_valuation: 75000000,
      current_stage: 'growth',
      stage_start_date: '2024-03-01T00:00:00.000Z',
      performance_score: 92,
      getDaysInStage: () => 168,
      isStageOverdue: () => false,
      getCurrentMultiple: () => 2.1
    }
  ]),
  
  getAllPortfolioInitiatives: () => Promise.resolve([
    {
      id: 'init_digital_2024',
      title: 'Digital Transformation Program',
      description: 'Cross-portfolio digital transformation initiative focusing on cloud migration and automation',
      category: 'technology',
      priority: 'high',
      portfolio_companies: ['pc_techflow_2024', 'pc_healthtech_2024'],
      lead_sponsor: 'Technology Partner',
      target_completion: '2024-12-31T00:00:00.000Z',
      status: 'in_progress',
      progress_percentage: 65,
      expected_value: 8500000,
      budget_allocated: 2500000,
      budget_spent: 1625000,
      isOverdue: () => false,
      getBudgetUtilization: () => 65
    },
    {
      id: 'init_revenue_2024',
      title: 'Revenue Optimization Initiative',
      description: 'Comprehensive revenue growth strategy across high-potential portfolio companies',
      category: 'revenue',
      priority: 'high',
      portfolio_companies: ['pc_finserv_2023', 'pc_techflow_2024'],
      lead_sponsor: 'Operating Partner',
      target_completion: '2024-10-15T00:00:00.000Z',
      status: 'in_progress',
      progress_percentage: 42,
      expected_value: 15000000,
      budget_allocated: 3200000,
      budget_spent: 1440000,
      isOverdue: () => false,
      getBudgetUtilization: () => 45
    }
  ]),
  
  getAllValueCreationOpportunities: () => Promise.resolve([
    {
      id: 'vco_ai_2024',
      title: 'AI-Powered Analytics Implementation',
      description: 'Implement advanced AI analytics to improve operational efficiency and customer insights',
      category: 'technology',
      priority: 'high',
      portfolio_company_id: 'pc_techflow_2024',
      estimated_value: 4200000,
      realized_value: 1200000,
      confidence_level: 'high',
      value_type: 'revenue_growth',
      implementation_timeline: 120,
      payback_period: 18,
      status: 'in_progress',
      getImplementationProgress: () => 65,
      isOverdue: () => false
    },
    {
      id: 'vco_cost_2024',
      title: 'Cost Structure Optimization',
      description: 'Comprehensive cost reduction through process automation and vendor consolidation',
      category: 'operational',
      priority: 'medium',
      portfolio_company_id: 'pc_healthtech_2024',
      estimated_value: 1800000,
      realized_value: 450000,
      confidence_level: 'medium',
      value_type: 'cost_savings',
      implementation_timeline: 90,
      payback_period: 12,
      status: 'identified',
      getImplementationProgress: () => 0,
      isOverdue: () => false
    }
  ]),
  
  getDashboardData: () => Promise.resolve({
    portfolio_overview: {
      total_companies: 3,
      total_valuation: 148000000,
      average_performance_score: 86,
      performance_distribution: {
        excellent: 1,
        good: 2,
        average: 0,
        poor: 0
      },
      stage_distribution: {
        integration: 0,
        stabilization: 1,
        optimization: 1,
        growth: 1,
        exit_prep: 0
      },
      industry_performance: {
        'Technology': {
          company_count: 2,
          average_performance: 83,
          total_investment: 43000000,
          total_valuation: 73000000,
          average_multiple: 1.7
        },
        'Financial Services': {
          company_count: 1,
          average_performance: 92,
          total_investment: 35000000,
          total_valuation: 75000000,
          average_multiple: 2.1
        }
      },
      value_creation_summary: {
        total_opportunities: 2,
        total_estimated_value: 6000000
      },
      risk_overview: {
        high_risk_companies: 0,
        overdue_stages: 0,
        underperforming: 0,
        valuation_concerns: 0
      }
    },
    recent_activities: [
      {
        id: 'act_1',
        type: 'performance_update',
        description: 'TechFlow Solutions performance score updated to 87',
        company_id: 'pc_techflow_2024',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        priority: 'medium'
      },
      {
        id: 'act_2',
        type: 'milestone_completed',
        description: 'Digital Transformation Program milestone completed',
        initiative_id: 'initiative_1',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        priority: 'high'
      }
    ],
    key_alerts: [
      {
        id: 'alert_1',
        type: 'opportunity',
        severity: 'medium',
        title: 'New Value Creation Opportunity',
        description: 'Cost optimization opportunity identified for HealthTech Analytics'
      }
    ]
  }),

  // Add method to create a new portfolio company
  createPortfolioCompany: (companyData) => {
    const newCompany = {
      id: `pc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      company_name: companyData.company_name || '',
      industry: companyData.industry || '',
      sector: companyData.sector || '',
      subsector: companyData.subsector || '',
      acquisition_date: companyData.acquisition_date || new Date().toISOString(),
      investment_amount: companyData.investment_amount || 0,
      ownership_percentage: companyData.ownership_percentage || 0,
      current_valuation: companyData.current_valuation || 0,
      current_stage: companyData.current_stage || 'integration',
      stage_start_date: new Date().toISOString(),
      performance_score: companyData.performance_score || Math.floor(Math.random() * 30) + 60, // Random score 60-89
      getDaysInStage: () => Math.floor(Math.random() * 100) + 30,
      isStageOverdue: () => false,
      getCurrentMultiple: () => +(Math.random() * 1.5 + 1).toFixed(1)
    };
    return Promise.resolve(newCompany);
  }
};

// Portfolio Performance Trends Chart Component
const PortfolioPerformanceTrendsChart = ({ companies, formatCurrency, getPerformanceColor }) => {
  // Generate mock historical performance data
  const generatePerformanceData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const displayMonths = months.slice(Math.max(0, currentMonth - 11), currentMonth + 1);
    
    const performanceData = displayMonths.map((month, index) => {
      const basePerformance = 75 + Math.sin(index * 0.5) * 10;
      return {
        month,
        portfolioAvg: Math.round(basePerformance + Math.random() * 10),
        totalValuation: (120000000 + index * 5000000 + Math.random() * 10000000),
        companies: companies.map(company => ({
          id: company.id,
          name: company.company_name,
          performance: Math.max(50, Math.min(100, company.performance_score + (Math.random() - 0.5) * 20))
        }))
      };
    });
    
    return performanceData;
  };

  const data = generatePerformanceData();
  const chartWidth = 800;
  const chartHeight = 300;
  const padding = { top: 20, right: 60, bottom: 60, left: 60 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Calculate scales
  const maxPerformance = Math.max(...data.map(d => d.portfolioAvg));
  const minPerformance = Math.min(...data.map(d => d.portfolioAvg));
  const performanceRange = maxPerformance - minPerformance;
  const performancePadding = performanceRange * 0.1;
  
  const yScale = (value) => {
    const normalizedValue = (value - (minPerformance - performancePadding)) / (performanceRange + 2 * performancePadding);
    return innerHeight - (normalizedValue * innerHeight);
  };
  
  const xScale = (index) => (index / (data.length - 1)) * innerWidth;

  // Generate path for portfolio average line
  const portfolioPath = data.map((d, i) => 
    `${i === 0 ? 'M' : 'L'} ${padding.left + xScale(i)} ${padding.top + yScale(d.portfolioAvg)}`
  ).join(' ');

  // Generate paths for individual companies
  const companyPaths = companies.map(company => {
    const path = data.map((d, i) => {
      const companyData = d.companies.find(c => c.id === company.id);
      const performance = companyData ? companyData.performance : company.performance_score;
      return `${i === 0 ? 'M' : 'L'} ${padding.left + xScale(i)} ${padding.top + yScale(performance)}`;
    }).join(' ');
    
    return {
      id: company.id,
      name: company.company_name,
      path,
      color: company.performance_score >= 90 ? '#10B981' : 
             company.performance_score >= 75 ? '#3B82F6' : 
             company.performance_score >= 60 ? '#F59E0B' : '#EF4444'
    };
  });

  const [selectedMetric, setSelectedMetric] = useState('performance');
  const [hoveredPoint, setHoveredPoint] = useState(null);

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              name="metric"
              value="performance"
              checked={selectedMetric === 'performance'}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="text-primary"
            />
            <span className="text-sm font-medium text-foreground">Performance Score</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              name="metric"
              value="valuation"
              checked={selectedMetric === 'valuation'}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="text-primary"
            />
            <span className="text-sm font-medium text-foreground">Portfolio Valuation</span>
          </label>
        </div>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-blue-600"></div>
            <span className="text-muted-foreground">Portfolio Average</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-gray-400"></div>
            <span className="text-muted-foreground">Individual Companies</span>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      {selectedMetric === 'performance' && (
        <div className="relative">
          <svg width={chartWidth} height={chartHeight} className="overflow-visible">
            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map(value => (
              <g key={value}>
                <line
                  x1={padding.left}
                  y1={padding.top + yScale(value)}
                  x2={padding.left + innerWidth}
                  y2={padding.top + yScale(value)}
                  stroke="#F3F4F6"
                  strokeWidth="1"
                />
                <text
                  x={padding.left - 10}
                  y={padding.top + yScale(value) + 4}
                  textAnchor="end"
                  className="text-xs fill-gray-500"
                >
                  {value}
                </text>
              </g>
            ))}

            {/* X-axis */}
            <line
              x1={padding.left}
              y1={padding.top + innerHeight}
              x2={padding.left + innerWidth}
              y2={padding.top + innerHeight}
              stroke="#E5E7EB"
              strokeWidth="1"
            />

            {/* Y-axis */}
            <line
              x1={padding.left}
              y1={padding.top}
              x2={padding.left}
              y2={padding.top + innerHeight}
              stroke="#E5E7EB"
              strokeWidth="1"
            />

            {/* Individual company lines */}
            {companyPaths.map(company => (
              <path
                key={company.id}
                d={company.path}
                fill="none"
                stroke={company.color}
                strokeWidth="1"
                opacity="0.4"
                className="hover:opacity-100 transition-opacity cursor-pointer"
              />
            ))}

            {/* Portfolio average line */}
            <path
              d={portfolioPath}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="3"
              className="drop-shadow-sm"
            />

            {/* Data points */}
            {data.map((d, i) => (
              <circle
                key={i}
                cx={padding.left + xScale(i)}
                cy={padding.top + yScale(d.portfolioAvg)}
                r="4"
                fill="#3B82F6"
                stroke="white"
                strokeWidth="2"
                className="cursor-pointer hover:r-6 transition-all"
                onMouseEnter={() => setHoveredPoint({ index: i, data: d })}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}

            {/* X-axis labels */}
            {data.map((d, i) => (
              <text
                key={i}
                x={padding.left + xScale(i)}
                y={padding.top + innerHeight + 20}
                textAnchor="middle"
                className="text-xs fill-gray-600"
              >
                {d.month}
              </text>
            ))}

            {/* Y-axis label */}
            <text
              x={20}
              y={padding.top + innerHeight / 2}
              textAnchor="middle"
              transform={`rotate(-90, 20, ${padding.top + innerHeight / 2})`}
              className="text-sm fill-gray-700 font-medium"
            >
              Performance Score
            </text>
          </svg>

          {/* Tooltip */}
          {hoveredPoint && (
            <div 
              className="absolute bg-gray-900 text-white p-3 rounded-lg shadow-lg z-10 pointer-events-none"
              style={{ 
                left: padding.left + xScale(hoveredPoint.index) + 10,
                top: padding.top + yScale(hoveredPoint.data.portfolioAvg) - 10
              }}
            >
              <div className="text-sm font-medium">{hoveredPoint.data.month}</div>
              <div className="text-xs">Portfolio Avg: {hoveredPoint.data.portfolioAvg}</div>
              <div className="text-xs">Valuation: {formatCurrency(hoveredPoint.data.totalValuation)}</div>
            </div>
          )}
        </div>
      )}

      {/* Valuation Chart */}
      {selectedMetric === 'valuation' && (
        <div className="relative">
          <svg width={chartWidth} height={chartHeight} className="overflow-visible">
            {/* Grid lines for valuation */}
            {[100, 120, 140, 160, 180].map(value => {
              const displayValue = value * 1000000;
              return (
                <g key={value}>
                  <line
                    x1={padding.left}
                    y1={padding.top + yScale(displayValue / 2000000)} // Scale down for display
                    x2={padding.left + innerWidth}
                    y2={padding.top + yScale(displayValue / 2000000)}
                    stroke="#F3F4F6"
                    strokeWidth="1"
                  />
                  <text
                    x={padding.left - 10}
                    y={padding.top + yScale(displayValue / 2000000) + 4}
                    textAnchor="end"
                    className="text-xs fill-gray-500"
                  >
                    ${value}M
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={padding.left} y1={padding.top + innerHeight} x2={padding.left + innerWidth} y2={padding.top + innerHeight} stroke="#E5E7EB" strokeWidth="1" />
            <line x1={padding.left} y1={padding.top} x2={padding.left} y2={padding.top + innerHeight} stroke="#E5E7EB" strokeWidth="1" />

            {/* Valuation area chart */}
            <path
              d={`M ${padding.left} ${padding.top + innerHeight} ` + 
                 data.map((d, i) => `L ${padding.left + xScale(i)} ${padding.top + yScale(d.totalValuation / 2000000)}`).join(' ') +
                 ` L ${padding.left + xScale(data.length - 1)} ${padding.top + innerHeight} Z`}
              fill="url(#valuationGradient)"
              opacity="0.7"
            />

            {/* Valuation line */}
            <path
              d={data.map((d, i) => 
                `${i === 0 ? 'M' : 'L'} ${padding.left + xScale(i)} ${padding.top + yScale(d.totalValuation / 2000000)}`
              ).join(' ')}
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
            />

            {/* Gradient definition */}
            <defs>
              <linearGradient id="valuationGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.4"/>
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.1"/>
              </linearGradient>
            </defs>

            {/* Data points */}
            {data.map((d, i) => (
              <circle
                key={i}
                cx={padding.left + xScale(i)}
                cy={padding.top + yScale(d.totalValuation / 2000000)}
                r="4"
                fill="#10B981"
                stroke="white"
                strokeWidth="2"
                className="cursor-pointer hover:r-6 transition-all"
              />
            ))}

            {/* X-axis labels */}
            {data.map((d, i) => (
              <text key={i} x={padding.left + xScale(i)} y={padding.top + innerHeight + 20} textAnchor="middle" className="text-xs fill-gray-600">
                {d.month}
              </text>
            ))}

            {/* Y-axis label */}
            <text
              x={20}
              y={padding.top + innerHeight / 2}
              textAnchor="middle"
              transform={`rotate(-90, 20, ${padding.top + innerHeight / 2})`}
              className="text-sm fill-gray-700 font-medium"
            >
              Portfolio Valuation
            </text>
          </svg>
        </div>
      )}

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-border">
        <div className="surface-raised padding-rhythm-md rounded-lg">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-success" />
            <div>
              <p className="text-sm text-muted-foreground">Current Avg</p>
              <p className="text-lg font-bold text-foreground">{data[data.length - 1]?.portfolioAvg || 0}</p>
            </div>
          </div>
        </div>
        <div className="surface-raised padding-rhythm-md rounded-lg">
          <div className="flex items-center space-x-2">
            <ArrowUpRight className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Monthly Growth</p>
              <p className="text-lg font-bold text-foreground">
                {data.length > 1 ? `+${(data[data.length - 1]?.portfolioAvg - data[data.length - 2]?.portfolioAvg || 0).toFixed(1)}` : '0'}
              </p>
            </div>
          </div>
        </div>
        <div className="surface-raised padding-rhythm-md rounded-lg">
          <div className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Top Performer</p>
              <p className="text-lg font-bold text-foreground">
                {companies.reduce((prev, current) => 
                  (prev.performance_score > current.performance_score) ? prev : current
                ).performance_score}
              </p>
            </div>
          </div>
        </div>
        <div className="surface-raised padding-rhythm-md rounded-lg">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-sm text-muted-foreground">Total Value</p>
              <p className="text-lg font-bold text-foreground">
                {formatCurrency(data[data.length - 1]?.totalValuation || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PortfolioOperationsHub = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [portfolioCompanies, setPortfolioCompanies] = useState([]);
  const [portfolioInitiatives, setPortfolioInitiatives] = useState([]);
  const [valueCreationOpportunities, setValueCreationOpportunities] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState(() => loadView('default', defaultCompanyFilter));
  const [savedViewKey] = useState('default');
  const [selection, setSelection] = useState(new Set());
  const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
  const [showAddInitiativeModal, setShowAddInitiativeModal] = useState(false);
  const [companyDetail, setCompanyDetail] = useState(null);
  const [companyConfig, setCompanyConfig] = useState(null);
  const [companyAnalytics, setCompanyAnalytics] = useState(null);

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    try {
      setLoading(true);
      
      const [companies, initiatives, opportunities, dashboard] = await Promise.all([
        portfolioOperationsService.getAllPortfolioCompanies(),
        portfolioOperationsService.getAllPortfolioInitiatives(),
        portfolioOperationsService.getAllValueCreationOpportunities(),
        portfolioOperationsService.getDashboardData()
      ]);

      setPortfolioCompanies(companies);
      setPortfolioInitiatives(initiatives);
      setValueCreationOpportunities(opportunities);
      setDashboardData(dashboard);
    } catch (error) {
      console.error('Error loading portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const getPerformanceColor = (score) => {
    if (score >= 90) return 'text-success';
    if (score >= 75) return 'text-primary';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const getPerformanceBgColor = (score) => {
    if (score >= 90) return 'bg-success/10';
    if (score >= 75) return 'bg-primary/10';
    if (score >= 60) return 'bg-warning/10';
    return 'bg-destructive/10';
  };

  const filteredCompanies = useMemo(() => applyCompanyFilters(portfolioCompanies, { ...selectedFilters, text: searchQuery }), [portfolioCompanies, selectedFilters, searchQuery]);

  useEffect(() => { persistView(savedViewKey, { ...selectedFilters, text: searchQuery }); }, [selectedFilters, searchQuery, savedViewKey]);

  const insights = useMemo(() => buildInsights(portfolioCompanies), [portfolioCompanies]);

  const toggleSelect = (id) => {
    const next = new Set(selection);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelection(next);
  };
  const toggleSelectAll = (checked) => {
    setSelection(new Set(checked ? filteredCompanies.map(c => c.id) : []));
  };
  const runBulk = (action) => {
    const ids = [...selection];
    if (!ids.length) return;
    console.log('Bulk', action, ids);
  };
  const exportCSV = () => {
    const rows = filteredCompanies.map(c => ({ id: c.id, name: c.company_name, industry: c.industry, sector: c.sector, stage: c.current_stage, performance: c.performance_score }));
    const csv = toCSV(rows, ['id','name','industry','sector','stage','performance']);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'portfolio_companies.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const handleAddCompany = async (companyData) => {
    try {
      const newCompany = await portfolioOperationsService.createPortfolioCompany(companyData);
      setPortfolioCompanies(prev => [...prev, newCompany]);
      setShowAddCompanyModal(false);
    } catch (error) {
      console.error('Error adding company:', error);
      alert('Failed to add company. Please try again.');
    }
  };

  // Add lightweight modal components for company actions
  const CompanyDetailModal = ({ company, onClose }) => {
    if (!company) return null;
    return (
      <Modal isOpen={!!company} onClose={onClose} title={`${company.company_name} — Details`}>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div><span className="text-muted-foreground">Industry:</span> <span className="font-medium">{company.industry}</span></div>
            <div><span className="text-muted-foreground">Sector:</span> <span className="font-medium">{company.sector}</span></div>
            <div><span className="text-muted-foreground">Investment:</span> <span className="font-medium">${(company.investment_amount||0).toLocaleString()}</span></div>
            <div><span className="text-muted-foreground">Ownership:</span> <span className="font-medium">{company.ownership_percentage}%</span></div>
            <div><span className="text-muted-foreground">Current Value:</span> <span className="font-medium">${(company.current_valuation||0).toLocaleString()}</span></div>
            <div><span className="text-muted-foreground">Multiple:</span> <span className="font-medium">{company.getCurrentMultiple?.()||'-'}x</span></div>
          </div>
        </div>
      </Modal>
    );
  };

  const CompanyConfigModal = ({ company, onSave, onClose }) => {
    const [form, setForm] = React.useState(()=>({
      performance_score: company?.performance_score||75,
      current_stage: company?.current_stage||'integration'
    }));
    if (!company) return null;
    const handleSave = () => {
      try {
        const key = `portfolio:company:${company.id}`;
        const next = { ...company, ...form };
        localStorage.setItem(key, JSON.stringify(next));
        onSave?.(next);
      } catch {}
      onClose?.();
    };
    return (
      <Modal isOpen={!!company} onClose={onClose} title={`Configure ${company.company_name}`}>
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="text-muted-foreground">Performance Score</span>
            <input type="number" min={0} max={100} value={form.performance_score} onChange={e=>setForm(f=>({...f, performance_score:+e.target.value}))} className="mt-1 w-full border rounded px-3 py-2" />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Stage</span>
            <select value={form.current_stage} onChange={e=>setForm(f=>({...f, current_stage:e.target.value}))} className="mt-1 w-full border rounded px-3 py-2">
              {Object.keys(PORTFOLIO_STAGE_CONFIG).map(k=> (
                <option key={k} value={k}>{PORTFOLIO_STAGE_CONFIG[k].name}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end space-x-2">
            <button className="px-3 py-2 border rounded" onClick={onClose}>Cancel</button>
            <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={handleSave}>Save</button>
          </div>
        </div>
      </Modal>
    );
  };

  const CompanyAnalyticsModal = ({ company, onClose }) => {
    if (!company) return null;
    const kpis = [
      { label: 'Performance Score', value: company.performance_score },
      { label: 'Ownership', value: `${company.ownership_percentage}%` },
      { label: 'Current Value', value: `$${(company.current_valuation||0).toLocaleString()}` },
      { label: 'Multiple', value: `${company.getCurrentMultiple?.()||'-'}x` },
      { label: 'Days in Stage', value: company.getDaysInStage?.() }
    ];
    return (
      <Modal isOpen={!!company} onClose={onClose} title={`${company.company_name} — Analytics`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {kpis.map(k=> (
            <div key={k.label} className="p-3 rounded border bg-muted/50">
              <div className="text-xs text-muted-foreground">{k.label}</div>
              <div className="text-lg font-semibold">{k.value}</div>
            </div>
          ))}
        </div>
      </Modal>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading Portfolio Operations Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <PageToolbar
        title="Portfolio Operations Hub"
        subtitle="Comprehensive portfolio management and performance tracking"
        primaryActions={[
          { key: 'add-company', label: 'Add Company', icon: 'Plus', onClick: () => setShowAddCompanyModal(true) },
          { key: 'export', label: 'Export CSV', icon: 'Download', onClick: exportCSV },
        ]}
        secondaryActions={[
          { key: 'bulk-flag', label: 'Bulk: Flag At-Risk', icon: 'AlertTriangle', onClick: () => runBulk('flag'), disabled: selection.size === 0 },
          { key: 'bulk-stage', label: 'Bulk: Set Stage', icon: 'Target', onClick: () => runBulk('stage'), disabled: selection.size === 0 },
        ]}
        rightNode={
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-card border border-border rounded">
            <Icon name="Brain" size={14} className="text-primary" />
            <span className="text-sm text-foreground">
              {insights.riskLevel === 'high' ? 'High Risk' : insights.riskLevel === 'medium' ? 'Medium Risk' : 'All Good'}
            </span>
          </div>
        }
      />
      {/* Breadcrumb in padded container under toolbar */}
      <div className="px-4 md:px-6 pt-4">
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
            { label: 'Portfolio Operations Hub', path: '/portfolio-operations-hub', active: true }
          ]}
          className="mt-1"
        />
      </div>

      {/* Quiet summary band */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Total Companies</div>
                <div className="text-2xl font-semibold">{portfolioCompanies?.length || 0}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Active Initiatives</div>
                <div className="text-2xl font-semibold">
                  {portfolioInitiatives?.filter(i => i.status === 'in_progress')?.length || 0}
                </div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Opportunities</div>
                <div className="text-2xl font-semibold">{valueCreationOpportunities?.length || 0}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Avg Performance</div>
                <div className="text-2xl font-semibold">
                  {dashboardData?.portfolio_overview?.average_performance_score ?? '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="flex space-x-8 border-b border-border -mx-2">
              {[
                { id: 'overview', label: 'Portfolio Overview', icon: BarChart3 },
                { id: 'companies', label: 'Portfolio Companies', icon: Building2 },
                { id: 'initiatives', label: 'Strategic Initiatives', icon: Target },
                { id: 'opportunities', label: 'Value Creation', icon: Lightbulb },
                { id: 'medispa', label: 'Medispa Portfolio', icon: Stethoscope },
                { id: 'analytics', label: 'Performance Analytics', icon: TrendingUp }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="px-4 md:px-6 mt-6">
        <div className="surface">
          <div className="rhythm-card">
            {activeTab === 'overview' && (
              <PortfolioOverview 
                dashboardData={dashboardData} 
                companies={portfolioCompanies}
                initiatives={portfolioInitiatives}
                opportunities={valueCreationOpportunities}
                formatCurrency={formatCurrency}
                formatPercentage={formatPercentage}
                getPerformanceColor={getPerformanceColor}
              />
            )}

            {activeTab === 'companies' && (
              <PortfolioCompaniesView
                companies={filteredCompanies}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
                formatCurrency={formatCurrency}
                formatPercentage={formatPercentage}
                getPerformanceColor={getPerformanceColor}
                getPerformanceBgColor={getPerformanceBgColor}
                selection={selection}
                onToggleSelect={toggleSelect}
                onToggleSelectAll={toggleSelectAll}
                onViewDetails={setCompanyDetail}
                onOpenConfig={setCompanyConfig}
                onOpenAnalytics={setCompanyAnalytics}
              />
            )}

            {activeTab === 'initiatives' && (
              <PortfolioInitiativesView
                initiatives={portfolioInitiatives}
                companies={portfolioCompanies}
                formatCurrency={formatCurrency}
                formatPercentage={formatPercentage}
                onNewInitiative={() => setShowAddInitiativeModal(true)}
              />
            )}

            {activeTab === 'opportunities' && (
              <ValueCreationView
                opportunities={valueCreationOpportunities}
                companies={portfolioCompanies}
                formatCurrency={formatCurrency}
                formatPercentage={formatPercentage}
              />
            )}

            {activeTab === 'medispa' && (
              <MedispaPortfolioDashboard />
            )}

            {activeTab === 'analytics' && (
              <PerformanceAnalyticsView
                dashboardData={dashboardData}
                companies={portfolioCompanies}
                formatCurrency={formatCurrency}
                formatPercentage={formatPercentage}
                getPerformanceColor={getPerformanceColor}
              />
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Toolbar */}
      <QuickActionToolbar context="portfolio-operations" />
      {/* Add Company Modal */}
      <AddCompanyModal
        isOpen={showAddCompanyModal}
        onClose={() => setShowAddCompanyModal(false)}
        onSubmit={handleAddCompany}
      />
      {/* Add Initiative Modal */}
      <AddInitiativeModal
        isOpen={showAddInitiativeModal}
        onClose={() => setShowAddInitiativeModal(false)}
        companies={portfolioCompanies}
        onSubmit={(data) => {
          // append to local initiatives list
          const newItem = {
            id: `init_${Date.now()}`,
            title: data.title,
            description: data.description,
            category: data.category || 'general',
            priority: data.priority,
            portfolio_companies: data.portfolio_companies || [],
            lead_sponsor: data.lead_sponsor || 'Operating Partner',
            target_completion: data.target_completion || null,
            status: data.status,
            progress_percentage: data.progress_percentage ?? 0,
            expected_value: data.expected_value || 0,
            budget_allocated: data.budget_allocated || 0,
            budget_spent: data.budget_spent || 0,
            isOverdue: () => false,
            getBudgetUtilization: function () {
              if (!this.budget_allocated) return 0;
              return Math.min(100, Math.round((this.budget_spent / this.budget_allocated) * 100));
            }
          };
          setPortfolioInitiatives((prev) => [newItem, ...prev]);
          setShowAddInitiativeModal(false);
        }}
      />
      {/* Company Detail Modal */}
      {companyDetail && (
        <Modal 
          title="Company Details" 
          onClose={() => setCompanyDetail(null)}
          isOpen={true}
        >
          <CompanyDetail 
            company={companyDetail} 
            formatCurrency={formatCurrency} 
            formatPercentage={formatPercentage} 
          />
        </Modal>
      )}
      {/* Company Configuration Modal */}
      {companyConfig && (
        <Modal 
          title="Configure Company" 
          onClose={() => setCompanyConfig(null)}
          isOpen={true}
        >
          <CompanyConfig 
            company={companyConfig} 
            onSave={(data) => {
              // find and update the company in the list
              setPortfolioCompanies((prev) => 
                prev.map(c => c.id === companyConfig.id ? { ...c, ...data } : c)
              );
              setCompanyConfig(null);
            }}
          />
        </Modal>
      )}
      {/* Company Analytics Modal */}
      {companyAnalytics && (
        <Modal 
          title="Performance Analytics" 
          onClose={() => setCompanyAnalytics(null)}
          size="lg"
          isOpen={true}
        >
          <CompanyAnalytics company={companyAnalytics} />
        </Modal>
      )}
    </div>
  );
};

// Portfolio Overview Component
const PortfolioOverview = ({ dashboardData, companies, initiatives, opportunities, formatCurrency, formatPercentage, getPerformanceColor }) => {
  if (!dashboardData) return null;

  const { portfolio_overview, key_alerts, recent_activities } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Portfolio Value</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(portfolio_overview.total_valuation)}
              </p>
            </div>
            <div className="bg-success/10 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-success" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-success">+12.5% from last quarter</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Performance</p>
              <p className={`text-2xl font-bold ${getPerformanceColor(portfolio_overview.average_performance_score)}`}>
                {portfolio_overview.average_performance_score}
              </p>
            </div>
            <div className="bg-primary/10 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Star className="h-4 w-4 text-yellow-500 mr-1" />
            <span className="text-muted-foreground">Performance Score</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Companies</p>
              <p className="text-2xl font-bold text-foreground">{portfolio_overview.total_companies}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Activity className="h-4 w-4 text-blue-500 mr-1" />
            <span className="text-muted-foreground">Across {Object.keys(portfolio_overview.industry_performance).length} industries</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Value Pipeline</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(portfolio_overview.value_creation_summary.total_estimated_value)}
              </p>
            </div>
            <div className="bg-warning/10 p-3 rounded-lg">
              <Lightbulb className="h-6 w-6 text-warning" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Target className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-muted-foreground">{portfolio_overview.value_creation_summary.total_opportunities} opportunities</span>
          </div>
        </div>
      </div>

      {/* Performance Distribution and Stage Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Performance Distribution</h3>
          <div className="space-y-3">
            {Object.entries(portfolio_overview.performance_distribution).map(([level, count]) => (
              <div key={level} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    level === 'excellent' ? 'bg-success/50' :
                    level === 'good' ? 'bg-primary/50' :
                    level === 'average' ? 'bg-warning/50' : 'bg-destructive/50'
                  }`}></div>
                  <span className="text-sm font-medium text-foreground capitalize">{level}</span>
                </div>
                <span className="text-sm text-foreground font-semibold">{count} companies</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Portfolio Stage Distribution</h3>
          <div className="space-y-3">
            {Object.entries(portfolio_overview.stage_distribution).map(([stage, count]) => {
              const stageConfig = PORTFOLIO_STAGE_CONFIG[stage];
              return (
                <div key={stage} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: stageConfig?.color }}
                    ></div>
                    <span className="text-sm font-medium text-foreground">{stageConfig?.name}</span>
                  </div>
                  <span className="text-sm text-foreground font-semibold">{count} companies</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activities and Key Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activities</h3>
          <div className="space-y-4">
            {recent_activities?.slice(0, 5).map((activity, index) => (
              <div key={activity.id || index} className="flex items-start space-x-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.priority === 'high' ? 'bg-destructive/50' :
                  activity.priority === 'medium' ? 'bg-warning/50' : 'bg-success/50'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Key Alerts</h3>
          <div className="space-y-4">
            {key_alerts?.slice(0, 5).map((alert, index) => (
              <div key={alert.id || index} className="flex items-start space-x-3">
                <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                  alert.severity === 'high' ? 'text-red-500' :
                  alert.severity === 'medium' ? 'text-yellow-500' : 'text-blue-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{alert.title}</p>
                  <p className="text-sm text-muted-foreground">{alert.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Portfolio Companies View Component
const PortfolioCompaniesView = ({ 
  companies, 
  searchQuery, 
  setSearchQuery, 
  selectedFilters, 
  setSelectedFilters,
  formatCurrency,
  formatPercentage,
  getPerformanceColor,
  getPerformanceBgColor,
  selection,
  onToggleSelect,
  onToggleSelectAll,
  onViewDetails,
  onOpenConfig,
  onOpenAnalytics,
}) => {
  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" onChange={(e)=> onToggleSelectAll(e.target.checked)} /> Select all
            </label>
            <select
              value={selectedFilters.stage}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, stage: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Stages</option>
              {Object.entries(PORTFOLIO_STAGE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
            <select
              value={selectedFilters.performance}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, performance: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Performance</option>
              <option value="excellent">Excellent (90+)</option>
              <option value="good">Good (75-89)</option>
              <option value="average">Average (60-74)</option>
              <option value="poor">Poor (&lt;60)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {companies.map(company => (
          <div key={company.id} className="bg-white rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">{company.company_name}</h3>
                  <p className="text-sm text-muted-foreground">{company.sector} • {company.industry}</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs text-muted-foreground flex items-center gap-2">
                    <input type="checkbox" checked={selection.has(company.id)} onChange={()=> onToggleSelect(company.id)} />
                    Select
                  </label>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${getPerformanceBgColor(company.performance_score)} ${getPerformanceColor(company.performance_score)}`}>
                    {company.performance_score} Score
                  </div>
                </div>
              </div>

              {/* Stage and Timeline */}
              <div className="mb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PORTFOLIO_STAGE_CONFIG[company.current_stage]?.color }}
                  ></div>
                  <span className="text-sm font-medium text-foreground">
                    {PORTFOLIO_STAGE_CONFIG[company.current_stage]?.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({company.getDaysInStage()} days)
                  </span>
                </div>
                {company.isStageOverdue() && (
                  <div className="flex items-center space-x-1 text-destructive">
                    <Clock className="h-3 w-3" />
                    <span className="text-xs">Stage overdue</span>
                  </div>
                )}
              </div>

              {/* Financial Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Investment</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(company.investment_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Current Value</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(company.current_valuation)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ownership</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatPercentage(company.ownership_percentage)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Multiple</p>
                  <p className="text-sm font-semibold text-foreground">
                    {company.getCurrentMultiple().toFixed(1)}x
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button onClick={()=> onViewDetails(company)} className="text-primary hover:text-primary text-sm font-medium">
                  View Details
                </button>
                <div className="flex items-center space-x-2">
                  <button onClick={()=> onOpenConfig(company)} className="p-1 text-gray-400 hover:text-muted-foreground">
                    <Settings className="h-4 w-4" />
                  </button>
                  <button onClick={()=> onOpenAnalytics(company)} className="p-1 text-gray-400 hover:text-muted-foreground">
                    <BarChart3 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {companies.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No companies found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
};

// Portfolio Initiatives View Component
const PortfolioInitiativesView = ({ initiatives, companies, formatCurrency, formatPercentage, onNewInitiative }) => {
  return (
    <div className="space-y-6">
      {/* Initiatives Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Strategic Initiatives</h2>
            <p className="text-muted-foreground">Cross-portfolio strategic initiatives and progress tracking</p>
          </div>
          <button onClick={onNewInitiative} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>New Initiative</span>
          </button>
        </div>
      </div>

      {/* Initiatives List */}
      <div className="space-y-4">
        {initiatives.map(initiative => (
          <div key={initiative.id} className="bg-white rounded-lg shadow-sm border border-border">
            <div className="p-6">
              {/* Initiative Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-foreground">{initiative.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      initiative.priority === 'high' ? 'bg-destructive/10 text-red-800' :
                      initiative.priority === 'medium' ? 'bg-warning/10 text-yellow-800' :
                      'bg-success/10 text-green-800'
                    }`}>
                      {initiative.priority} priority
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      initiative.status === 'completed' ? 'bg-success/10 text-green-800' :
                      initiative.status === 'in_progress' ? 'bg-primary/10 text-blue-800' :
                      'bg-muted text-foreground'
                    }`}>
                      {initiative.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-3">{initiative.description}</p>
                  
                  {/* Portfolio Companies */}
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-sm font-medium text-foreground">Portfolio Companies:</span>
                    <div className="flex space-x-2">
                      {initiative.portfolio_companies.map(companyId => {
                        const company = companies.find(c => c.id === companyId);
                        return company ? (
                          <span key={companyId} className="px-2 py-1 bg-primary/5 text-primary text-xs rounded">
                            {company.company_name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Progress</span>
                  <span className="text-sm text-foreground">{initiative.progress_percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${initiative.progress_percentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Financial Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Expected Value</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(initiative.expected_value)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Budget Allocated</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(initiative.budget_allocated)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Budget Spent</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(initiative.budget_spent)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Budget Utilization</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatPercentage(initiative.getBudgetUtilization())}
                  </p>
                </div>
              </div>

              {/* Timeline and Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Target: {initiative.target_completion ? 
                        new Date(initiative.target_completion).toLocaleDateString() : 
                        'Not set'
                      }
                    </span>
                  </div>
                  {initiative.isOverdue() && (
                    <div className="flex items-center space-x-1 text-destructive">
                      <AlertCircle className="h-4 w-4" />
                      <span>Overdue</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-primary hover:text-primary text-sm font-medium">
                    Update Progress
                  </button>
                  <button className="text-primary hover:text-primary text-sm font-medium">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {initiatives.length === 0 && (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No initiatives found</h3>
          <p className="text-muted-foreground">Create your first strategic initiative to get started.</p>
        </div>
      )}
    </div>
  );
};

// Value Creation View Component
const ValueCreationView = ({ opportunities, companies, formatCurrency, formatPercentage }) => {
  return (
    <div className="space-y-6">
      {/* Value Creation Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Value Creation Opportunities</h2>
            <p className="text-muted-foreground">Identify and track value creation initiatives across the portfolio</p>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>New Opportunity</span>
          </button>
        </div>
      </div>

      {/* Value Creation Summary */}
      {/* Value Creation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center space-x-3">
            <div className="bg-success/10 p-2 rounded-lg">
              <DollarSign className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Pipeline Value</p>
              <p className="text-xl font-bold text-foreground">
                {formatCurrency(opportunities.reduce((sum, o) => sum + o.estimated_value, 0))}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center space-x-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Opportunities</p>
              <p className="text-xl font-bold text-foreground">
                {opportunities.filter(o => o.status === 'in_progress').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Award className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Realized Value</p>
              <p className="text-xl font-bold text-foreground">
                {formatCurrency(opportunities.reduce((sum, o) => sum + o.realized_value, 0))}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Opportunities List */}
      <div className="space-y-4">
        {opportunities.map(opportunity => {
          const company = companies.find(c => c.id === opportunity.portfolio_company_id);
          
          return (
            <div key={opportunity.id} className="bg-white rounded-lg shadow-sm border border-border">
              <div className="p-6">
                {/* Opportunity Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">{opportunity.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        opportunity.priority === 'high' ? 'bg-destructive/10 text-red-800' :
                        opportunity.priority === 'medium' ? 'bg-warning/10 text-yellow-800' :
                        'bg-success/10 text-green-800'
                      }`}>
                        {opportunity.priority} priority
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        opportunity.status === 'completed' ? 'bg-success/10 text-green-800' :
                        opportunity.status === 'in_progress' ? 'bg-primary/10 text-blue-800' :
                        'bg-muted text-foreground'
                      }`}>
                        {opportunity.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-2">{opportunity.description}</p>
                    
                    {company && (
                      <div className="flex items-center space-x-2">
                        <Building2 className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-muted-foreground">{company.company_name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar for In-Progress Opportunities */}
                {opportunity.status === 'in_progress' && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Implementation Progress</span>
                      <span className="text-sm text-foreground">{opportunity.getImplementationProgress()}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${opportunity.getImplementationProgress()}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Financial Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Estimated Value</p>
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(opportunity.estimated_value)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Realized Value</p>
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(opportunity.realized_value)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Payback Period</p>
                    <p className="text-sm font-semibold text-foreground">
                      {opportunity.payback_period} months
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Confidence Level</p>
                    <p className="text-sm font-semibold text-foreground capitalize">
                      {opportunity.confidence_level}
                    </p>
                  </div>
                </div>

                {/* Timeline and Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Timeline: {opportunity.implementation_timeline} days</span>
                    </div>
                    {opportunity.isOverdue() && (
                      <div className="flex items-center space-x-1 text-destructive">
                        <AlertCircle className="h-4 w-4" />
                        <span>Overdue</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {opportunity.status === 'identified' && (
                      <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                        Start Implementation
                      </button>
                    )}
                    <button className="text-primary hover:text-primary text-sm font-medium">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {opportunities.length === 0 && (
        <div className="text-center py-12">
          <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No opportunities found</h3>
          <p className="text-muted-foreground">Start identifying value creation opportunities across your portfolio.</p>
        </div>
      )}
    </div>
  );
};

// Performance Analytics View Component
const PerformanceAnalyticsView = ({ dashboardData, companies, formatCurrency, formatPercentage, getPerformanceColor, showAddCompanyModal, handleAddCompany }) => {
  if (!dashboardData) return null;

  const { portfolio_overview } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Performance Analytics</h2>
            <p className="text-muted-foreground">Comprehensive performance analysis and insights</p>
          </div>
        </div>
      </div>

      {/* Performance Trends */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Portfolio Performance Trends</h3>
        <PortfolioPerformanceTrendsChart 
          companies={companies}
          formatCurrency={formatCurrency}
          getPerformanceColor={getPerformanceColor}
        />
      </div>

      {/* Industry Performance Breakdown */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Industry Performance Breakdown</h3>
        <div className="space-y-4">
          {Object.entries(portfolio_overview.industry_performance).map(([industry, performance]) => (
            <div key={industry} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-foreground">{industry}</h4>
                <span className={`text-sm font-semibold ${getPerformanceColor(performance.average_performance)}`}>
                  {performance.average_performance} avg score
                </span>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Companies</p>
                  <p className="text-sm font-semibold text-foreground">{performance.company_count}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Investment</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(performance.total_investment)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Valuation</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(performance.total_valuation)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Avg Multiple</p>
                  <p className="text-sm font-semibold text-foreground">
                    {performance.average_multiple.toFixed(1)}x
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Analysis */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Risk Analysis</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(portfolio_overview.risk_overview).map(([riskType, count]) => (
            <div key={riskType} className="text-center p-4 border border-border rounded-lg">
              <div className="text-2xl font-bold text-foreground mb-1">{count}</div>
              <div className="text-sm text-muted-foreground capitalize">
                {riskType.replace('_', ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Add Company Modal Component
const AddCompanyModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    company_name: '',
    industry: '',
    sector: '',
    subsector: '',
    investment_amount: '',
    ownership_percentage: '',
    current_valuation: '',
    current_stage: 'integration'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert string numbers to numbers
    const processedData = {
      ...formData,
      investment_amount: formData.investment_amount ? parseFloat(formData.investment_amount) : 0,
      ownership_percentage: formData.ownership_percentage ? parseFloat(formData.ownership_percentage) : 0,
      current_valuation: formData.current_valuation ? parseFloat(formData.current_valuation) : 0,
    };
    
    onSubmit(processedData);
    
    // Reset form
    setFormData({
      company_name: '',
      industry: '',
      sector: '',
      subsector: '',
      investment_amount: '',
      ownership_percentage: '',
      current_valuation: '',
      current_stage: 'integration'
    });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Add Portfolio Company</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-muted-foreground transition-colors"
            >
              ×
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Company Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={formData.company_name}
                onChange={(e) => handleChange('company_name', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter company name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Industry *
              </label>
              <select
                required
                value={formData.industry}
                onChange={(e) => handleChange('industry', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select industry</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Financial Services">Financial Services</option>
                <option value="Consumer">Consumer</option>
                <option value="Industrial">Industrial</option>
                <option value="Energy">Energy</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Sector
              </label>
              <input
                type="text"
                value={formData.sector}
                onChange={(e) => handleChange('sector', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Software, Fintech, etc."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Subsector
              </label>
              <input
                type="text"
                value={formData.subsector}
                onChange={(e) => handleChange('subsector', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Enterprise SaaS, B2B Payments, etc."
              />
            </div>
          </div>

          {/* Investment Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Investment Amount ($)
              </label>
              <input
                type="number"
                value={formData.investment_amount}
                onChange={(e) => handleChange('investment_amount', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="25000000"
                min="0"
                step="1000"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Ownership (%)
              </label>
              <input
                type="number"
                value={formData.ownership_percentage}
                onChange={(e) => handleChange('ownership_percentage', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="65"
                min="0"
                max="100"
                step="0.1"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Current Valuation ($)
              </label>
              <input
                type="number"
                value={formData.current_valuation}
                onChange={(e) => handleChange('current_valuation', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="45000000"
                min="0"
                step="1000"
              />
            </div>
          </div>

          {/* Current Stage */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Current Stage
            </label>
            <select
              value={formData.current_stage}
              onChange={(e) => handleChange('current_stage', e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="integration">Integration</option>
              <option value="stabilization">Stabilization</option>
              <option value="optimization">Optimization</option>
              <option value="growth">Growth</option>
              <option value="exit_prep">Exit Preparation</option>
            </select>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-foreground bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Company
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Modal Component for Company Details, Config, and Analytics
const CompanyDetail = ({ company, formatCurrency, formatPercentage }) => (
  <div className="p-6 space-y-6">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-sm text-muted-foreground">Sector</p>
        <p className="font-medium">{company.sector}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Industry</p>
        <p className="font-medium">{company.industry}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Investment Amount</p>
        <p className="font-medium">{formatCurrency(company.investment_amount)}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Current Valuation</p>
        <p className="font-medium">{formatCurrency(company.current_valuation)}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Ownership</p>
        <p className="font-medium">{formatPercentage(company.ownership_percentage)}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Multiple</p>
        <p className="font-medium">{company.getCurrentMultiple()}x</p>
      </div>
    </div>
  </div>
);

const CompanyConfig = ({ company, onSave }) => {
  const [stage, setStage] = useState(company.current_stage);
  const [performance, setPerformance] = useState(company.performance_score);
  
  return (
    <div className="p-6 space-y-4">
      <div>
        <label className="block text-sm">
          <span className="text-muted-foreground">Performance Score</span>
          <input type="number" min={0} max={100} value={performance} onChange={e=>setPerformance(Number(e.target.value))} className="mt-1 w-full border rounded px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">Stage</span>
          <select value={stage} onChange={e=>setStage(e.target.value)} className="mt-1 w-full border rounded px-3 py-2">
            {Object.keys(PORTFOLIO_STAGE_CONFIG).map(k=> (
              <option key={k} value={k}>{PORTFOLIO_STAGE_CONFIG[k].name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex justify-end space-x-2">
        <button className="px-3 py-2 border rounded" onClick={() => {}}>Cancel</button>
        <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={() => onSave({ current_stage: stage, performance_score: performance })}>Save</button>
      </div>
    </div>
  );
};

const CompanyAnalytics = ({ company }) => {
  const daysInStage = company.getDaysInStage();
  const currentStage = PORTFOLIO_STAGE_CONFIG[company.current_stage];
  const performanceColor = company.performance_score >= 90 ? 'text-success' : 
                          company.performance_score >= 75 ? 'text-primary' : 
                          company.performance_score >= 60 ? 'text-warning' : 'text-destructive';
  const multiple = company.current_valuation / company.investment_amount;
  
  return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-muted/50 p-4 rounded">
          <p className="text-sm text-muted-foreground">Days in Current Stage</p>
          <p className="text-xl font-bold">{daysInStage}</p>
          <p className="text-sm text-muted-foreground">{currentStage?.name}</p>
        </div>
        <div className="bg-muted/50 p-4 rounded">
          <p className="text-sm text-muted-foreground">Performance Score</p>
          <p className={`text-xl font-bold ${performanceColor}`}>{company.performance_score}</p>
        </div>
        <div className="bg-muted/50 p-4 rounded">
          <p className="text-sm text-muted-foreground">Current Multiple</p>
          <p className="text-xl font-bold">{multiple.toFixed(1)}x</p>
        </div>
        <div className="bg-muted/50 p-4 rounded">
          <p className="text-sm text-muted-foreground">Value Created</p>
          <p className="text-xl font-bold">${((company.current_valuation - company.investment_amount) / 1000000).toFixed(1)}M</p>
        </div>
      </div>
    </div>
  );
};

export default PortfolioOperationsHub;

// Add Initiative Modal Component
const AddInitiativeModal = ({ isOpen, onClose, onSubmit, companies }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    priority: 'medium',
    status: 'in_progress',
    target_completion: '',
    expected_value: '',
    budget_allocated: '',
    budget_spent: '',
    progress_percentage: 0,
    portfolio_companies: []
  });

  if (!isOpen) return null;

  const handleChange = (field, value) => setFormData((p) => ({ ...p, [field]: value }));

  const handleCompanyToggle = (id) => {
    setFormData((p) => {
      const set = new Set(p.portfolio_companies);
      set.has(id) ? set.delete(id) : set.add(id);
      return { ...p, portfolio_companies: Array.from(set) };
    });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert('Title is required');
    if (!formData.priority) return alert('Priority is required');
    if (!formData.status) return alert('Status is required');

    const processed = {
      ...formData,
      expected_value: formData.expected_value ? parseFloat(formData.expected_value) : 0,
      budget_allocated: formData.budget_allocated ? parseFloat(formData.budget_allocated) : 0,
      budget_spent: formData.budget_spent ? parseFloat(formData.budget_spent) : 0,
      target_completion: formData.target_completion ? new Date(formData.target_completion).toISOString() : null,
      progress_percentage: Math.max(0, Math.min(100, Number(formData.progress_percentage) || 0))
    };
    onSubmit(processed);
    // reset
    setFormData({
      title: '',
      description: '',
      category: 'general',
      priority: 'medium',
      status: 'in_progress',
      target_completion: '',
      expected_value: '',
      budget_allocated: '',
      budget_spent: '',
      progress_percentage: 0,
      portfolio_companies: []
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">New Strategic Initiative</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-muted-foreground">×</button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                required
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Digital Transformation Program"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Priority *</label>
              <select
                value={formData.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows="3"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description of the initiative"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Status *</label>
              <select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="in_progress">In progress</option>
                <option value="identified">Identified</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Target Completion</label>
              <input
                type="date"
                value={formData.target_completion}
                onChange={(e) => handleChange('target_completion', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Expected Value ($)</label>
              <input
                type="number"
                value={formData.expected_value}
                onChange={(e) => handleChange('expected_value', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Budget Allocated ($)</label>
              <input
                type="number"
                value={formData.budget_allocated}
                onChange={(e) => handleChange('budget_allocated', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Budget Spent ($)</label>
              <input
                type="number"
                value={formData.budget_spent}
                onChange={(e) => handleChange('budget_spent', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0"
                step="1000"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Progress (%)</label>
            <input
              type="number"
              value={formData.progress_percentage}
              onChange={(e) => handleChange('progress_percentage', e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="0"
              max="100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Portfolio Companies</label>
            <div className="border border-border rounded-lg p-3 max-h-40 overflow-y-auto">
              {companies.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm py-1">
                  <input
                    type="checkbox"
                    checked={formData.portfolio_companies.includes(c.id)}
                    onChange={() => handleCompanyToggle(c.id)}
                  />
                  <span>{c.company_name}</span>
                </label>
              ))}
              {companies.length === 0 && <div className="text-sm text-muted-foreground">No companies available</div>}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={onClose} className="px-4 py-2 text-foreground bg-gray-200 rounded-lg hover:bg-gray-300">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Create Initiative
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

