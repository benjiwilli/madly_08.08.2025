import React, { useState } from 'react';
import PageScaffold from '../../components/layout/PageScaffold';
import PageToolbar from '../../components/layout/PageToolbar';
import { Breadcrumb, Card, CardContent, CardHeader, CardTitle, Badge, Button } from '../../components/ui';
import { 
  TrendingUp, 
  Search, 
  Database, 
  BarChart3, 
  Target,
  Download,
  RefreshCw,
  Activity,
  AlertCircle,
  ArrowUp,
  Minus,
  LineChart,
  Clock,
  DollarSign,
  ChevronRight
} from '../../lib/iconsSafe';
import {
  AdvancedMarketAnalysisEngine,
  AIPoweredInsightsHub,
  CompetitiveIntelligenceCenter,
  MarketTimingAnalytics,
  TrendForecastingEngine,
  EconomicImpactAnalyzer,
  DealFlowPredictor,
  ValuationIntelligenceHub,
  CompanyIntelligenceCenter,
  ExpertNetworkIntegrator
} from './components';


const MARKET_SECTORS = [
  'Technology', 'Healthcare', 'Financial Services', 'Industrial', 
  'Consumer', 'Energy', 'Real Estate', 'Media & Telecom'
];

const TREND_INDICATORS = {
  BULLISH: { color: 'text-success', bg: 'bg-success/10', label: 'Bullish' },
  NEUTRAL: { color: 'text-warning', bg: 'bg-warning/10', label: 'Neutral' },
  BEARISH: { color: 'text-destructive', bg: 'bg-destructive/10', label: 'Bearish' }
};

export default function MarketIntelligenceCenter() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSector, setSelectedSector] = useState('Technology');
  const [timeframe, setTimeframe] = useState('12m');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  // Sample market intelligence data - in production this would come from APIs
  const [marketData] = useState({
    sectorOverview: {
      totalDealValue: 45600000000,
      dealCount: 1247,
      avgDealSize: 36500000,
      marketSentiment: 'BULLISH',
      trendDirection: 'up',
      quarterlyChange: 0.14
    },
    keyMetrics: {
      multiples: {
        evEbitda: 12.4,
        evRevenue: 3.2,
        priceToSales: 2.8,
        priceToEarnings: 18.6
      },
      trends: {
        dealActivity: 'increasing',
        valuation: 'stable',
        timing: 'favorable',
        competition: 'high'
      }
    },
    recentTransactions: [
      {
        id: 1,
        target: 'TechCorp AI Solutions',
        acquirer: 'Strategic Tech Holdings',
        dealValue: 850000000,
        sector: 'Technology',
        subsector: 'Artificial Intelligence',
        dealType: 'Strategic Acquisition',
        announced: '2024-01-15',
        status: 'Completed',
        multiple: 14.2,
        premium: 0.25
      },
      {
        id: 2,
        target: 'HealthTech Innovations',
        acquirer: 'MedDevice Partners',
        dealValue: 420000000,
        sector: 'Healthcare',
        subsector: 'Medical Technology',
        dealType: 'Financial Acquisition',
        announced: '2024-01-10',
        status: 'Pending',
        multiple: 11.8,
        premium: 0.18
      }
    ],
    marketAlerts: [
      {
        id: 1,
        type: 'opportunity',
        title: 'Healthcare M&A Activity Surge',
        description: 'Healthcare sector showing 28% increase in deal activity',
        urgency: 'medium',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        sector: 'Healthcare'
      },
      {
        id: 2,
        type: 'warning',
        title: 'Tech Valuation Compression',
        description: 'Technology sector multiples declined 8% QoQ',
        urgency: 'high',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        sector: 'Technology'
      }
    ]
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Simulate API refresh with error handling
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simulate occasional network failures
          if (Math.random() > 0.9) {
            reject(new Error('Network error'));
          } else {
            resolve();
          }
        }, 1500);
      });
      
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Refresh failed:', error);
      // You could show a toast notification here
    } finally {
      setRefreshing(false);
    }
  };

  const handleExport = (format) => {
    try {
      console.log(`Exporting market intelligence report in ${format} format`);
      // Implement export functionality
      const filename = `market-intelligence-${selectedSector.toLowerCase()}-${timeframe}-${new Date().toISOString().split('T')[0]}.${format}`;
      console.log(`Export filename: ${filename}`);
      
      // In a real implementation, you would generate and download the file here
      // For now, we'll just log the action
    } catch (error) {
      console.error('Export failed:', error);
    }
  };


  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Market Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Deal Value</p>
                <p className="text-2xl font-bold text-foreground">
                  ${(marketData.sectorOverview.totalDealValue / 1000000000).toFixed(1)}B
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <ArrowUp className="h-4 w-4 text-success mr-1" />
              <span className="text-success">
                +{(marketData.sectorOverview.quarterlyChange * 100).toFixed(1)}% QoQ
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Deal Count</p>
                <p className="text-2xl font-bold text-foreground">
                  {marketData.sectorOverview.dealCount.toLocaleString()}
                </p>
              </div>
              <Activity className="h-8 w-8 text-success" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-success mr-1" />
              <span className="text-success">Active market</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Deal Size</p>
                <p className="text-2xl font-bold text-foreground">
                  ${(marketData.sectorOverview.avgDealSize / 1000000).toFixed(1)}M
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Minus className="h-4 w-4 text-muted-foreground mr-1" />
              <span className="text-muted-foreground">Stable</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Market Sentiment</p>
                <p className="text-2xl font-bold text-foreground">
                  {TREND_INDICATORS[marketData.sectorOverview.marketSentiment].label}
                </p>
              </div>
              <TrendingUp className={`h-8 w-8 ${TREND_INDICATORS[marketData.sectorOverview.marketSentiment].color}`} />
            </div>
            <div className="mt-2">
              <Badge className={TREND_INDICATORS[marketData.sectorOverview.marketSentiment].bg}>
                <span className={TREND_INDICATORS[marketData.sectorOverview.marketSentiment].color}>
                  Favorable conditions
                </span>
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            Market Alerts & Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {marketData.marketAlerts.map((alert) => (
              <div key={alert.id} className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                <div className={`p-1 rounded-full ${
                  alert.type === 'opportunity' ? 'bg-success/10' : 'bg-warning/10'
                }`}>
                  {alert.type === 'opportunity' ? (
                    <TrendingUp className="h-4 w-4 text-success" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-warning" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-foreground">{alert.title}</h4>
                    <span className="text-xs text-muted-foreground">
                      {alert.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
                  <Badge variant="outline" className="mt-2">
                    {alert.sector}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Database className="h-5 w-5 mr-2" />
              Recent Major Transactions
            </div>
            <Button variant="outline" size="sm" onClick={() => setActiveTab('transactions')}>
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Target Company
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Deal Value
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Multiple
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Sector
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {marketData.recentTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-muted/50">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {transaction.target}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {transaction.subsector}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-foreground">
                        ${(transaction.dealValue / 1000000).toFixed(0)}M
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {transaction.dealType}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-foreground">
                        {transaction.multiple}x
                      </div>
                      <div className="text-sm text-muted-foreground">
                        EV/EBITDA
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Badge variant="outline">{transaction.sector}</Badge>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Badge className={
                        transaction.status === 'Completed' ? 'bg-success/10 text-green-800' : 'bg-warning/10 text-yellow-800'
                      }>
                        {transaction.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'trends':
        return (
          <div className="space-y-6">
            <AdvancedMarketAnalysisEngine sector={selectedSector} timeframe={timeframe} onRefresh={handleRefresh} />
            <TrendForecastingEngine sector={selectedSector} timeframe={timeframe} />
            <AIPoweredInsightsHub sector={selectedSector} timeframe={timeframe} />
          </div>
        );
      case 'transactions':
        return (
          <div className="space-y-6">
            <ValuationIntelligenceHub sector={selectedSector} />
            <EconomicImpactAnalyzer sector={selectedSector} />
          </div>
        );
      case 'research':
        return (
          <div className="space-y-6">
            <CompanyIntelligenceCenter sector={selectedSector} />
            <ExpertNetworkIntegrator sector={selectedSector} />
          </div>
        );
      case 'timing':
        return <MarketTimingAnalytics sector={selectedSector} timeframe={timeframe} />;
      case 'competitive':
        return <CompetitiveIntelligenceCenter sector={selectedSector} />;
      case 'analytics':
        return (
          <div className="space-y-6">
            <DealFlowPredictor sector={selectedSector} timeframe={timeframe} />
            <AIPoweredInsightsHub sector={selectedSector} timeframe={timeframe} />
          </div>
        );
      default:
        return renderOverview();
    }
  };

  const tabs = [
    { id: 'overview', label: 'Market Overview', icon: BarChart3 },
    { id: 'trends', label: 'Industry Trends', icon: TrendingUp },
    { id: 'transactions', label: 'Deal Database', icon: Database },
    { id: 'research', label: 'Company Research', icon: Search },
    { id: 'timing', label: 'Market Timing', icon: Clock },
    { id: 'competitive', label: 'Competitive Intel', icon: Target },
    { id: 'analytics', label: 'Advanced Analytics', icon: LineChart }
  ];

  return (
    <PageScaffold
      header={
        <PageToolbar
          title="Market Intelligence Center"
          subtitle="Comprehensive market analysis, deal intelligence, and competitive insights"
          actions={
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button
                variant="outline"
                onClick={() => handleExport('pdf')}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          }
          tabs={tabs.map(t => ({ id: t.id, label: t.label, icon: t.icon }))}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      }
    >
      {/* Breadcrumb under toolbar */}
      <div className="px-4 md:px-6">
        <Breadcrumb className="mt-1" />
      </div>

      {/* Quiet KPI band */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface rhythm-card">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Deal Value</p>
                  <p className="text-2xl font-semibold">
                    ${(marketData.sectorOverview.totalDealValue / 1000000000).toFixed(1)}B
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-primary/5">
                  <DollarSign className="text-primary" size={20} />
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Deal Count</p>
                  <p className="text-2xl font-semibold">
                    {marketData.sectorOverview.dealCount.toLocaleString()}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-success/5">
                  <Activity className="text-success" size={20} />
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                  <p className="text-2xl font-semibold">
                    ${(marketData.sectorOverview.avgDealSize / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-purple-50">
                  <BarChart3 className="text-primary" size={20} />
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Market Sentiment</p>
                  <p className="text-2xl font-semibold">
                    {TREND_INDICATORS[marketData.sectorOverview.marketSentiment].label}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-muted/50">
                  <TrendingUp className={TREND_INDICATORS[marketData.sectorOverview.marketSentiment].color} size={20} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Sector Focus
                </label>
                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {MARKET_SECTORS.map((sector) => (
                    <option key={sector} value={sector}>
                      {sector}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Time Period
                </label>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="3m">Last 3 Months</option>
                  <option value="6m">Last 6 Months</option>
                  <option value="12m">Last 12 Months</option>
                  <option value="24m">Last 24 Months</option>
                </select>
              </div>
              <div className="flex items-end">
                <div className="text-sm text-muted-foreground">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main content surface */}
        <div className="px-4 md:px-6 mt-6">
          <div className="surface-elevated rhythm-card">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12">
                {renderContent()}
              </div>
            </div>
          </div>
        </div>
    </PageScaffold>
  );
}
