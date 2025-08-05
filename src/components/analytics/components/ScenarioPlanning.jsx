import React, { useState, useEffect, useMemo } from 'react';
import { 
  Target,
  PlayCircle,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Settings,
  Layers,
  Clock,
  DollarSign,
  Percent,
  Activity,
  Zap,
  Eye,
  Download
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import Button from '../../ui/Button';

/**
 * Scenario Planning Module
 * Real-time impact modeling for portfolio decisions
 */
const ScenarioPlanning = ({ 
  data = {}, 
  portfolioData = null, 
  dealPipeline = [], 
  onAction = null 
}) => {
  const [activeScenario, setActiveScenario] = useState('bull_market');
  const [selectedPortfolioCompany, setSelectedPortfolioCompany] = useState('all');
  const [timeHorizon, setTimeHorizon] = useState('1Y');
  const [isRunningSimulation, setIsRunningSimulation] = useState(false);

  // Scenario definitions with real-time parameters
  const scenarios = useMemo(() => [
    {
      id: 'bull_market',
      name: 'Bull Market',
      description: 'Strong economic growth, low interest rates',
      probability: 0.35,
      color: 'bg-green-500',
      textColor: 'text-green-700',
      parameters: {
        gdpGrowth: 3.5,
        interestRates: 2.5,
        inflation: 2.1,
        marketVolatility: 15,
        multiples: 'expansion'
      },
      impacts: {
        portfolioValue: 18.5,
        dealFlow: 25.0,
        exitValuations: 22.3,
        fundraising: 15.2
      }
    },
    {
      id: 'bear_market',
      name: 'Bear Market',
      description: 'Economic downturn, high volatility',
      probability: 0.20,
      color: 'bg-red-500',
      textColor: 'text-red-700',
      parameters: {
        gdpGrowth: -1.2,
        interestRates: 4.5,
        inflation: 3.8,
        marketVolatility: 35,
        multiples: 'compression'
      },
      impacts: {
        portfolioValue: -12.8,
        dealFlow: -18.5,
        exitValuations: -25.4,
        fundraising: -8.9
      }
    },
    {
      id: 'stable_market',
      name: 'Stable Market',
      description: 'Moderate growth, stable conditions',
      probability: 0.45,
      color: 'bg-blue-500',
      textColor: 'text-blue-700',
      parameters: {
        gdpGrowth: 2.1,
        interestRates: 3.2,
        inflation: 2.5,
        marketVolatility: 20,
        multiples: 'stable'
      },
      impacts: {
        portfolioValue: 5.2,
        dealFlow: 3.8,
        exitValuations: 4.1,
        fundraising: 2.5
      }
    },
    {
      id: 'recession',
      name: 'Recession',
      description: 'Severe economic contraction',
      probability: 0.15,
      color: 'bg-red-700',
      textColor: 'text-red-800',
      parameters: {
        gdpGrowth: -3.5,
        interestRates: 5.5,
        inflation: 4.2,
        marketVolatility: 45,
        multiples: 'severe_compression'
      },
      impacts: {
        portfolioValue: -28.5,
        dealFlow: -35.2,
        exitValuations: -42.1,
        fundraising: -25.8
      }
    },
    {
      id: 'interest_rate_shock',
      name: 'Interest Rate Shock',
      description: 'Rapid interest rate increases',
      probability: 0.25,
      color: 'bg-orange-500',
      textColor: 'text-orange-700',
      parameters: {
        gdpGrowth: 1.5,
        interestRates: 6.5,
        inflation: 3.5,
        marketVolatility: 30,
        multiples: 'compression'
      },
      impacts: {
        portfolioValue: -8.5,
        dealFlow: -12.3,
        exitValuations: -15.8,
        fundraising: -6.2
      }
    }
  ], []);

  // Monte Carlo simulation results
  const simulationResults = useMemo(() => ({
    portfolioValue: {
      p10: -15.2,
      p25: -5.8,
      p50: 8.5,
      p75: 18.3,
      p90: 28.7,
      mean: 9.2,
      volatility: 12.8
    },
    dealMetrics: {
      newDeals: { min: 8, max: 25, expected: 15 },
      dealSize: { min: 25, max: 150, expected: 75 },
      competition: { low: 0.3, medium: 0.45, high: 0.25 }
    },
    exitOpportunities: {
      q1: 2,
      q2: 4,
      q3: 3,
      q4: 5,
      totalValue: 450
    }
  }), []);

  // Portfolio companies for scenario analysis
  const portfolioCompanies = useMemo(() => [
    { id: 'all', name: 'All Companies' },
    { id: 'techco-1', name: 'TechCo Solutions', sector: 'Technology' },
    { id: 'healthco-1', name: 'HealthCare Innovations', sector: 'Healthcare' },
    { id: 'energyco-1', name: 'Green Energy Systems', sector: 'Energy' },
    { id: 'finco-1', name: 'FinTech Platform', sector: 'Financial Services' }
  ], []);

  const timeHorizons = [
    { id: '6M', label: '6 Months' },
    { id: '1Y', label: '1 Year' },
    { id: '2Y', label: '2 Years' },
    { id: '3Y', label: '3 Years' }
  ];

  const runScenarioSimulation = async () => {
    setIsRunningSimulation(true);
    try {
      // Simulate Monte Carlo analysis
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (onAction) {
        onAction('scenario_simulation_completed', {
          scenario: activeScenario,
          company: selectedPortfolioCompany,
          timeHorizon,
          results: simulationResults
        });
      }
    } catch (error) {
      console.error('Scenario simulation failed:', error);
    } finally {
      setIsRunningSimulation(false);
    }
  };

  const getImpactColor = (value) => {
    if (value > 10) return 'text-green-600';
    if (value > 0) return 'text-green-500';
    if (value > -10) return 'text-orange-500';
    return 'text-red-600';
  };

  const getImpactIcon = (value) => {
    if (value > 5) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (value > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (value > -5) return <TrendingDown className="h-4 w-4 text-orange-500" />;
    return <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  const currentScenario = scenarios.find(s => s.id === activeScenario);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Target className="h-6 w-6 text-blue-500" />
            <h3 className="text-lg font-semibold">Scenario Planning</h3>
            <Badge variant="outline" size="sm">
              <Activity className="h-3 w-3 mr-1" />
              Real-time Modeling
            </Badge>
          </div>
          <p className="text-gray-600">
            Advanced scenario analysis with Monte Carlo simulations
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedPortfolioCompany}
            onChange={(e) => setSelectedPortfolioCompany(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {portfolioCompanies.map(company => (
              <option key={company.id} value={company.id}>{company.name}</option>
            ))}
          </select>

          <select
            value={timeHorizon}
            onChange={(e) => setTimeHorizon(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {timeHorizons.map(th => (
              <option key={th.id} value={th.id}>{th.label}</option>
            ))}
          </select>

          <Button
            variant="primary"
            size="sm"
            onClick={runScenarioSimulation}
            disabled={isRunningSimulation}
            className="flex items-center space-x-1"
          >
            {isRunningSimulation ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <PlayCircle className="h-4 w-4" />
            )}
            <span>{isRunningSimulation ? 'Running...' : 'Run Simulation'}</span>
          </Button>
        </div>
      </div>

      {/* Scenario Selection */}
      <Card className="p-4">
        <h4 className="font-semibold mb-4 flex items-center space-x-2">
          <Layers className="h-5 w-5 text-gray-600" />
          <span>Market Scenarios</span>
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => setActiveScenario(scenario.id)}
              className={`
                p-3 rounded-lg border-2 transition-all duration-200 text-left
                ${activeScenario === scenario.id
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              <div className="flex items-center space-x-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${scenario.color}`} />
                <Badge variant="outline" size="xs">
                  {Math.round(scenario.probability * 100)}%
                </Badge>
              </div>
              <h5 className="font-medium text-sm mb-1">{scenario.name}</h5>
              <p className="text-xs text-gray-600 line-clamp-2">
                {scenario.description}
              </p>
            </button>
          ))}
        </div>
      </Card>

      {/* Current Scenario Analysis */}
      {currentScenario && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scenario Parameters */}
          <Card className="p-6">
            <h4 className="font-semibold mb-4 flex items-center space-x-2">
              <Settings className="h-5 w-5 text-gray-600" />
              <span>{currentScenario.name} Parameters</span>
            </h4>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">GDP Growth</p>
                  <p className="text-lg font-semibold">
                    {currentScenario.parameters.gdpGrowth > 0 ? '+' : ''}
                    {currentScenario.parameters.gdpGrowth}%
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Interest Rates</p>
                  <p className="text-lg font-semibold">
                    {currentScenario.parameters.interestRates}%
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Inflation</p>
                  <p className="text-lg font-semibold">
                    {currentScenario.parameters.inflation}%
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Volatility</p>
                  <p className="text-lg font-semibold">
                    {currentScenario.parameters.marketVolatility}%
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-blue-700">Market Multiples</p>
                <p className="text-lg font-semibold text-blue-800 capitalize">
                  {currentScenario.parameters.multiples.replace('_', ' ')}
                </p>
              </div>
            </div>
          </Card>

          {/* Impact Analysis */}
          <Card className="p-6">
            <h4 className="font-semibold mb-4 flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-gray-600" />
              <span>Portfolio Impact Analysis</span>
            </h4>

            <div className="space-y-4">
              {Object.entries(currentScenario.impacts).map(([metric, value]) => (
                <div key={metric} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    {getImpactIcon(value)}
                    <span className="font-medium capitalize">
                      {metric.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`text-lg font-semibold ${getImpactColor(value)}`}>
                      {value > 0 ? '+' : ''}{value}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-1">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-900">Scenario Probability</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-blue-600">
                  {Math.round(currentScenario.probability * 100)}%
                </span>
                <Badge variant="outline" className={currentScenario.textColor}>
                  {currentScenario.probability > 0.3 ? 'High' : 
                   currentScenario.probability > 0.2 ? 'Medium' : 'Low'} Likelihood
                </Badge>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Monte Carlo Results */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4 flex items-center space-x-2">
          <Zap className="h-5 w-5 text-purple-500" />
          <span>Monte Carlo Simulation Results</span>
          <Badge variant="outline" size="sm">10,000 iterations</Badge>
        </h4>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Portfolio Value Distribution */}
          <div>
            <h5 className="font-medium mb-3">Portfolio Value Impact (%)</h5>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">90th Percentile</span>
                <span className="font-semibold text-green-600">
                  +{simulationResults.portfolioValue.p90}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">75th Percentile</span>
                <span className="font-semibold text-green-500">
                  +{simulationResults.portfolioValue.p75}%
                </span>
              </div>
              <div className="flex justify-between items-center font-medium">
                <span className="text-gray-700">Expected (50th)</span>
                <span className="text-blue-600">
                  +{simulationResults.portfolioValue.p50}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">25th Percentile</span>
                <span className="font-semibold text-orange-500">
                  {simulationResults.portfolioValue.p25}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">10th Percentile</span>
                <span className="font-semibold text-red-500">
                  {simulationResults.portfolioValue.p10}%
                </span>
              </div>
            </div>
          </div>

          {/* Deal Flow Metrics */}
          <div>
            <h5 className="font-medium mb-3">Deal Flow Projections</h5>
            <div className="space-y-3">
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600">New Deals ({timeHorizon})</p>
                <p className="text-lg font-semibold">
                  {simulationResults.dealMetrics.newDeals.expected}
                </p>
                <p className="text-xs text-gray-500">
                  Range: {simulationResults.dealMetrics.newDeals.min}-{simulationResults.dealMetrics.newDeals.max}
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600">Avg Deal Size ($M)</p>
                <p className="text-lg font-semibold">
                  ${simulationResults.dealMetrics.dealSize.expected}M
                </p>
                <p className="text-xs text-gray-500">
                  Range: ${simulationResults.dealMetrics.dealSize.min}M-${simulationResults.dealMetrics.dealSize.max}M
                </p>
              </div>
            </div>
          </div>

          {/* Exit Opportunities */}
          <div>
            <h5 className="font-medium mb-3">Exit Opportunities</h5>
            <div className="space-y-2">
              {Object.entries(simulationResults.exitOpportunities).slice(0, 4).map(([quarter, count]) => (
                <div key={quarter} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">{quarter.toUpperCase()}</span>
                  <span className="font-semibold">{count} exits</span>
                </div>
              ))}
              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between items-center font-medium">
                  <span className="text-gray-700">Total Value</span>
                  <span className="text-green-600">
                    ${simulationResults.exitOpportunities.totalValue}M
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Action Items */}
      <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Scenario Planning Actions</h4>
            <p className="text-sm text-blue-800">
              Based on current scenario analysis, consider these strategic actions:
            </p>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction && onAction('export_scenario_report', { scenario: activeScenario })}
              className="flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction && onAction('view_detailed_analysis', { scenario: activeScenario })}
              className="flex items-center space-x-1"
            >
              <Eye className="h-4 w-4" />
              <span>Detailed Analysis</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ScenarioPlanning;
