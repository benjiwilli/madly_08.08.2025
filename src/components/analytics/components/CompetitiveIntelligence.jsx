import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp,
  Trophy,
  Target,
  Eye,
  BarChart3,
  Users,
  Building,
  Globe,
  Award,
  Zap,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  RefreshCw,
  Download,
  Filter
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import Button from '../../ui/Button';

/**
 * Competitive Intelligence Module
 * Market positioning analysis and competitive benchmarking
 */
const CompetitiveIntelligence = ({ 
  data = {}, 
  marketData = null, 
  onAction = null 
}) => {
  const [selectedBenchmark, setSelectedBenchmark] = useState('performance');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1Y');
  const [selectedPeerSet, setSelectedPeerSet] = useState('mid_market');

  const benchmarkCategories = [
    { id: 'performance', label: 'Performance Metrics', icon: TrendingUp },
    { id: 'deal_activity', label: 'Deal Activity', icon: Activity },
    { id: 'market_position', label: 'Market Position', icon: Target },
    { id: 'fundraising', label: 'Fundraising', icon: Building },
    { id: 'team_size', label: 'Team & Resources', icon: Users }
  ];

  const timeframes = [
    { id: '6M', label: '6 Months' },
    { id: '1Y', label: '1 Year' },
    { id: '3Y', label: '3 Years' },
    { id: '5Y', label: '5 Years' }
  ];

  const peerSets = [
    { id: 'all', label: 'All PE Firms' },
    { id: 'mid_market', label: 'Mid-Market Peers' },
    { id: 'sector_focused', label: 'Sector-Focused' },
    { id: 'regional', label: 'Regional Peers' }
  ];

  // Market positioning data
  const marketPosition = useMemo(() => ({
    overallRank: 12,
    totalFirms: 450,
    percentile: 97.3,
    category: 'Top Tier',
    trend: 'improving',
    previousRank: 15,
    keyStrengths: [
      'Deal execution speed',
      'Portfolio value creation', 
      'Industry expertise',
      'LP satisfaction'
    ],
    improvementAreas: [
      'Digital transformation',
      'ESG integration',
      'Geographic expansion'
    ]
  }), []);

  // Performance benchmarks
  const performanceBenchmarks = useMemo(() => [
    {
      metric: 'IRR (Net)',
      firmValue: 18.5,
      peerMedian: 15.2,
      topQuartile: 19.8,
      topDecile: 24.1,
      rank: 'Top Quartile',
      trend: 'up',
      improvement: 2.3
    },
    {
      metric: 'MOIC',
      firmValue: 2.8,
      peerMedian: 2.3,
      topQuartile: 2.9,
      topDecile: 3.5,
      rank: 'Top Quartile',
      trend: 'up',
      improvement: 0.4
    },
    {
      metric: 'DPI',
      firmValue: 1.4,
      peerMedian: 1.2,
      topQuartile: 1.5,
      topDecile: 1.8,
      rank: 'Top Quartile',
      trend: 'stable',
      improvement: 0.1
    },
    {
      metric: 'Loss Ratio',
      firmValue: 8.5,
      peerMedian: 12.3,
      topQuartile: 7.2,
      topDecile: 4.1,
      rank: 'Top Quartile',
      trend: 'down',
      improvement: -1.5,
      lowerIsBetter: true
    }
  ], []);

  // Deal activity comparison
  const dealActivity = useMemo(() => ({
    currentYear: {
      dealCount: 8,
      totalValue: 425,
      avgDealSize: 53.1,
      peerMedian: { dealCount: 6, totalValue: 320, avgDealSize: 45.2 }
    },
    sectors: [
      { name: 'Technology', deals: 3, value: 180, marketShare: 12.5 },
      { name: 'Healthcare', deals: 2, value: 125, marketShare: 8.3 },
      { name: 'Industrial', deals: 2, value: 90, marketShare: 6.1 },
      { name: 'Financial Services', deals: 1, value: 30, marketShare: 4.2 }
    ],
    geographic: [
      { region: 'North America', deals: 6, value: 350 },
      { region: 'Europe', deals: 2, value: 75 }
    ]
  }), []);

  // Competitive landscape
  const competitiveLandscape = useMemo(() => [
    {
      id: 'peer-1',
      name: 'Alpine Capital Partners',
      category: 'Direct Competitor',
      aum: 2.8,
      dealCount: 12,
      avgDealSize: 45,
      strengths: ['Healthcare expertise', 'Strong LP base'],
      weaknesses: ['Limited tech exposure', 'Geographic concentration'],
      threat: 'high',
      overlap: 0.75
    },
    {
      id: 'peer-2', 
      name: 'Summit Growth Equity',
      category: 'Market Leader',
      aum: 4.2,
      dealCount: 18,
      avgDealSize: 62,
      strengths: ['Brand recognition', 'Global reach', 'Deep resources'],
      weaknesses: ['Slower decision making', 'Higher fees'],
      threat: 'medium',
      overlap: 0.45
    },
    {
      id: 'peer-3',
      name: 'Meridian Investment Group',
      category: 'Rising Competitor',
      aum: 1.5,
      dealCount: 8,
      avgDealSize: 38,
      strengths: ['Agile execution', 'Tech-focused', 'Innovative approach'],
      weaknesses: ['Limited track record', 'Smaller team'],
      threat: 'medium',
      overlap: 0.60
    }
  ], []);

  // Market share analysis
  const marketShare = useMemo(() => ({
    overall: 2.8,
    byAssetClass: {
      'Growth Equity': 4.2,
      'Buyout': 1.8,
      'Special Situations': 3.5
    },
    bySector: {
      'Technology': 5.1,
      'Healthcare': 3.2,
      'Industrial': 2.1,
      'Financial Services': 1.9
    },
    trend: 'growing',
    projection: 3.2
  }), []);

  const getBenchmarkIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <ArrowUpRight className="h-4 w-4 text-green-500" />;
      case 'down':
        return <ArrowDownRight className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRankBadge = (rank) => {
    switch (rank) {
      case 'Top Decile':
        return <Badge variant="success">Top 10%</Badge>;
      case 'Top Quartile':
        return <Badge variant="success">Top 25%</Badge>;
      case 'Above Median':
        return <Badge variant="warning">Above Median</Badge>;
      default:
        return <Badge variant="secondary">{rank}</Badge>;
    }
  };

  const getThreatColor = (threat) => {
    switch (threat) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-orange-600 bg-orange-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const handleBenchmarkAnalysis = (category) => {
    if (onAction) {
      onAction('run_benchmark_analysis', { 
        category, 
        timeframe: selectedTimeframe,
        peerSet: selectedPeerSet 
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="h-6 w-6 text-green-500" />
            <h3 className="text-lg font-semibold">Competitive Intelligence</h3>
            <Badge variant="outline" size="sm">
              <Globe className="h-3 w-3 mr-1" />
              Global Benchmarks
            </Badge>
          </div>
          <p className="text-gray-600">
            Market positioning analysis and competitive benchmarking
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedPeerSet}
            onChange={(e) => setSelectedPeerSet(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {peerSets.map(set => (
              <option key={set.id} value={set.id}>{set.label}</option>
            ))}
          </select>

          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {timeframes.map(tf => (
              <option key={tf.id} value={tf.id}>{tf.label}</option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handleBenchmarkAnalysis(selectedBenchmark)}
            className="flex items-center space-x-1"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Update</span>
          </Button>
        </div>
      </div>

      {/* Market Position Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-center space-x-3 mb-4">
            <Trophy className="h-6 w-6 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Market Position</h4>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-blue-800">Overall Rank</span>
              <div className="text-right">
                <span className="text-2xl font-bold text-blue-600">#{marketPosition.overallRank}</span>
                <p className="text-xs text-blue-600">of {marketPosition.totalFirms}</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-blue-800">Percentile</span>
              <span className="text-xl font-semibold text-blue-600">
                {marketPosition.percentile}%
              </span>
            </div>
            <Badge variant="success" className="w-full justify-center">
              {marketPosition.category}
            </Badge>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Activity className="h-6 w-6 text-green-600" />
            <h4 className="font-semibold">Market Share</h4>
          </div>
          <div className="space-y-3">
            <div className="text-center">
              <span className="text-3xl font-bold text-green-600">
                {marketShare.overall}%
              </span>
              <p className="text-sm text-gray-600">Overall Market Share</p>
            </div>
            <div className="flex items-center justify-center space-x-1">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-600">
                Projected: {marketShare.projection}%
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-6 w-6 text-purple-600" />
            <h4 className="font-semibold">Deal Activity</h4>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Deals (YTD)</span>
              <span className="font-semibold">{dealActivity.currentYear.dealCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Value</span>
              <span className="font-semibold">${dealActivity.currentYear.totalValue}M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Avg Deal Size</span>
              <span className="font-semibold">${dealActivity.currentYear.avgDealSize}M</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Benchmark Categories */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {benchmarkCategories.map((category) => {
            const Icon = category.icon;
            const isActive = selectedBenchmark === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => setSelectedBenchmark(category.id)}
                className={`
                  p-3 rounded-lg border-2 transition-all duration-200 text-left
                  ${isActive 
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <Icon className="h-4 w-4 text-green-600" />
                  <Badge variant="outline" size="xs">Active</Badge>
                </div>
                <h5 className="font-medium text-sm">{category.label}</h5>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Performance Benchmarks */}
      {selectedBenchmark === 'performance' && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4 flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <span>Performance Benchmarks</span>
          </h4>

          <div className="space-y-4">
            {performanceBenchmarks.map((benchmark) => (
              <div key={benchmark.metric} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <h5 className="font-medium">{benchmark.metric}</h5>
                    {getBenchmarkIcon(benchmark.trend)}
                  </div>
                  {getRankBadge(benchmark.rank)}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Our Firm</p>
                    <p className="text-lg font-semibold text-blue-600">
                      {benchmark.metric === 'Loss Ratio' ? 
                        `${benchmark.firmValue}%` : 
                        benchmark.metric === 'MOIC' || benchmark.metric === 'DPI' ? 
                          `${benchmark.firmValue}x` : 
                          `${benchmark.firmValue}%`
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Peer Median</p>
                    <p className="font-semibold">
                      {benchmark.metric === 'Loss Ratio' ? 
                        `${benchmark.peerMedian}%` : 
                        benchmark.metric === 'MOIC' || benchmark.metric === 'DPI' ? 
                          `${benchmark.peerMedian}x` : 
                          `${benchmark.peerMedian}%`
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Top Quartile</p>
                    <p className="font-semibold">
                      {benchmark.metric === 'Loss Ratio' ? 
                        `${benchmark.topQuartile}%` : 
                        benchmark.metric === 'MOIC' || benchmark.metric === 'DPI' ? 
                          `${benchmark.topQuartile}x` : 
                          `${benchmark.topQuartile}%`
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Top Decile</p>
                    <p className="font-semibold text-green-600">
                      {benchmark.metric === 'Loss Ratio' ? 
                        `${benchmark.topDecile}%` : 
                        benchmark.metric === 'MOIC' || benchmark.metric === 'DPI' ? 
                          `${benchmark.topDecile}x` : 
                          `${benchmark.topDecile}%`
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">YoY Change</p>
                    <p className={`font-semibold ${
                      benchmark.lowerIsBetter 
                        ? (benchmark.improvement < 0 ? 'text-green-600' : 'text-red-600')
                        : (benchmark.improvement > 0 ? 'text-green-600' : 'text-red-600')
                    }`}>
                      {benchmark.improvement > 0 ? '+' : ''}{benchmark.improvement}
                      {benchmark.metric === 'Loss Ratio' ? '%' : 
                       benchmark.metric === 'MOIC' || benchmark.metric === 'DPI' ? 'x' : '%'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Competitive Landscape */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4 flex items-center space-x-2">
          <Users className="h-5 w-5 text-purple-600" />
          <span>Competitive Landscape</span>
        </h4>

        <div className="space-y-4">
          {competitiveLandscape.map((competitor) => (
            <Card key={competitor.id} className="p-4 border-l-4 border-l-purple-500">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h5 className="font-semibold text-lg">{competitor.name}</h5>
                    <Badge variant="outline">{competitor.category}</Badge>
                    <Badge 
                      variant={competitor.threat === 'high' ? 'destructive' : 
                               competitor.threat === 'medium' ? 'warning' : 'success'}
                      size="sm"
                    >
                      {competitor.threat.toUpperCase()} Threat
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600">AUM</p>
                      <p className="font-semibold">${competitor.aum}B</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Deal Count</p>
                      <p className="font-semibold">{competitor.dealCount}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Avg Deal Size</p>
                      <p className="font-semibold">${competitor.avgDealSize}M</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Market Overlap</p>
                      <p className="font-semibold">{Math.round(competitor.overlap * 100)}%</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-green-700 mb-1">Key Strengths</p>
                      <ul className="space-y-1">
                        {competitor.strengths.map((strength, idx) => (
                          <li key={idx} className="flex items-center space-x-1">
                            <CheckCircle2 className="h-3 w-3 text-green-500" />
                            <span>{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-orange-700 mb-1">Weaknesses</p>
                      <ul className="space-y-1">
                        {competitor.weaknesses.map((weakness, idx) => (
                          <li key={idx} className="flex items-center space-x-1">
                            <AlertTriangle className="h-3 w-3 text-orange-500" />
                            <span>{weakness}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-2 lg:ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onAction && onAction('analyze_competitor', { competitorId: competitor.id })}
                    className="flex items-center space-x-1"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Deep Analysis</span>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* Strategic Insights */}
      <Card className="p-4 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <div className="flex items-start space-x-3">
          <Award className="h-6 w-6 text-green-500 mt-1" />
          <div>
            <h4 className="font-semibold text-green-900 mb-2">Competitive Insights & Recommendations</h4>
            <div className="space-y-2 text-sm">
              <p className="text-green-800">
                • <strong>Top quartile performance</strong> across key metrics positions firm well against peers
              </p>
              <p className="text-green-800">
                • <strong>Market share growth</strong> opportunity in technology sector (+5.1% vs 2.8% overall)
              </p>
              <p className="text-green-800">
                • <strong>Competitive advantage</strong> in deal execution speed and portfolio value creation
              </p>
              <p className="text-green-800">
                • <strong>Watch Alpine Capital</strong> - high threat competitor with healthcare expertise overlap
              </p>
            </div>
            
            <div className="flex items-center space-x-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAction && onAction('export_competitive_report')}
                className="flex items-center space-x-1"
              >
                <Download className="h-4 w-4" />
                <span>Export Report</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAction && onAction('setup_competitor_monitoring')}
                className="flex items-center space-x-1"
              >
                <Eye className="h-4 w-4" />
                <span>Monitor Competitors</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CompetitiveIntelligence;
