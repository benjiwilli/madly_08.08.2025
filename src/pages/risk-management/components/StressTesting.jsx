import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Activity, 
  BarChart3,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Download,
  Settings,
  Eye,
  Calendar,
  Target,
  Zap,
  Globe,
  DollarSign,
  Percent,
  Building,
  ArrowDown,
  ArrowUp,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  FileText,
  Filter
} from 'lucide-react';

const SCENARIO_TYPES = {
  MARKET_CRASH: { name: 'Market Crash', severity: 'SEVERE', color: 'text-destructive' },
  RECESSION: { name: 'Economic Recession', severity: 'MODERATE', color: 'text-warning' },
  INTEREST_RATE: { name: 'Interest Rate Shock', severity: 'MODERATE', color: 'text-warning' },
  SECTOR_STRESS: { name: 'Sector-Specific Stress', severity: 'MILD', color: 'text-primary' },
  LIQUIDITY_CRISIS: { name: 'Liquidity Crisis', severity: 'SEVERE', color: 'text-destructive' },
  CREDIT_CRISIS: { name: 'Credit Crisis', severity: 'SEVERE', color: 'text-red-800' },
  CUSTOM: { name: 'Custom Scenario', severity: 'VARIABLE', color: 'text-primary' }
};

export default function StressTesting() {
  const [selectedScenario, setSelectedScenario] = useState('MARKET_CRASH');
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showResults, setShowResults] = useState(true);

  // Sample stress testing data
  const stressTestData = useMemo(() => ({
    scenarios: [
      {
        id: 'MARKET_CRASH',
        name: 'Global Market Crash',
        description: '40% equity market decline, credit spreads widen 300bps',
        severity: 'SEVERE',
        parameters: {
          equityDecline: -40,
          creditSpreadIncrease: 300,
          volatilityIncrease: 150,
          correlationIncrease: 0.3
        },
        results: {
          portfolioLoss: -28.5,
          var95: 8.2,
          expectedShortfall: 12.1,
          liquidityRatio: 0.35,
          capitalRatio: 0.62,
          worstCompany: 'TechCorp Inc.',
          worstSector: 'Technology',
          timeToRecover: 18
        },
        lastRun: '2024-01-15',
        status: 'COMPLETED'
      },
      {
        id: 'RECESSION',
        name: 'Economic Recession',
        description: 'GDP decline 3.5%, unemployment rises to 12%',
        severity: 'MODERATE',
        parameters: {
          gdpDecline: -3.5,
          unemploymentIncrease: 5,
          inflationDecrease: -1.2,
          consumerSpendingDecline: -8
        },
        results: {
          portfolioLoss: -18.2,
          var95: 6.1,
          expectedShortfall: 8.9,
          liquidityRatio: 0.45,
          capitalRatio: 0.71,
          worstCompany: 'RetailChain',
          worstSector: 'Consumer Goods',
          timeToRecover: 12
        },
        lastRun: '2024-01-10',
        status: 'COMPLETED'
      },
      {
        id: 'INTEREST_RATE',
        name: 'Interest Rate Shock',
        description: 'Fed funds rate increases 500bps over 6 months',
        severity: 'MODERATE',
        parameters: {
          rateIncrease: 500,
          bondPriceDecline: -25,
          mortgageRateIncrease: 300,
          corporateSpreadIncrease: 150
        },
        results: {
          portfolioLoss: -15.7,
          var95: 5.8,
          expectedShortfall: 7.2,
          liquidityRatio: 0.52,
          capitalRatio: 0.74,
          worstCompany: 'FinanceGroup',
          worstSector: 'Financial Services',
          timeToRecover: 9
        },
        lastRun: '2024-01-12',
        status: 'COMPLETED'
      },
      {
        id: 'SECTOR_STRESS',
        name: 'Technology Sector Crash',
        description: 'Technology sector declines 60%, regulatory crackdown',
        severity: 'MILD',
        parameters: {
          sectorDecline: -60,
          regulatoryImpact: -20,
          valuationCompression: -40,
          earningsDecline: -35
        },
        results: {
          portfolioLoss: -21.3,
          var95: 7.4,
          expectedShortfall: 9.8,
          liquidityRatio: 0.41,
          capitalRatio: 0.68,
          worstCompany: 'TechCorp Inc.',
          worstSector: 'Technology',
          timeToRecover: 15
        },
        lastRun: '2024-01-08',
        status: 'COMPLETED'
      }
    ],
    currentResults: {
      scenario: 'MARKET_CRASH',
      overallImpact: {
        portfolioValue: 2500000000,
        stressedValue: 1787500000,
        absoluteLoss: 712500000,
        percentageLoss: -28.5,
        recoveryTime: 18
      },
      companyImpacts: [
        {
          name: 'TechCorp Inc.',
          currentValue: 875000000,
          stressedValue: 567500000,
          loss: -35.1,
          riskContribution: 12.8
        },
        {
          name: 'GreenEnergy Ltd.',
          currentValue: 625000000,
          stressedValue: 468750000,
          loss: -25.0,
          riskContribution: 8.2
        },
        {
          name: 'FinanceGroup',
          currentValue: 500000000,
          stressedValue: 350000000,
          loss: -30.0,
          riskContribution: 9.1
        },
        {
          name: 'ManufacturingCo',
          currentValue: 300000000,
          stressedValue: 225000000,
          loss: -25.0,
          riskContribution: 4.7
        },
        {
          name: 'RetailChain',
          currentValue: 200000000,
          stressedValue: 176000000,
          loss: -12.0,
          riskContribution: 1.9
        }
      ],
      sectorImpacts: [
        { sector: 'Technology', loss: -35.1, contribution: 42.3 },
        { sector: 'Financial Services', loss: -30.0, contribution: 23.1 },
        { sector: 'Energy', loss: -25.0, contribution: 18.7 },
        { sector: 'Manufacturing', loss: -25.0, contribution: 11.2 },
        { sector: 'Retail', loss: -12.0, contribution: 4.7 }
      ],
      riskMetrics: {
        var95: 8.2,
        var99: 12.8,
        expectedShortfall: 12.1,
        conditionalVaR: 15.4,
        maximumDrawdown: 32.1,
        sharpeRatio: -0.82,
        liquidityRatio: 0.35,
        capitalAdequacy: 0.62
      }
    },
    historicalTests: [
      {
        date: '2024-01-15',
        scenario: 'Market Crash',
        loss: -28.5,
        status: 'PASSED',
        notes: 'Within risk appetite'
      },
      {
        date: '2024-01-10',
        scenario: 'Recession',
        loss: -18.2,
        status: 'PASSED',
        notes: 'Acceptable loss level'
      },
      {
        date: '2024-01-05',
        scenario: 'Interest Rate Shock',
        loss: -15.7,
        status: 'PASSED',
        notes: 'Low impact scenario'
      },
      {
        date: '2023-12-28',
        scenario: 'Sector Stress',
        loss: -21.3,
        status: 'WARNING',
        notes: 'High tech concentration risk'
      }
    ]
  }), []);

  const formatCurrency = (value) => {
    if (Math.abs(value) >= 1000000000) return `$${(value / 1000000000).toFixed(1)}B`;
    if (Math.abs(value) >= 1000000) return `$${(value / 1000000).toFixed(0)}M`;
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const runStressTest = async () => {
    setIsRunning(true);
    setProgress(0);
    
    // Simulate stress test execution
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          setShowResults(true);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PASSED': return 'text-success bg-success/5';
      case 'WARNING': return 'text-warning bg-warning/5';
      case 'FAILED': return 'text-destructive bg-destructive/5';
      default: return 'text-muted-foreground bg-muted/50';
    }
  };

  const renderScenarioConfiguration = () => {
    const scenario = stressTestData.scenarios.find(s => s.id === selectedScenario);
    
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Scenario Configuration
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={runStressTest}
                disabled={isRunning}
                className="flex items-center gap-2"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run Test
                  </>
                )}
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Select Scenario</label>
              <select 
                value={selectedScenario} 
                onChange={(e) => setSelectedScenario(e.target.value)}
                className="w-full border border-border rounded px-3 py-2"
              >
                {Object.entries(SCENARIO_TYPES).map(([key, value]) => (
                  <option key={key} value={key}>{value.name}</option>
                ))}
              </select>
            </div>
            
            {scenario && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Scenario Details</h4>
                  <div className="p-3 border border-border rounded bg-muted/30">
                    <p className="text-sm mb-2">{scenario.description}</p>
                    <div className="flex items-center gap-2">
                      <Badge className={SCENARIO_TYPES[scenario.id].color}>
                        {scenario.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Last run: {scenario.lastRun}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Key Parameters</h4>
                  <div className="space-y-2">
                    {Object.entries(scenario.parameters).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="font-medium">
                          {typeof value === 'number' ? `${value > 0 ? '+' : ''}${value}${key.includes('rate') || key.includes('Decline') || key.includes('Increase') ? '%' : key.includes('bps') ? 'bps' : ''}` : value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {isRunning && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Running stress test...</span>
                  <span className="text-sm text-muted-foreground">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderResults = () => {
    if (!showResults) return null;
    
    const { currentResults } = stressTestData;
    
    return (
      <div className="space-y-6">
        {/* Overall Impact */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Overall Portfolio Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Current Value</p>
                <p className="text-xl font-bold">{formatCurrency(currentResults.overallImpact.portfolioValue)}</p>
              </div>
              <div className="text-center p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Stressed Value</p>
                <p className="text-xl font-bold text-destructive">{formatCurrency(currentResults.overallImpact.stressedValue)}</p>
              </div>
              <div className="text-center p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Absolute Loss</p>
                <p className="text-xl font-bold text-destructive">{formatCurrency(currentResults.overallImpact.absoluteLoss)}</p>
              </div>
              <div className="text-center p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Percentage Loss</p>
                <div className="flex items-center justify-center gap-2">
                  <ArrowDown className="w-4 h-4 text-destructive" />
                  <p className="text-xl font-bold text-destructive">{currentResults.overallImpact.percentageLoss}%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Stress Test Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">VaR (95%)</p>
                <p className="text-2xl font-bold text-destructive">{currentResults.riskMetrics.var95}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Shortfall</p>
                <p className="text-2xl font-bold text-destructive">{currentResults.riskMetrics.expectedShortfall}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Max Drawdown</p>
                <p className="text-2xl font-bold text-destructive">{currentResults.riskMetrics.maximumDrawdown}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Liquidity Ratio</p>
                <p className="text-2xl font-bold text-warning">{currentResults.riskMetrics.liquidityRatio}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Capital Adequacy</p>
                <p className="text-2xl font-bold text-warning">{currentResults.riskMetrics.capitalAdequacy}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                <p className="text-2xl font-bold text-destructive">{currentResults.riskMetrics.sharpeRatio}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">VaR (99%)</p>
                <p className="text-2xl font-bold text-destructive">{currentResults.riskMetrics.var99}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Recovery Time</p>
                <p className="text-2xl font-bold">{currentResults.overallImpact.recoveryTime}m</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Company Impact Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Company Impact Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currentResults.companyImpacts.map((company, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div>
                      <h4 className="font-medium">{company.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(company.currentValue)} → {formatCurrency(company.stressedValue)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <ArrowDown className="w-4 h-4 text-destructive" />
                        <span className="font-bold text-destructive">{company.loss}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Risk: {company.riskContribution}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Sector Impact Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currentResults.sectorImpacts.map((sector, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{sector.sector}</span>
                      <div className="flex items-center gap-2">
                        <ArrowDown className="w-4 h-4 text-destructive" />
                        <span className="font-bold text-destructive">{sector.loss}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-red-600 h-2 rounded-full" 
                        style={{ width: `${sector.contribution}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Contribution to total loss: {sector.contribution}%
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderHistoricalTests = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Historical Stress Tests
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {stressTestData.historicalTests.map((test, index) => (
            <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {test.status === 'PASSED' && <CheckCircle className="w-4 h-4 text-success" />}
                  {test.status === 'WARNING' && <AlertCircle className="w-4 h-4 text-warning" />}
                  {test.status === 'FAILED' && <XCircle className="w-4 h-4 text-destructive" />}
                </div>
                <div>
                  <h4 className="font-medium">{test.scenario}</h4>
                  <p className="text-sm text-muted-foreground">{test.notes}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <ArrowDown className="w-4 h-4 text-destructive" />
                  <span className="font-bold text-destructive">{test.loss}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{test.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <select className="border border-border rounded px-3 py-2 text-sm">
            <option value="all">All Scenarios</option>
            <option value="regulatory">Regulatory Required</option>
            <option value="custom">Custom Scenarios</option>
          </select>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </Button>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Results
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Scenario Configuration */}
      {renderScenarioConfiguration()}

      {/* Results */}
      {renderResults()}

      {/* Historical Tests */}
      {renderHistoricalTests()}
    </div>
  );
}