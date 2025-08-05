import React, { useState } from 'react';
import { 
  Search, 
  Download, 
  Eye, 
  Star, 
  Calendar,
  Building2,
  TrendingUp,
  PieChart,
  FileText,
  Users,
  Briefcase
} from 'lucide-react';

/**
 * Enhanced Template Library for Financial Model Builder
 * Provides comprehensive templates for various industries and use cases
 */
const EnhancedTemplateLibrary = ({ onSelectTemplate, isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedComplexity, setSelectedComplexity] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [previewTemplate, setPreviewTemplate] = useState(null);

  // Enhanced template data with comprehensive coverage
  const templateLibrary = [
    // Private Equity Templates
    {
      id: 'lbo-model-advanced',
      name: 'Leveraged Buyout Model (Advanced)',
      description: 'Comprehensive LBO model with debt capacity analysis, returns calculation, and sensitivity testing',
      category: 'private_equity',
      industry: 'general',
      complexity: 'advanced',
      popularity: 95,
      lastUpdated: '2024-01-15',
      author: 'CPP DealLab',
      downloadCount: 2847,
      rating: 4.9,
      features: [
        'Sources & Uses analysis',
        'Debt capacity modeling',
        'Returns calculation (IRR/MOIC)',
        'Management rollover scenarios',
        'Exit multiple sensitivity',
        'Credit metrics tracking'
      ],
      previewData: {
        worksheets: ['Summary', 'Assumptions', 'Operating Model', 'Debt Schedule', 'Returns Analysis'],
        keyMetrics: ['IRR: 22.3%', 'MOIC: 2.8x', 'Debt/EBITDA: 4.5x'],
        charts: ['Waterfall Analysis', 'Sensitivity Matrix', 'Debt Paydown Schedule']
      },
      tags: ['LBO', 'private equity', 'debt modeling', 'returns analysis']
    },
    {
      id: 'growth-equity-model',
      name: 'Growth Equity Investment Model',
      description: 'Growth equity model focused on minority investments and growth scenarios',
      category: 'private_equity',
      industry: 'technology',
      complexity: 'intermediate',
      popularity: 78,
      lastUpdated: '2024-01-10',
      author: 'CPP DealLab',
      downloadCount: 1653,
      rating: 4.7,
      features: [
        'Growth scenario modeling',
        'Minority stake calculations',
        'Market penetration analysis',
        'Customer acquisition metrics',
        'Revenue build-up models',
        'Conversion tracking'
      ],
      previewData: {
        worksheets: ['Executive Summary', 'Market Analysis', 'Revenue Model', 'Unit Economics', 'Valuation'],
        keyMetrics: ['Revenue CAGR: 35%', 'LTV/CAC: 3.2x', 'Market Share: 12%'],
        charts: ['Customer Growth', 'Revenue Breakdown', 'Market Sizing']
      },
      tags: ['growth equity', 'technology', 'SaaS', 'unit economics']
    },
    
    // Venture Capital Templates
    {
      id: 'vc-startup-model',
      name: 'Venture Capital Startup Model',
      description: 'Early-stage startup financial model with fundraising scenarios and burn rate analysis',
      category: 'venture_capital',
      industry: 'technology',
      complexity: 'intermediate',
      popularity: 89,
      lastUpdated: '2024-01-20',
      author: 'CPP DealLab',
      downloadCount: 3241,
      rating: 4.8,
      features: [
        'Fundraising scenario planning',
        'Burn rate optimization',
        'Runway calculations',
        'Headcount planning',
        'Product development milestones',
        'Market validation metrics'
      ],
      previewData: {
        worksheets: ['Fundraising Plan', 'P&L Forecast', 'Cash Flow', 'Hiring Plan', 'KPI Dashboard'],
        keyMetrics: ['Runway: 18 months', 'Burn Rate: $85k/month', 'FTE Growth: 25%'],
        charts: ['Cash Runway', 'Revenue Ramp', 'Team Growth']
      },
      tags: ['venture capital', 'startup', 'fundraising', 'burn rate']
    },
    
    // Investment Banking Templates
    {
      id: 'merger-model-complex',
      name: 'Merger & Acquisition Model',
      description: 'Comprehensive M&A model with accretion/dilution analysis and pro forma statements',
      category: 'investment_banking',
      industry: 'general',
      complexity: 'advanced',
      popularity: 92,
      lastUpdated: '2024-01-12',
      author: 'CPP DealLab',
      downloadCount: 2156,
      rating: 4.9,
      features: [
        'Accretion/dilution analysis',
        'Pro forma income statements',
        'Synergy modeling',
        'Purchase price allocation',
        'Integration cost tracking',
        'Regulatory approval timeline'
      ],
      previewData: {
        worksheets: ['Transaction Summary', 'Pro Forma P&L', 'Synergies', 'PPA', 'Integration'],
        keyMetrics: ['EPS Accretion: 8.5%', 'Synergies: $45M', 'Payback: 2.1 years'],
        charts: ['Accretion Timeline', 'Synergy Breakdown', 'Integration Progress']
      },
      tags: ['M&A', 'merger', 'accretion', 'synergies', 'investment banking']
    },
    
    // Real Estate Templates
    {
      id: 'real-estate-development',
      name: 'Real Estate Development Model',
      description: 'Commercial real estate development model with construction timeline and lease-up scenarios',
      category: 'real_estate',
      industry: 'real_estate',
      complexity: 'advanced',
      popularity: 73,
      lastUpdated: '2024-01-08',
      author: 'CPP DealLab',
      downloadCount: 987,
      rating: 4.6,
      features: [
        'Construction timeline modeling',
        'Lease-up scenarios',
        'Development cost tracking',
        'Market rent analysis',
        'Financing structure optimization',
        'Exit scenario analysis'
      ],
      previewData: {
        worksheets: ['Project Summary', 'Construction Schedule', 'Leasing Model', 'Cash Flow', 'Returns'],
        keyMetrics: ['IRR: 18.5%', 'Development Yield: 7.2%', 'Lease-up: 24 months'],
        charts: ['Construction Timeline', 'Leasing Curve', 'Cash Flow Profile']
      },
      tags: ['real estate', 'development', 'construction', 'leasing']
    },
    
    // Industry-Specific Templates
    {
      id: 'saas-business-model',
      name: 'SaaS Business Model',
      description: 'Software-as-a-Service business model with subscription metrics and cohort analysis',
      category: 'operating_model',
      industry: 'technology',
      complexity: 'intermediate',
      popularity: 94,
      lastUpdated: '2024-01-18',
      author: 'CPP DealLab',
      downloadCount: 4156,
      rating: 4.9,
      features: [
        'Subscription revenue modeling',
        'Cohort analysis',
        'Churn rate optimization',
        'Customer lifetime value',
        'Acquisition cost analysis',
        'Product usage metrics'
      ],
      previewData: {
        worksheets: ['ARR Forecast', 'Cohort Analysis', 'Unit Economics', 'Customer Metrics', 'P&L'],
        keyMetrics: ['ARR Growth: 120%', 'Net Churn: -5%', 'LTV/CAC: 4.2x'],
        charts: ['ARR Growth', 'Cohort Retention', 'Unit Economics']
      },
      tags: ['SaaS', 'subscription', 'cohort analysis', 'unit economics']
    },
    
    {
      id: 'healthcare-practice-model',
      name: 'Healthcare Practice Model',
      description: 'Healthcare practice financial model with patient volume analysis and reimbursement tracking',
      category: 'operating_model',
      industry: 'healthcare',
      complexity: 'intermediate',
      popularity: 67,
      lastUpdated: '2024-01-05',
      author: 'CPP DealLab',
      downloadCount: 743,
      rating: 4.5,
      features: [
        'Patient volume forecasting',
        'Reimbursement modeling',
        'Physician productivity tracking',
        'Facility utilization analysis',
        'Regulatory compliance costs',
        'Quality metrics integration'
      ],
      previewData: {
        worksheets: ['Patient Volumes', 'Revenue Model', 'Operating Costs', 'Physician Metrics', 'Quality KPIs'],
        keyMetrics: ['Patient Growth: 15%', 'Utilization: 82%', 'Revenue/Visit: $185'],
        charts: ['Patient Volume Trends', 'Revenue Mix', 'Productivity Metrics']
      },
      tags: ['healthcare', 'medical practice', 'patient volume', 'reimbursement']
    },
    
    // DCF and Valuation Templates
    {
      id: 'dcf-model-comprehensive',
      name: 'Comprehensive DCF Model',
      description: 'Detailed discounted cash flow model with multiple valuation methodologies',
      category: 'valuation',
      industry: 'general',
      complexity: 'advanced',
      popularity: 98,
      lastUpdated: '2024-01-22',
      author: 'CPP DealLab',
      downloadCount: 5423,
      rating: 4.9,
      features: [
        'Three-statement modeling',
        'WACC calculation',
        'Terminal value scenarios',
        'Sensitivity analysis',
        'Comparable company analysis',
        'Monte Carlo simulation'
      ],
      previewData: {
        worksheets: ['Income Statement', 'Balance Sheet', 'Cash Flow', 'DCF Analysis', 'Comps', 'Sensitivity'],
        keyMetrics: ['Enterprise Value: $2.4B', 'Equity Value: $1.8B', 'WACC: 10.2%'],
        charts: ['DCF Bridge', 'Sensitivity Matrix', 'Valuation Summary']
      },
      tags: ['DCF', 'valuation', 'WACC', 'terminal value', 'sensitivity']
    }
  ];

  // Categories and filters
  const categories = [
    { id: 'all', name: 'All Categories', icon: FileText },
    { id: 'private_equity', name: 'Private Equity', icon: Briefcase },
    { id: 'venture_capital', name: 'Venture Capital', icon: TrendingUp },
    { id: 'investment_banking', name: 'Investment Banking', icon: Building2 },
    { id: 'real_estate', name: 'Real Estate', icon: Building2 },
    { id: 'operating_model', name: 'Operating Models', icon: Users },
    { id: 'valuation', name: 'Valuation', icon: PieChart }
  ];

  const industries = [
    { id: 'all', name: 'All Industries' },
    { id: 'general', name: 'General' },
    { id: 'technology', name: 'Technology' },
    { id: 'healthcare', name: 'Healthcare' },
    { id: 'real_estate', name: 'Real Estate' },
    { id: 'financial_services', name: 'Financial Services' },
    { id: 'consumer', name: 'Consumer' },
    { id: 'industrial', name: 'Industrial' }
  ];

  const complexityLevels = [
    { id: 'all', name: 'All Levels' },
    { id: 'basic', name: 'Basic' },
    { id: 'intermediate', name: 'Intermediate' },
    { id: 'advanced', name: 'Advanced' }
  ];

  // Filter and search logic
  const filteredTemplates = templateLibrary.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesIndustry = selectedIndustry === 'all' || template.industry === selectedIndustry;
    const matchesComplexity = selectedComplexity === 'all' || template.complexity === selectedComplexity;
    
    return matchesSearch && matchesCategory && matchesIndustry && matchesComplexity;
  });

  // Sort templates
  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.popularity - a.popularity;
      case 'recent':
        return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      case 'rating':
        return b.rating - a.rating;
      case 'downloads':
        return b.downloadCount - a.downloadCount;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const handleTemplateSelect = (template) => {
    onSelectTemplate?.(template);
    onClose?.();
  };

  const handlePreview = (template) => {
    setPreviewTemplate(template);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl w-full max-w-7xl h-[90vh] shadow-xl flex">
        
        {/* Sidebar - Filters */}
        <div className="w-80 border-r border-gray-200 dark:border-gray-700 p-6 overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Template Library
          </h3>
          
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Category</h4>
            <div className="space-y-2">
              {categories.map(category => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Industry Filter */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Industry</h4>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800"
            >
              {industries.map(industry => (
                <option key={industry.id} value={industry.id}>
                  {industry.name}
                </option>
              ))}
            </select>
          </div>

          {/* Complexity Filter */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Complexity</h4>
            <select
              value={selectedComplexity}
              onChange={(e) => setSelectedComplexity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800"
            >
              {complexityLevels.map(level => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Options */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Sort By</h4>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800"
            >
              <option value="popular">Most Popular</option>
              <option value="recent">Most Recent</option>
              <option value="rating">Highest Rated</option>
              <option value="downloads">Most Downloaded</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Template Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Financial Model Templates
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {sortedTemplates.length} template{sortedTemplates.length !== 1 ? 's' : ''} found
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {sortedTemplates.map(template => (
                <div
                  key={template.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {template.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {template.description}
                      </p>
                    </div>
                    <div className="flex items-center ml-4">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {template.rating}
                      </span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {template.tags.slice(0, 4).map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500 mb-4">
                    <span className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(template.lastUpdated).toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <Download className="w-3 h-3 mr-1" />
                      {template.downloadCount.toLocaleString()}
                    </span>
                    <span className={`px-2 py-1 rounded ${
                      template.complexity === 'basic' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : template.complexity === 'intermediate'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {template.complexity}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePreview(template)}
                      className="flex items-center px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Preview
                    </button>
                    <button
                      onClick={() => handleTemplateSelect(template)}
                      className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Use Template
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {sortedTemplates.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No templates found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Try adjusting your search criteria or filters
                </p>
              </div>
            )}
          </div>

          {/* Preview Panel */}
          {previewTemplate && (
            <div className="w-96 border-l border-gray-200 dark:border-gray-700 p-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Preview
                </h3>
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ×
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    {previewTemplate.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {previewTemplate.description}
                  </p>
                </div>

                <div>
                  <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Key Features
                  </h5>
                  <ul className="space-y-1">
                    {previewTemplate.features.map((feature, index) => (
                      <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start">
                        <span className="text-green-600 mr-2">•</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Worksheets ({previewTemplate.previewData.worksheets.length})
                  </h5>
                  <div className="space-y-1">
                    {previewTemplate.previewData.worksheets.map((worksheet, index) => (
                      <div key={index} className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded">
                        {worksheet}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Key Metrics
                  </h5>
                  <div className="space-y-1">
                    {previewTemplate.previewData.keyMetrics.map((metric, index) => (
                      <div key={index} className="text-sm text-gray-600 dark:text-gray-400">
                        {metric}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Charts & Visuals
                  </h5>
                  <div className="space-y-1">
                    {previewTemplate.previewData.charts.map((chart, index) => (
                      <div key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                        <PieChart className="w-3 h-3 mr-2" />
                        {chart}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleTemplateSelect(previewTemplate)}
                  className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Use This Template
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedTemplateLibrary;
