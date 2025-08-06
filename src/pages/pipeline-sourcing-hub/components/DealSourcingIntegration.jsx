import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { 
  Search, 
  Star, 
  Globe, 
  Brain,
  Target,
  RefreshCw,
  ExternalLink,
  Download,
  Eye,
  CheckCircle,
  Settings
} from 'lucide-react';

/**
 * Deal Sourcing Platform Integration with AI-powered Matching
 * Integrates with multiple deal sourcing platforms and provides intelligent deal matching
 */
const DealSourcingIntegration = ({ onDealSelect, onDealSave }) => {
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    sector: 'all',
    dealSize: 'all',
    geography: 'all',
    dealType: 'all',
    stage: 'all'
  });
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDeals, setSelectedDeals] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [platforms, setPlatforms] = useState({});

  // Deal sourcing platforms configuration
  const sourcingPlatforms = useMemo(() => ({
    mergr: {
      name: 'Mergr',
      description: 'Global M&A marketplace with 50,000+ deals',
      status: 'connected',
      apiKey: '••••••••',
      features: ['M&A Deals', 'Asset Sales', 'Distressed Assets'],
      pricing: 'Premium',
      dealCount: 1250
    },
    axial: {
      name: 'Axial',
      description: 'Private capital marketplace for middle market',
      status: 'connected',
      apiKey: '••••••••',
      features: ['Private Equity', 'Investment Banking', 'Corporate Development'],
      pricing: 'Enterprise',
      dealCount: 890
    },
    intralinks: {
      name: 'Intralinks DealNexus',
      description: 'Deal origination and relationship management',
      status: 'not_connected',
      apiKey: '',
      features: ['Deal Origination', 'Pipeline Management', 'Relationship Mapping'],
      pricing: 'Premium',
      dealCount: 0
    },
    dealroom: {
      name: 'Dealroom.co',
      description: 'European startup and scaleup database',
      status: 'connected',
      apiKey: '••••••••',
      features: ['Venture Capital', 'Growth Equity', 'European Market'],
      pricing: 'Professional',
      dealCount: 2150
    },
    pitchbook: {
      name: 'PitchBook',
      description: 'Private capital and venture capital database',
      status: 'trial',
      apiKey: '••••••••',
      features: ['VC/PE Data', 'Valuations', 'Fund Performance'],
      pricing: 'Enterprise',
      dealCount: 3200
    }
  }), []);

  // Sample deal data
  const sampleDeals = useMemo(() => [
    {
      id: 'deal-001',
      companyName: 'TechFlow Solutions',
      sector: 'Technology',
      subSector: 'SaaS',
      dealType: 'Growth Capital',
      dealSize: '$25M - $50M',
      geography: 'North America',
      stage: 'Series B',
      description: 'Leading workflow automation platform serving enterprise customers',
      revenue: '$12M ARR',
      growth: '+85% YoY',
      employees: 85,
      founded: 2019,
      aiScore: 92,
      matchReasons: [
        'Strong SaaS metrics (120% NDR)',
        'Target market alignment',
        'Scalable business model',
        'Experienced management team'
      ],
      platform: 'axial',
      dateAdded: '2024-01-15',
      status: 'active',
      teaser: true,
      dataroom: false,
      keyMetrics: {
        arr: 12000000,
        growth: 85,
        grossMargin: 82,
        ltv_cac: 4.2,
        churn: 5.2
      }
    },
    {
      id: 'deal-002',
      companyName: 'Healthcare Innovations Inc.',
      sector: 'Healthcare',
      subSector: 'MedTech',
      dealType: 'Buyout',
      dealSize: '$100M - $250M',
      geography: 'North America',
      stage: 'Mature',
      description: 'Medical device manufacturer specializing in minimally invasive surgical tools',
      revenue: '$75M',
      growth: '+15% YoY',
      employees: 320,
      founded: 2008,
      aiScore: 88,
      matchReasons: [
        'Defensive healthcare sector',
        'Strong IP portfolio (45 patents)',
        'Established customer relationships',
        'Recurring revenue streams'
      ],
      platform: 'mergr',
      dateAdded: '2024-01-12',
      status: 'active',
      teaser: true,
      dataroom: true,
      keyMetrics: {
        revenue: 75000000,
        ebitda: 18500000,
        ebitdaMargin: 24.7,
        capex: 3200000,
        workingCapital: 8500000
      }
    },
    {
      id: 'deal-003',
      companyName: 'GreenEnergy Systems',
      sector: 'Energy',
      subSector: 'Renewable Energy',
      dealType: 'Project Finance',
      dealSize: '$50M - $100M',
      geography: 'Europe',
      stage: 'Development',
      description: 'Solar and wind farm development platform with 2GW pipeline',
      revenue: '$45M',
      growth: '+120% YoY',
      employees: 125,
      founded: 2020,
      aiScore: 78,
      matchReasons: [
        'ESG investment thesis alignment',
        'Strong development pipeline',
        'Government incentive programs',
        'Experienced development team'
      ],
      platform: 'dealroom',
      dateAdded: '2024-01-10',
      status: 'active',
      teaser: true,
      dataroom: false,
      keyMetrics: {
        pipeline: 2000000000, // 2GW in watts
        contractedRevenue: 85,
        averageIrr: 12.5,
        developmentCosts: 125000000,
        timeToCompletion: 18
      }
    }
  ], []);

  // AI matching algorithm simulation
  const calculateAiScore = useCallback((deal, userProfile = {}) => {
    let score = 50; // Base score
    
    // Sector preference matching
    if (userProfile.preferredSectors?.includes(deal.sector)) {
      score += 20;
    }
    
    // Deal size alignment
    if (userProfile.dealSizeRange) {
      const dealSizeNum = parseInt(deal.dealSize.replace(/[^\d]/g, ''));
      if (dealSizeNum >= userProfile.dealSizeRange.min && dealSizeNum <= userProfile.dealSizeRange.max) {
        score += 15;
      }
    }
    
    // Growth rate preference
    const growthRate = parseInt(deal.growth.replace(/[^\d]/g, ''));
    if (growthRate > 50) score += 10;
    if (growthRate > 100) score += 5;
    
    // Revenue quality
    if (deal.revenue.includes('ARR')) score += 10; // SaaS preference
    
    // Geography preference
    if (userProfile.geographyPreference === deal.geography) {
      score += 10;
    }
    
    // Data room availability
    if (deal.dataroom) score += 5;
    
    // Randomize slightly for demo
    score += Math.floor(Math.random() * 10) - 5;
    
    return Math.min(100, Math.max(0, score));
  }, []);

  // Generate AI recommendations
  const generateAiRecommendations = useCallback(() => {
    const userProfile = {
      preferredSectors: ['Technology', 'Healthcare'],
      dealSizeRange: { min: 10, max: 100 },
      geographyPreference: 'North America'
    };

    const recommendations = sampleDeals
      .map(deal => ({
        ...deal,
        aiScore: calculateAiScore(deal, userProfile)
      }))
      .sort((a, b) => b.aiScore - a.aiScore)
      .slice(0, 3);

    setAiRecommendations(recommendations);
  }, [calculateAiScore, sampleDeals]);

  // Search and filter deals
  const searchDeals = useCallback(async () => {
    setLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let filteredDeals = [...sampleDeals];
    
    // Apply search query
    if (searchQuery) {
      filteredDeals = filteredDeals.filter(deal =>
        deal.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.sector.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply filters
    if (filters.sector !== 'all') {
      filteredDeals = filteredDeals.filter(deal => deal.sector === filters.sector);
    }
    
    if (filters.dealType !== 'all') {
      filteredDeals = filteredDeals.filter(deal => deal.dealType === filters.dealType);
    }
    
    if (filters.geography !== 'all') {
      filteredDeals = filteredDeals.filter(deal => deal.geography === filters.geography);
    }
    
    if (filters.stage !== 'all') {
      filteredDeals = filteredDeals.filter(deal => deal.stage === filters.stage);
    }
    
    // Add AI scores
    filteredDeals = filteredDeals.map(deal => ({
      ...deal,
      aiScore: calculateAiScore(deal)
    }));
    
    setDeals(filteredDeals);
    setLoading(false);
  }, [searchQuery, filters, calculateAiScore, sampleDeals]);

  // Initialize data
  useEffect(() => {
    setPlatforms(sourcingPlatforms);
    generateAiRecommendations();
    searchDeals();
  }, [generateAiRecommendations, searchDeals, sourcingPlatforms]);

  const handleDealSelection = (deal) => {
    setSelectedDeals(prev => {
      const isSelected = prev.find(d => d.id === deal.id);
      if (isSelected) {
        return prev.filter(d => d.id !== deal.id);
      } else {
        return [...prev, deal];
      }
    });
  };

  // Remove unused formatCurrency function

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-success bg-success/10 dark:bg-green-900 dark:text-green-200';
    if (score >= 70) return 'text-primary bg-primary/10 dark:bg-blue-900 dark:text-blue-200';
    if (score >= 60) return 'text-warning bg-warning/10 dark:bg-yellow-900 dark:text-yellow-200';
    return 'text-destructive bg-destructive/10 dark:bg-red-900 dark:text-red-200';
  };

  return (
    <div className="space-y-6">
      {/* Header and Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center">
            <Target className="w-6 h-6 mr-2" />
            Deal Sourcing & AI Matching
          </h2>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground dark:text-gray-400">
              {Object.values(platforms).reduce((sum, p) => sum + p.dealCount, 0).toLocaleString()} deals available
            </span>
            <button
              onClick={searchDeals}
              disabled={loading}
              className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-muted dark:bg-gray-700 p-1 rounded-lg">
          {[
            { id: 'search', name: 'Deal Search', icon: Search },
            { id: 'ai', name: 'AI Recommendations', icon: Brain },
            { id: 'platforms', name: 'Platforms', icon: Globe },
            { id: 'selected', name: `Selected (${selectedDeals.length})`, icon: Star }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-gray-800 text-primary dark:text-blue-400 shadow-sm'
                    : 'text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Deal Search Tab */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              {/* Search Input */}
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search companies, sectors..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
                  />
                </div>
              </div>

              {/* Filters */}
              <select
                value={filters.sector}
                onChange={(e) => setFilters(prev => ({ ...prev, sector: e.target.value }))}
                className="px-3 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                <option value="all">All Sectors</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Energy">Energy</option>
                <option value="Financial Services">Financial Services</option>
              </select>

              <select
                value={filters.dealType}
                onChange={(e) => setFilters(prev => ({ ...prev, dealType: e.target.value }))}
                className="px-3 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                <option value="all">All Deal Types</option>
                <option value="Buyout">Buyout</option>
                <option value="Growth Capital">Growth Capital</option>
                <option value="Venture Capital">Venture Capital</option>
                <option value="Project Finance">Project Finance</option>
              </select>

              <select
                value={filters.geography}
                onChange={(e) => setFilters(prev => ({ ...prev, geography: e.target.value }))}
                className="px-3 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                <option value="all">All Regions</option>
                <option value="North America">North America</option>
                <option value="Europe">Europe</option>
                <option value="Asia Pacific">Asia Pacific</option>
                <option value="Other">Other</option>
              </select>

              <button
                onClick={searchDeals}
                disabled={loading}
                className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Deal Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {deals.map(deal => (
              <div
                key={deal.id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground dark:text-white mb-1">
                      {deal.companyName}
                    </h3>
                    <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">
                      {deal.sector} • {deal.subSector} • {deal.geography}
                    </p>
                    <p className="text-sm text-foreground dark:text-gray-300">
                      {deal.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center ml-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getScoreColor(deal.aiScore)}`}>
                      AI: {deal.aiScore}%
                    </span>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-lg font-bold text-foreground dark:text-white">
                      {deal.dealSize}
                    </div>
                    <div className="text-xs text-muted-foreground dark:text-gray-400">Deal Size</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-foreground dark:text-white">
                      {deal.revenue}
                    </div>
                    <div className="text-xs text-muted-foreground dark:text-gray-400">Revenue</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-success dark:text-green-400">
                      {deal.growth}
                    </div>
                    <div className="text-xs text-muted-foreground dark:text-gray-400">Growth</div>
                  </div>
                </div>

                {/* Match Reasons */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-foreground dark:text-white mb-2">
                    AI Match Reasons:
                  </h4>
                  <div className="space-y-1">
                    {deal.matchReasons.slice(0, 2).map((reason, index) => (
                      <div key={`reason-${deal.id}-${index}`} className="flex items-center text-xs text-muted-foreground dark:text-gray-400">
                        <CheckCircle className="w-3 h-3 text-green-500 mr-2" />
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded ${
                      deal.status === 'active' 
                        ? 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-muted text-foreground dark:bg-gray-700 dark:text-gray-200'
                    }`}>
                      {deal.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      via {platforms[deal.platform]?.name}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDealSelection(deal)}
                      className={`p-1 rounded ${
                        selectedDeals.find(d => d.id === deal.id)
                          ? 'text-yellow-500'
                          : 'text-gray-400 hover:text-yellow-500'
                      }`}
                      title="Add to favorites"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDealSelect?.(deal)}
                      className="p-1 text-gray-400 hover:text-blue-500"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      className="p-1 text-gray-400 hover:text-green-500"
                      title="Download teaser"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Recommendations Tab */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
            <div className="flex items-center mb-4">
              <Brain className="w-5 h-5 text-primary mr-2" />
              <h3 className="text-lg font-semibold text-foreground dark:text-white">
                AI-Powered Deal Recommendations
              </h3>
            </div>
            
            <p className="text-sm text-muted-foreground dark:text-gray-400 mb-6">
              Our AI analyzes your investment preferences, past deals, and market patterns to recommend the most relevant opportunities.
            </p>

            <div className="space-y-4">
              {aiRecommendations.map((deal, index) => (
                <div
                  key={deal.id}
                  className="border border-border dark:border-gray-600 rounded-lg p-4 hover:bg-muted/50 dark:hover:bg-gray-700"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="bg-primary/10 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs font-medium px-2 py-1 rounded mr-2">
                          #{index + 1} Recommendation
                        </span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getScoreColor(deal.aiScore)}`}>
                          {deal.aiScore}% Match
                        </span>
                      </div>
                      
                      <h4 className="font-semibold text-foreground dark:text-white mb-1">
                        {deal.companyName}
                      </h4>
                      <p className="text-sm text-muted-foreground dark:text-gray-400 mb-3">
                        {deal.description}
                      </p>
                      
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Sector:</span> {deal.sector}
                        </div>
                        <div>
                          <span className="font-medium">Deal Size:</span> {deal.dealSize}
                        </div>
                        <div>
                          <span className="font-medium">Revenue:</span> {deal.revenue}
                        </div>
                        <div>
                          <span className="font-medium">Growth:</span> {deal.growth}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleDealSelection(deal)}
                        className="flex items-center px-3 py-1 text-sm border border-border dark:border-gray-600 rounded hover:bg-muted/50 dark:hover:bg-gray-800"
                      >
                        <Star className="w-4 h-4 mr-1" />
                        Save
                      </button>
                      <button
                        onClick={() => onDealSelect?.(deal)}
                        className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Review
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Platforms Tab */}
      {activeTab === 'platforms' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(platforms).map(([key, platform]) => (
              <div
                key={key}
                className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground dark:text-white">
                    {platform.name}
                  </h3>
                  {(() => {
                    let statusClass = 'bg-muted text-foreground dark:bg-gray-700 dark:text-gray-200';
                    
                    if (platform.status === 'connected') {
                      statusClass = 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200';
                    } else if (platform.status === 'trial') {
                      statusClass = 'bg-primary/10 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
                    }
                    
                    return (
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusClass}`}>
                        {platform.status.replace('_', ' ')}
                      </span>
                    );
                  })()}
                </div>
                
                <p className="text-sm text-muted-foreground dark:text-gray-400 mb-4">
                  {platform.description}
                </p>
                
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground dark:text-gray-400">Available Deals:</span>
                    <span className="font-medium">{platform.dealCount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground dark:text-gray-400">Pricing:</span>
                    <span className="font-medium">{platform.pricing}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground dark:text-gray-400">API Key:</span>
                    <span className="font-mono text-xs">{platform.apiKey || 'Not configured'}</span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-foreground dark:text-white mb-2">Features:</h4>
                  <div className="flex flex-wrap gap-1">
                    {platform.features.map((feature, index) => (
                      <span
                        key={`feature-${key}-${index}`}
                        className="px-2 py-1 text-xs bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {platform.status === 'not_connected' ? (
                    <button className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                      <Settings className="w-4 h-4 mr-1" />
                      Connect
                    </button>
                  ) : (
                    <>
                      <button className="flex items-center px-3 py-1 text-sm border border-border dark:border-gray-600 rounded hover:bg-muted/50 dark:hover:bg-gray-800">
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </button>
                      <button className="flex items-center px-3 py-1 text-sm text-primary dark:text-blue-400 hover:underline">
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Visit Platform
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Deals Tab */}
      {activeTab === 'selected' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground dark:text-white">
                Selected Deals ({selectedDeals.length})
              </h3>
              {selectedDeals.length > 0 && (
                <button
                  onClick={() => onDealSave?.(selectedDeals)}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Save to Pipeline
                </button>
              )}
            </div>
            
            {selectedDeals.length === 0 ? (
              <div className="text-center py-12">
                <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground dark:text-white mb-2">
                  No deals selected
                </h3>
                <p className="text-muted-foreground dark:text-gray-400">
                  Star deals from the search results to add them to your selection
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDeals.map(deal => (
                  <div
                    key={deal.id}
                    className="border border-border dark:border-gray-600 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground dark:text-white">
                          {deal.companyName}
                        </h4>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          {deal.sector} • {deal.dealSize} • {deal.growth} growth
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getScoreColor(deal.aiScore)}`}>
                          {deal.aiScore}% Match
                        </span>
                        <button
                          onClick={() => handleDealSelection(deal)}
                          className="p-1 text-red-400 hover:text-destructive"
                          title="Remove from selection"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

DealSourcingIntegration.propTypes = {
  onDealSelect: PropTypes.func,
  onDealSave: PropTypes.func
};

export default DealSourcingIntegration;
