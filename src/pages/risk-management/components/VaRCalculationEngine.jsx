import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Calculator, 
  TrendingDown, 
  BarChart3, 
  LineChart,
  Activity,
  Target,
  Calendar,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle,
  Eye,
  Filter,
  Gauge,
  DollarSign,
  Percent,
  ArrowUp,
  ArrowDown,
  Clock,
  Database,
  Cpu
} from 'lucide-react';

const VAR_METHODS = {
  HISTORICAL: { label: 'Historical Simulation', accuracy: 0.85, speed: 'Fast' },
  PARAMETRIC: { label: 'Parametric VaR', accuracy: 0.78, speed: 'Very Fast' },
  MONTE_CARLO: { label: 'Monte Carlo', accuracy: 0.92, speed: 'Slow' },
  CORNISH_FISHER: { label: 'Cornish-Fisher', accuracy: 0.82, speed: 'Fast' },
  EXTREME_VALUE: { label: 'Extreme Value Theory', accuracy: 0.88, speed: 'Medium' }
};

const CONFIDENCE_LEVELS = [90, 95, 99, 99.5, 99.9];

export default function VaRCalculationEngine() {
  const [selectedMethod, setSelectedMethod] = useState('MONTE_CARLO');
  const [confidenceLevel, setConfidenceLevel] = useState(95);
  const [timeHorizon, setTimeHorizon] = useState(1);
  const [isCalculating, setIsCalculating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [varData, setVarData] = useState({
    currentVaR: {
      value: 2850000,
      percentage: 2.85,
      confidenceLevel: 95,
      method: 'MONTE_CARLO',
      timeHorizon: 1
    },
    multiLevelVaR: [
      { confidence: 90, value: 2100000, percentage: 2.10 },
      { confidence: 95, value: 2850000, percentage: 2.85 },
      { confidence: 99, value: 4200000, percentage: 4.20 },
      { confidence: 99.5, value: 5100000, percentage: 5.10 },
      { confidence: 99.9, value: 7200000, percentage: 7.20 }
    ],
    expectedShortfall: {
      value: 5200000,
      percentage: 5.20,
      confidenceLevel: 95
    },
    backtestResults: {
      violations: 12,
      totalObservations: 252,
      violationRate: 0.048,
      expectedViolations: 12.6,
      kupiecTest: 'PASS',
      christoffersenTest: 'PASS'
    },
    componentVaR: [
      { component: 'Technology Sector', value: 980000, percentage: 34.4, marginalVaR: 1.2 },
      { component: 'Healthcare Sector', value: 750000, percentage: 26.3, marginalVaR: 0.9 },
      { component: 'Financial Services', value: 625000, percentage: 21.9, marginalVaR: 0.8 },
      { component: 'Consumer Goods', value: 315000, percentage: 11.1, marginalVaR: 0.4 },
      { component: 'Energy Sector', value: 180000, percentage: 6.3, marginalVaR: 0.2 }
    ],
    scenarioVaR: [
      { scenario: 'Market Stress 2008', value: 8500000, percentage: 8.50, probability: 0.02 },
      { scenario: 'COVID-19 Crisis', value: 6200000, percentage: 6.20, probability: 0.05 },
      { scenario: 'Dot-com Crash', value: 5800000, percentage: 5.80, probability: 0.03 },
      { scenario: 'European Debt Crisis', value: 4100000, percentage: 4.10, probability: 0.08 }
    ],
    portfolioMetrics: {
      totalValue: 100000000,
      volatility: 18.5,
      skewness: -0.45,
      kurtosis: 4.2,
      maxDrawdown: 0.125
    }
  });

  useEffect(() => {
    if (isCalculating) {
      const timer = setTimeout(() => {
        setVarData(prev => ({
          ...prev,
          currentVaR: {
            ...prev.currentVaR,
            value: prev.currentVaR.value + (Math.random() - 0.5) * 100000,
            percentage: (prev.currentVaR.value + (Math.random() - 0.5) * 100000) / prev.portfolioMetrics.totalValue * 100
          }
        }));
        setLastUpdated(new Date());
        setIsCalculating(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isCalculating]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getViolationColor = (rate, expected) => {
    const ratio = rate / expected;
    if (ratio > 1.5) return 'text-destructive';
    if (ratio > 1.2) return 'text-warning';
    return 'text-success';
  };

  const runVaRCalculation = () => {
    setIsCalculating(true);
  };

  return (
    <div className="space-y-6">
      {/* VaR Calculation Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5" />
              Value-at-Risk Calculation Engine
              {isCalculating && <Badge variant="secondary" className="animate-pulse">Calculating...</Badge>}
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value)}
                disabled={isCalculating}
              >
                {Object.entries(VAR_METHODS).map(([key, method]) => (
                  <option key={key} value={key}>{method.label}</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={confidenceLevel}
                onChange={(e) => setConfidenceLevel(Number(e.target.value))}
                disabled={isCalculating}
              >
                {CONFIDENCE_LEVELS.map(level => (
                  <option key={level} value={level}>{level}%</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={timeHorizon}
                onChange={(e) => setTimeHorizon(Number(e.target.value))}
                disabled={isCalculating}
              >
                <option value={1}>1 Day</option>
                <option value={5}>5 Days</option>
                <option value={10}>10 Days</option>
                <option value={20}>20 Days</option>
              </select>
              <Button
                size="sm"
                onClick={runVaRCalculation}
                disabled={isCalculating}
                className="flex items-center gap-2"
              >
                {isCalculating ? <Cpu className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Calculate
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Current VaR ({confidenceLevel}%)</p>
              <p className="text-2xl font-bold text-destructive">{formatCurrency(varData.currentVaR.value)}</p>
              <p className="text-xs text-muted-foreground mt-1">{varData.currentVaR.percentage.toFixed(2)}% of portfolio</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Expected Shortfall</p>
              <p className="text-2xl font-bold text-red-800">{formatCurrency(varData.expectedShortfall.value)}</p>
              <p className="text-xs text-muted-foreground mt-1">{varData.expectedShortfall.percentage.toFixed(2)}% of portfolio</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Method Accuracy</p>
              <p className="text-2xl font-bold text-success">{Math.round(VAR_METHODS[selectedMethod].accuracy * 100)}%</p>
              <p className="text-xs text-muted-foreground mt-1">{VAR_METHODS[selectedMethod].speed} computation</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="text-2xl font-bold">{lastUpdated.toLocaleTimeString()}</p>
              <p className="text-xs text-muted-foreground mt-1">Real-time calculation</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Multi-Level VaR */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Multi-Level VaR Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {varData.multiLevelVaR.map((level, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="text-center min-w-[60px]">
                    <Badge variant={level.confidence >= 99 ? 'destructive' : level.confidence >= 95 ? 'secondary' : 'default'}>
                      {level.confidence}%
                    </Badge>
                  </div>
                  <div>
                    <p className="font-medium">{formatCurrency(level.value)}</p>
                    <p className="text-sm text-muted-foreground">{level.percentage.toFixed(2)}% of portfolio</p>
                  </div>
                </div>
                <div className="w-64">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${
                        level.confidence >= 99 ? 'bg-red-600' :
                        level.confidence >= 95 ? 'bg-orange-600' : 'bg-yellow-600'
                      }`}
                      style={{ width: `${(level.percentage / 8) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Component VaR */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Component VaR Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {varData.componentVaR.map((component, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">{component.component}</h4>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(component.value)}</p>
                    <p className="text-xs text-muted-foreground">{component.percentage.toFixed(1)}% of total VaR</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Marginal VaR:</span>
                    <span className="font-medium">{component.marginalVaR.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full"
                      style={{ width: `${component.percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Backtest Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              VaR Backtesting Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Violations</span>
                <span className="font-medium">{varData.backtestResults.violations}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Expected Violations</span>
                <span className="font-medium">{varData.backtestResults.expectedViolations.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Violation Rate</span>
                <span className={`font-medium ${getViolationColor(varData.backtestResults.violationRate, 0.05)}`}>
                  {(varData.backtestResults.violationRate * 100).toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Kupiec Test</span>
                <Badge variant={varData.backtestResults.kupiecTest === 'PASS' ? 'default' : 'destructive'}>
                  {varData.backtestResults.kupiecTest}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Christoffersen Test</span>
                <Badge variant={varData.backtestResults.christoffersenTest === 'PASS' ? 'default' : 'destructive'}>
                  {varData.backtestResults.christoffersenTest}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Observations</span>
                <span className="font-medium">{varData.backtestResults.totalObservations}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="w-5 h-5" />
              Portfolio Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Portfolio Value</span>
                <span className="font-medium">{formatCurrency(varData.portfolioMetrics.totalValue)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Volatility (Annual)</span>
                <span className="font-medium">{varData.portfolioMetrics.volatility.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Skewness</span>
                <span className={`font-medium ${varData.portfolioMetrics.skewness < 0 ? 'text-destructive' : 'text-success'}`}>
                  {varData.portfolioMetrics.skewness.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Kurtosis</span>
                <span className={`font-medium ${varData.portfolioMetrics.kurtosis > 3 ? 'text-warning' : 'text-success'}`}>
                  {varData.portfolioMetrics.kurtosis.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Max Drawdown</span>
                <span className="font-medium text-destructive">{(varData.portfolioMetrics.maxDrawdown * 100).toFixed(1)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scenario VaR */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Historical Scenario VaR
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {varData.scenarioVaR.map((scenario, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{scenario.scenario}</h4>
                    <p className="text-sm text-muted-foreground">
                      Historical probability: {(scenario.probability * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-destructive">{formatCurrency(scenario.value)}</p>
                    <p className="text-sm text-muted-foreground">{scenario.percentage.toFixed(2)}% loss</p>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full"
                      style={{ width: `${(scenario.percentage / 10) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}