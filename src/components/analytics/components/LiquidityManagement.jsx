import React, { useState, useMemo } from 'react';
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  Calendar,
  Clock,
  Target,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  CreditCard,
  Building,
  Zap,
  Eye,
  Download,
  RefreshCw,
  Settings
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import Button from '../../ui/Button';

/**
 * Liquidity Management Module
 * Cash flow forecasting and capital deployment optimization
 */
const LiquidityManagement = ({ 
  data = {}, 
  portfolioData = null, 
  dealPipeline = [], 
  onAction = null 
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('12M');
  const [selectedView, setSelectedView] = useState('forecast');
  const [selectedFund, setSelectedFund] = useState('all');

  const timeframes = [
    { id: '6M', label: '6 Months' },
    { id: '12M', label: '12 Months' },
    { id: '18M', label: '18 Months' },
    { id: '24M', label: '24 Months' },
    { id: '36M', label: '3 Years' }
  ];

  const views = [
    { id: 'forecast', label: 'Cash Flow Forecast', icon: BarChart3 },
    { id: 'deployment', label: 'Capital Deployment', icon: Target },
    { id: 'liquidity', label: 'Liquidity Analysis', icon: Wallet },
    { id: 'funding', label: 'Funding Strategy', icon: Building }
  ];

  const funds = [
    { id: 'all', label: 'All Funds' },
    { id: 'fund-iv', label: 'Fund IV' },
    { id: 'fund-v', label: 'Fund V' },
    { id: 'growth-fund', label: 'Growth Fund' },
    { id: 'opportunity-fund', label: 'Opportunity Fund' }
  ];

  // Liquidity Overview
  const liquidityOverview = useMemo(() => ({
    totalLiquidity: 347.5,
    availableCash: 125.8,
    undrawnCommitments: 221.7,
    deploymentRate: 68.5,
    liquidityRatio: 2.4,
    burnRate: 12.3,
    cashRunway: 28.2
  }), []);

  // Cash Flow Forecast
  const cashFlowForecast = useMemo(() => [
    {
      period: 'Q1 2024',
      inflows: { total: 85.5, distributions: 65.2, management_fees: 8.3, other: 12.0 },
      outflows: { total: 92.3, investments: 75.0, expenses: 12.8, distributions: 4.5 },
      netFlow: -6.8,
      cumulativeCash: 118.7
    },
    {
      period: 'Q2 2024',
      inflows: { total: 120.8, distributions: 95.5, management_fees: 8.5, other: 16.8 },
      outflows: { total: 105.2, investments: 85.0, expenses: 13.2, distributions: 7.0 },
      netFlow: 15.6,
      cumulativeCash: 134.3
    },
    {
      period: 'Q3 2024',
      inflows: { total: 75.2, distributions: 58.0, management_fees: 8.2, other: 9.0 },
      outflows: { total: 110.5, investments: 95.0, expenses: 11.5, distributions: 4.0 },
      netFlow: -35.3,
      cumulativeCash: 99.0
    },
    {
      period: 'Q4 2024',
      inflows: { total: 145.0, distributions: 125.0, management_fees: 8.7, other: 11.3 },
      outflows: { total: 78.5, investments: 60.0, expenses: 13.5, distributions: 5.0 },
      netFlow: 66.5,
      cumulativeCash: 165.5
    }
  ], []);

  // Capital Deployment Analysis
  const capitalDeployment = useMemo(() => ({
    totalCommitted: 850.0,
    totalDeployed: 582.2,
    deploymentRate: 68.5,
    averageDealSize: 45.8,
    pipelineValue: 275.0,
    quarterlyTargets: {
      q1: { target: 65.0, actual: 75.0, variance: 15.4 },
      q2: { target: 70.0, actual: 85.0, variance: 21.4 },
      q3: { target: 80.0, actual: 95.0, variance: 18.8 },
      q4: { target: 75.0, actual: null, variance: null }
    },
    sectorAllocation: [
      { sector: 'Technology', allocated: 35.2, deployed: 28.5, remaining: 6.7 },
      { sector: 'Healthcare', allocated: 25.8, deployed: 22.1, remaining: 3.7 },
      { sector: 'Industrial', allocated: 20.5, deployed: 18.9, remaining: 1.6 },
      { sector: 'Financial Services', allocated: 18.5, deployed: 12.7, remaining: 5.8 }
    ]
  }), []);

  // Funding Requirements
  const fundingRequirements = useMemo(() => ({
    immediate: { amount: 85.0, confidence: 'high', timing: '0-3 months' },
    shortTerm: { amount: 145.0, confidence: 'medium', timing: '3-6 months' },
    mediumTerm: { amount: 220.0, confidence: 'medium', timing: '6-12 months' },
    longTerm: { amount: 180.0, confidence: 'low', timing: '12+ months' },
    totalPipeline: 630.0,
    fundingGap: 95.5,
    nextFundraise: { target: 1200.0, timeline: '18 months', probability: 0.85 }
  }), []);

  // Liquidity Events
  const liquidityEvents = useMemo(() => [
    {
      id: 'exit-1',
      company: 'TechCo Solutions',
      type: 'IPO',
      expectedDate: '2024-06-15',
      expectedValue: 125.0,
      probability: 0.78,
      status: 'in_process'
    },
    {
      id: 'exit-2',
      company: 'HealthCare Innovations',
      type: 'Strategic Sale',
      expectedDate: '2024-09-30',
      expectedValue: 85.0,
      probability: 0.65,
      status: 'under_negotiation'
    },
    {
      id: 'exit-3',
      company: 'Green Energy Systems',
      type: 'Secondary Sale',
      expectedDate: '2024-12-31',
      expectedValue: 95.0,
      probability: 0.45,
      status: 'exploratory'
    }
  ], []);

  // Risk Factors
  const liquidityRisks = useMemo(() => [
    {
      risk: 'Market Volatility',
      impact: 'high',
      probability: 0.35,
      mitigation: 'Diversified exit timeline and strategy',
      financialImpact: -45.0
    },
    {
      risk: 'LP Capital Call Delays',
      impact: 'medium',
      probability: 0.25,
      mitigation: 'Credit facility and bridge financing',
      financialImpact: -15.0
    },
    {
      risk: 'Deal Competition',
      impact: 'medium',
      probability: 0.60,
      mitigation: 'Pre-negotiated terms and fast execution',
      financialImpact: -25.0
    }
  ], []);

  const getFlowColor = (value) => {
    if (value > 20) return 'text-green-600';
    if (value > 0) return 'text-green-500';
    if (value > -20) return 'text-orange-500';
    return 'text-red-600';
  };

  const getFlowIcon = (value) => {
    if (value > 0) return <ArrowUpRight className="h-4 w-4 text-green-500" />;
    return <ArrowDownRight className="h-4 w-4 text-red-500" />;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'in_process':
        return <Badge variant="warning">In Process</Badge>;
      case 'under_negotiation':
        return <Badge variant="secondary">Negotiating</Badge>;
      case 'exploratory':
        return <Badge variant="outline">Exploratory</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRiskColor = (impact) => {
    switch (impact) {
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

  const renderCashFlowForecast = () => (
    <div className="space-y-6">
      {/* Cash Flow Chart */}
      <Card className="p-6">
        <h5 className="font-semibold mb-4 flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          <span>Quarterly Cash Flow Forecast</span>
        </h5>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2">Period</th>
                <th className="text-right py-2">Inflows</th>
                <th className="text-right py-2">Outflows</th>
                <th className="text-right py-2">Net Flow</th>
                <th className="text-right py-2">Cumulative Cash</th>
              </tr>
            </thead>
            <tbody>
              {cashFlowForecast.map((period) => (
                <tr key={period.period} className="border-b border-gray-100">
                  <td className="py-3 font-medium">{period.period}</td>
                  <td className="text-right py-3 text-green-600 font-semibold">
                    ${period.inflows.total}M
                  </td>
                  <td className="text-right py-3 text-red-600 font-semibold">
                    ${period.outflows.total}M
                  </td>
                  <td className={`text-right py-3 font-semibold flex items-center justify-end space-x-1 ${getFlowColor(period.netFlow)}`}>
                    {getFlowIcon(period.netFlow)}
                    <span>${Math.abs(period.netFlow)}M</span>
                  </td>
                  <td className="text-right py-3 font-semibold">
                    ${period.cumulativeCash}M
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Cash Flow Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h5 className="font-semibold mb-3 text-green-700">Average Quarterly Inflows</h5>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Distributions</span>
              <span className="font-semibold">$85.9M (75%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Management Fees</span>
              <span className="font-semibold">$8.4M (7%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Other Income</span>
              <span className="font-semibold">$12.3M (18%)</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h5 className="font-semibold mb-3 text-red-700">Average Quarterly Outflows</h5>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">New Investments</span>
              <span className="font-semibold">$78.8M (82%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Operating Expenses</span>
              <span className="font-semibold">$12.8M (13%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">LP Distributions</span>
              <span className="font-semibold">$5.1M (5%)</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderCapitalDeployment = () => (
    <div className="space-y-6">
      {/* Deployment Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <h5 className="font-semibold text-gray-700 mb-2">Total Committed</h5>
          <p className="text-2xl font-bold text-blue-600">${capitalDeployment.totalCommitted}M</p>
        </Card>
        <Card className="p-4 text-center">
          <h5 className="font-semibold text-gray-700 mb-2">Deployed</h5>
          <p className="text-2xl font-bold text-green-600">${capitalDeployment.totalDeployed}M</p>
        </Card>
        <Card className="p-4 text-center">
          <h5 className="font-semibold text-gray-700 mb-2">Deployment Rate</h5>
          <p className="text-2xl font-bold text-purple-600">{capitalDeployment.deploymentRate}%</p>
        </Card>
        <Card className="p-4 text-center">
          <h5 className="font-semibold text-gray-700 mb-2">Pipeline Value</h5>
          <p className="text-2xl font-bold text-orange-600">${capitalDeployment.pipelineValue}M</p>
        </Card>
      </div>

      {/* Quarterly Performance */}
      <Card className="p-6">
        <h5 className="font-semibold mb-4">Quarterly Deployment Performance</h5>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {Object.entries(capitalDeployment.quarterlyTargets).map(([quarter, data]) => (
            <div key={quarter} className="bg-gray-50 p-4 rounded-lg">
              <h6 className="font-medium mb-2 uppercase">{quarter}</h6>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Target</span>
                  <span className="font-semibold">${data.target}M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Actual</span>
                  <span className="font-semibold">
                    {data.actual ? `$${data.actual}M` : 'TBD'}
                  </span>
                </div>
                {data.variance && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Variance</span>
                    <span className={`font-semibold ${data.variance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {data.variance > 0 ? '+' : ''}{data.variance}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Sector Allocation */}
      <Card className="p-6">
        <h5 className="font-semibold mb-4">Sector Capital Allocation</h5>
        <div className="space-y-4">
          {capitalDeployment.sectorAllocation.map((sector) => (
            <div key={sector.sector} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h6 className="font-medium">{sector.sector}</h6>
                <Badge variant="outline" size="sm">
                  {Math.round((sector.deployed / sector.allocated) * 100)}% deployed
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Allocated</p>
                  <p className="font-semibold">${sector.allocated}M</p>
                </div>
                <div>
                  <p className="text-gray-600">Deployed</p>
                  <p className="font-semibold text-green-600">${sector.deployed}M</p>
                </div>
                <div>
                  <p className="text-gray-600">Remaining</p>
                  <p className="font-semibold text-blue-600">${sector.remaining}M</p>
                </div>
              </div>
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(sector.deployed / sector.allocated) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <DollarSign className="h-6 w-6 text-indigo-500" />
            <h3 className="text-lg font-semibold">Liquidity Management</h3>
            <Badge variant="outline" size="sm">
              <Activity className="h-3 w-3 mr-1" />
              Real-time Tracking
            </Badge>
          </div>
          <p className="text-gray-600">
            Cash flow forecasting and capital deployment optimization
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedFund}
            onChange={(e) => setSelectedFund(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {funds.map(fund => (
              <option key={fund.id} value={fund.id}>{fund.label}</option>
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
            onClick={() => onAction && onAction('refresh_liquidity_data')}
            className="flex items-center space-x-1"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Update</span>
          </Button>
        </div>
      </div>

      {/* Liquidity Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200">
          <div className="text-center">
            <h4 className="font-semibold text-indigo-900 mb-2">Total Liquidity</h4>
            <div className="text-3xl font-bold text-indigo-600 mb-1">
              ${liquidityOverview.totalLiquidity}M
            </div>
            <p className="text-sm text-indigo-700">Available Resources</p>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Wallet className="h-5 w-5 text-green-600" />
            <h4 className="font-semibold">Available Cash</h4>
          </div>
          <div className="text-2xl font-bold text-green-600">
            ${liquidityOverview.availableCash}M
          </div>
          <p className="text-sm text-gray-600">Ready to deploy</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <h4 className="font-semibold">Undrawn Commitments</h4>
          </div>
          <div className="text-2xl font-bold text-blue-600">
            ${liquidityOverview.undrawnCommitments}M
          </div>
          <p className="text-sm text-gray-600">LP commitments</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold">Cash Runway</h4>
          </div>
          <div className="text-2xl font-bold text-purple-600">
            {liquidityOverview.cashRunway} months
          </div>
          <p className="text-sm text-gray-600">At current burn rate</p>
        </Card>
      </div>

      {/* View Selection */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {views.map((view) => {
            const Icon = view.icon;
            const isActive = selectedView === view.id;
            
            return (
              <button
                key={view.id}
                onClick={() => setSelectedView(view.id)}
                className={`
                  p-3 rounded-lg border-2 transition-all duration-200 text-left
                  ${isActive 
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <Icon className="h-4 w-4 text-indigo-600" />
                  <Badge variant="outline" size="xs">Active</Badge>
                </div>
                <h5 className="font-medium text-sm">{view.label}</h5>
              </button>
            );
          })}
        </div>
      </Card>

      {/* View-specific Content */}
      <Card className="min-h-[500px]">
        {selectedView === 'forecast' && renderCashFlowForecast()}
        {selectedView === 'deployment' && renderCapitalDeployment()}
        {selectedView === 'liquidity' && (
          <div className="p-6">
            <h4 className="font-semibold mb-4">Liquidity Analysis</h4>
            <p className="text-gray-600">Detailed liquidity metrics and analysis coming soon...</p>
          </div>
        )}
        {selectedView === 'funding' && (
          <div className="p-6">
            <h4 className="font-semibold mb-4">Funding Strategy</h4>
            <p className="text-gray-600">Funding requirements and strategy analysis coming soon...</p>
          </div>
        )}
      </Card>

      {/* Liquidity Events */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4 flex items-center space-x-2">
          <Target className="h-5 w-5 text-green-600" />
          <span>Upcoming Liquidity Events</span>
        </h4>

        <div className="space-y-4">
          {liquidityEvents.map((event) => (
            <div key={event.id} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <h5 className="font-semibold">{event.company}</h5>
                  <Badge variant="outline">{event.type}</Badge>
                  {getStatusBadge(event.status)}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">${event.expectedValue}M</p>
                  <p className="text-sm text-gray-600">{Math.round(event.probability * 100)}% probability</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Expected: {new Date(event.expectedDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Liquidity Risks */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4 flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <span>Liquidity Risk Factors</span>
        </h4>

        <div className="space-y-3">
          {liquidityRisks.map((risk, index) => (
            <div key={index} className={`p-3 rounded-lg ${getRiskColor(risk.impact)}`}>
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium">{risk.risk}</h5>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={risk.impact === 'high' ? 'destructive' : 
                             risk.impact === 'medium' ? 'warning' : 'secondary'}
                    size="sm"
                  >
                    {risk.impact.toUpperCase()} Impact
                  </Badge>
                  <span className="text-sm font-semibold">
                    {Math.round(risk.probability * 100)}%
                  </span>
                </div>
              </div>
              <p className="text-sm mb-2">{risk.mitigation}</p>
              <p className="text-sm font-semibold">
                Potential Impact: ${Math.abs(risk.financialImpact)}M
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Action Items */}
      <Card className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-indigo-900 mb-2">Liquidity Management Actions</h4>
            <p className="text-sm text-indigo-800">
              Monitor cash flow closely and optimize capital deployment timing
            </p>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction && onAction('export_liquidity_report')}
              className="flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction && onAction('view_liquidity_details')}
              className="flex items-center space-x-1"
            >
              <Eye className="h-4 w-4" />
              <span>Details</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default LiquidityManagement;
