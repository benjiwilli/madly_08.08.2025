import React, { useState, useEffect, useMemo } from 'react';
import { 
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Target,
  Zap,
  Eye,
  BarChart3,
  LineChart,
  Activity,
  Sparkles,
  ChevronRight,
  Info,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import Button from '../../ui/Button';

/**
 * Predictive Intelligence Module
 * AI-powered market trend analysis and opportunity identification
 */
const PredictiveIntelligence = ({ 
  data = {}, 
  portfolioData = null, 
  marketData = null, 
  onAction = null 
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('6M');
  const [selectedSector, setSelectedSector] = useState('all');
  const [predictionConfidence, setPredictionConfidence] = useState(0.85);

  const timeframes = [
    { id: '3M', label: '3 Months', period: '3M' },
    { id: '6M', label: '6 Months', period: '6M' },
    { id: '1Y', label: '1 Year', period: '1Y' },
    { id: '2Y', label: '2 Years', period: '2Y' }
  ];

  const sectors = [
    { id: 'all', label: 'All Sectors' },
    { id: 'technology', label: 'Technology' },
    { id: 'healthcare', label: 'Healthcare' },
    { id: 'energy', label: 'Energy' },
    { id: 'financial', label: 'Financial Services' },
    { id: 'industrial', label: 'Industrial' }
  ];

  // Enhanced market trends with AI confidence scores
  const marketTrends = useMemo(() => [
    {
      id: 'ai-automation',
      title: 'AI & Automation Adoption',
      sector: 'Technology',
      trend: 'strong_positive',
      confidence: 0.92,
      impact: 'high',
      prediction: '+25-35% growth in AI-driven companies',
      timeframe: '12-18 months',
      opportunities: ['Process automation', 'AI-powered analytics', 'ML platforms'],
      riskFactors: ['Regulatory uncertainty', 'Talent shortage'],
      marketSize: '$847B',
      growthRate: 28.5
    },
    {
      id: 'green-energy',
      title: 'Green Energy Transition',
      sector: 'Energy',
      trend: 'positive',
      confidence: 0.88,
      impact: 'high',
      prediction: '+18-22% growth in renewable sector',
      timeframe: '18-24 months',
      opportunities: ['Solar technology', 'Energy storage', 'Grid modernization'],
      riskFactors: ['Policy changes', 'Material costs'],
      marketSize: '$1.2T',
      growthRate: 19.3
    },
    {
      id: 'digital-health',
      title: 'Digital Healthcare Solutions',
      sector: 'Healthcare',
      trend: 'positive',
      confidence: 0.85,
      impact: 'medium',
      prediction: '+15-20% growth in digital health',
      timeframe: '12-18 months',
      opportunities: ['Telemedicine', 'Health analytics', 'Remote monitoring'],
      riskFactors: ['Regulatory compliance', 'Data privacy'],
      marketSize: '$659B',
      growthRate: 16.8
    },
    {
      id: 'supply-chain',
      title: 'Supply Chain Resilience',
      sector: 'Industrial',
      trend: 'moderate_positive',
      confidence: 0.78,
      impact: 'medium',
      prediction: '+12-16% growth in supply chain tech',
      timeframe: '18-24 months',
      opportunities: ['Logistics optimization', 'Inventory management', 'Risk analytics'],
      riskFactors: ['Geopolitical tensions', 'Cost pressures'],
      marketSize: '$445B',
      growthRate: 13.2
    }
  ], []);

  // Investment opportunities with AI scoring
  const investmentOpportunities = useMemo(() => [
    {
      id: 'opp-1',
      title: 'AI-Powered Fintech Platform',
      sector: 'Financial Services',
      aiScore: 9.2,
      marketFit: 0.89,
      timing: 'Optimal',
      investmentRange: '$50-75M',
      projectedROI: '3.2x',
      timeToExit: '4-5 years',
      riskLevel: 'Medium',
      keyFactors: [
        'Strong management team',
        'Proven technology stack',
        'Large addressable market',
        'Competitive moat'
      ],
      marketTrends: ['Digital transformation', 'RegTech adoption'],
      nextSteps: ['Management meeting', 'Technical DD', 'Market validation']
    },
    {
      id: 'opp-2',
      title: 'Healthcare Data Analytics',
      sector: 'Healthcare',
      aiScore: 8.7,
      marketFit: 0.82,
      timing: 'Good',
      investmentRange: '$30-45M',
      projectedROI: '2.8x',
      timeToExit: '5-6 years',
      riskLevel: 'Medium-High',
      keyFactors: [
        'Regulatory compliance ready',
        'Strong customer traction',
        'Defensible IP portfolio',
        'Experienced team'
      ],
      marketTrends: ['Digital health adoption', 'Value-based care'],
      nextSteps: ['Regulatory review', 'Customer interviews', 'Competitive analysis']
    },
    {
      id: 'opp-3',
      title: 'Clean Energy Infrastructure',
      sector: 'Energy',
      aiScore: 8.4,
      marketFit: 0.78,
      timing: 'Early',
      investmentRange: '$100-150M',
      projectedROI: '2.5x',
      timeToExit: '6-7 years',
      riskLevel: 'Medium',
      keyFactors: [
        'Government support',
        'Long-term contracts',
        'Proven technology',
        'ESG alignment'
      ],
      marketTrends: ['Energy transition', 'Grid modernization'],
      nextSteps: ['Policy analysis', 'Technology assessment', 'Partnership evaluation']
    }
  ], []);

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'strong_positive':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'positive':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'moderate_positive':
        return <TrendingUp className="h-5 w-5 text-yellow-500" />;
      case 'negative':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getConfidenceBadge = (confidence) => {
    if (confidence >= 0.9) return <Badge variant="success">Very High</Badge>;
    if (confidence >= 0.8) return <Badge variant="success">High</Badge>;
    if (confidence >= 0.7) return <Badge variant="warning">Medium</Badge>;
    return <Badge variant="destructive">Low</Badge>;
  };

  const getTimingBadge = (timing) => {
    switch (timing) {
      case 'Optimal':
        return <Badge variant="success">Optimal</Badge>;
      case 'Good':
        return <Badge variant="warning">Good</Badge>;
      case 'Early':
        return <Badge variant="secondary">Early</Badge>;
      default:
        return <Badge variant="outline">{timing}</Badge>;
    }
  };

  const handleTrendAnalysis = (trendId) => {
    if (onAction) {
      onAction('analyze_trend', { trendId });
    }
  };

  const handleOpportunityAction = (opportunityId, action) => {
    if (onAction) {
      onAction('opportunity_action', { opportunityId, action });
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Brain className="h-6 w-6 text-purple-500" />
            <h3 className="text-lg font-semibold">Predictive Intelligence</h3>
            <Badge variant="outline" size="sm">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered
            </Badge>
          </div>
          <p className="text-gray-600">
            Advanced market trend analysis with AI-driven opportunity identification
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {timeframes.map(tf => (
              <option key={tf.id} value={tf.id}>{tf.label}</option>
            ))}
          </select>

          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {sectors.map(sector => (
              <option key={sector.id} value={sector.id}>{sector.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* AI Confidence Meter */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            <span className="font-medium">AI Prediction Confidence</span>
          </div>
          <span className="text-2xl font-bold text-purple-600">
            {Math.round(predictionConfidence * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${predictionConfidence * 100}%` }}
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Based on analysis of {marketTrends.length} market trends and {investmentOpportunities.length} opportunities
        </p>
      </Card>

      {/* Market Trends Analysis */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <BarChart3 className="h-5 w-5 text-blue-500" />
          <h4 className="font-semibold">Market Trend Analysis</h4>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {marketTrends.map((trend) => (
            <Card key={trend.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    {getTrendIcon(trend.trend)}
                    <h5 className="font-medium">{trend.title}</h5>
                  </div>
                  <Badge variant="outline" size="sm">{trend.sector}</Badge>
                </div>
                {getConfidenceBadge(trend.confidence)}
              </div>

              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium text-green-700 mb-1">Prediction</p>
                  <p className="text-sm">{trend.prediction}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Timeframe: {trend.timeframe}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-gray-700">Market Size</p>
                    <p className="text-lg font-semibold">{trend.marketSize}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Growth Rate</p>
                    <p className="text-lg font-semibold text-green-600">
                      +{trend.growthRate}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Badge 
                    variant={trend.impact === 'high' ? 'destructive' : 
                             trend.impact === 'medium' ? 'warning' : 'secondary'}
                    size="sm"
                  >
                    {trend.impact.toUpperCase()} Impact
                  </Badge>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTrendAnalysis(trend.id)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Deep Analysis
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* Investment Opportunities */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Target className="h-5 w-5 text-green-500" />
          <h4 className="font-semibold">AI-Identified Investment Opportunities</h4>
        </div>

        <div className="space-y-4">
          {investmentOpportunities.map((opportunity) => (
            <Card key={opportunity.id} className="p-4 border-l-4 border-l-green-500">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h5 className="font-semibold text-lg">{opportunity.title}</h5>
                    <div className="flex items-center space-x-1">
                      <Sparkles className="h-4 w-4 text-purple-500" />
                      <span className="text-lg font-bold text-purple-600">
                        {opportunity.aiScore}/10
                      </span>
                    </div>
                    {getTimingBadge(opportunity.timing)}
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Investment Range</p>
                      <p className="font-semibold">{opportunity.investmentRange}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Projected ROI</p>
                      <p className="font-semibold text-green-600">{opportunity.projectedROI}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Time to Exit</p>
                      <p className="font-semibold">{opportunity.timeToExit}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Risk Level</p>
                      <Badge 
                        variant={opportunity.riskLevel.includes('High') ? 'destructive' : 'warning'}
                        size="sm"
                      >
                        {opportunity.riskLevel}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-700 mb-1">Key Success Factors</p>
                      <ul className="space-y-1">
                        {opportunity.keyFactors.slice(0, 2).map((factor, idx) => (
                          <li key={idx} className="flex items-center space-x-1">
                            <CheckCircle2 className="h-3 w-3 text-green-500" />
                            <span>{factor}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 mb-1">Market Trends</p>
                      <div className="space-y-1">
                        {opportunity.marketTrends.map((trend, idx) => (
                          <Badge key={idx} variant="outline" size="xs">
                            {trend}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 mb-1">Next Steps</p>
                      <ul className="space-y-1">
                        {opportunity.nextSteps.slice(0, 2).map((step, idx) => (
                          <li key={idx} className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-blue-500" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-2 lg:ml-4">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpportunityAction(opportunity.id, 'initiate_dd')}
                    className="flex items-center space-x-1"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Initiate DD</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpportunityAction(opportunity.id, 'view_details')}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* AI Insights Summary */}
      <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <div className="flex items-start space-x-3">
          <Brain className="h-6 w-6 text-purple-500 mt-1" />
          <div>
            <h4 className="font-semibold text-purple-900 mb-2">AI Strategic Insights</h4>
            <div className="space-y-2 text-sm">
              <p className="text-purple-800">
                • <strong>Technology sector</strong> shows strongest growth potential (+28.5%) driven by AI adoption
              </p>
              <p className="text-purple-800">
                • <strong>3 high-confidence opportunities</strong> identified with AI scores above 8.0
              </p>
              <p className="text-purple-800">
                • <strong>Optimal timing</strong> for AI-powered fintech investments based on market conditions
              </p>
              <p className="text-purple-800">
                • <strong>Green energy transition</strong> presents medium-term growth opportunities (18-24 months)
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PredictiveIntelligence;
