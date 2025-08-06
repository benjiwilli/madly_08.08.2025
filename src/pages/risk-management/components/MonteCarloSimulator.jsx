import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Cpu, 
  Play, 
  Pause,
  BarChart3, 
  LineChart,
  Activity,
  Settings,
  Download,
  RefreshCw,
  Zap,
  Target,
  Clock,
  Database,
  Gauge,
  TrendingUp,
  TrendingDown,
  Eye,
  AlertTriangle,
  CheckCircle,
  RotateCw
} from 'lucide-react';

const SIMULATION_MODELS = {
  GBM: { label: 'Geometric Brownian Motion', complexity: 'Low', speed: 'Fast' },
  JUMP_DIFFUSION: { label: 'Jump Diffusion', complexity: 'Medium', speed: 'Medium' },
  HESTON: { label: 'Heston Stochastic Volatility', complexity: 'High', speed: 'Slow' },
  LEVY: { label: 'Lévy Process', complexity: 'High', speed: 'Slow' },
  REGIME_SWITCHING: { label: 'Regime Switching', complexity: 'Very High', speed: 'Very Slow' }
};

const SIMULATION_PRESETS = {
  QUICK: { simulations: 1000, timeSteps: 252, label: 'Quick Analysis' },
  STANDARD: { simulations: 10000, timeSteps: 252, label: 'Standard Analysis' },
  DETAILED: { simulations: 50000, timeSteps: 252, label: 'Detailed Analysis' },
  INSTITUTIONAL: { simulations: 100000, timeSteps: 252, label: 'Institutional Grade' }
};

export default function MonteCarloSimulator() {
  const [selectedModel, setSelectedModel] = useState('HESTON');
  const [selectedPreset, setSelectedPreset] = useState('STANDARD');
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [simulationStatus, setSimulationStatus] = useState('READY');

  const [simulationData, setSimulationData] = useState({
    currentRun: {
      simulations: 10000,
      completed: 0,
      timeRemaining: 0,
      model: 'HESTON',
      startTime: null
    },
    results: {
      portfolioValue: {
        mean: 105200000,
        median: 103800000,
        std: 18500000,
        min: 62300000,
        max: 178900000,
        percentiles: {
          5: 78200000,
          25: 92100000,
          75: 116800000,
          95: 142300000
        }
      },
      returns: {
        mean: 0.052,
        median: 0.038,
        std: 0.185,
        sharpe: 0.28,
        sortino: 0.41,
        maxDrawdown: 0.234
      },
      riskMetrics: {
        var95: 2850000,
        var99: 4200000,
        expectedShortfall95: 5200000,
        conditionalDrawdown: 0.287
      },
      probabilityAnalysis: [
        { threshold: 'Loss > 10%', probability: 0.23, count: 2300 },
        { threshold: 'Loss > 20%', probability: 0.089, count: 890 },
        { threshold: 'Loss > 30%', probability: 0.034, count: 340 },
        { threshold: 'Gain > 10%', probability: 0.41, count: 4100 },
        { threshold: 'Gain > 20%', probability: 0.19, count: 1900 }
      ]
    },
    convergenceMetrics: {
      meanStability: 0.0023,
      varStability: 0.0156,
      convergenceReached: true,
      requiredSimulations: 8450
    },
    scenarioAnalysis: [
      {
        scenario: 'Bull Market',
        probability: 0.35,
        avgReturn: 0.18,
        avgValue: 118000000,
        var95: 2100000
      },
      {
        scenario: 'Normal Market',
        probability: 0.45,
        avgReturn: 0.08,
        avgValue: 108000000,
        var95: 2850000
      },
      {
        scenario: 'Bear Market',
        probability: 0.15,
        avgReturn: -0.12,
        avgValue: 88000000,
        var95: 4500000
      },
      {
        scenario: 'Crisis',
        probability: 0.05,
        avgReturn: -0.28,
        avgValue: 72000000,
        var95: 8200000
      }
    ]
  });

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = Math.min(prev + Math.random() * 5, 100);
          if (newProgress >= 100) {
            setIsRunning(false);
            setSimulationStatus('COMPLETED');
          }
          return newProgress;
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const startSimulation = () => {
    setIsRunning(true);
    setProgress(0);
    setSimulationStatus('RUNNING');
    setSimulationData(prev => ({
      ...prev,
      currentRun: {
        ...prev.currentRun,
        simulations: SIMULATION_PRESETS[selectedPreset].simulations,
        completed: 0,
        startTime: new Date()
      }
    }));
  };

  const stopSimulation = () => {
    setIsRunning(false);
    setSimulationStatus('STOPPED');
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'READY': return 'text-primary';
      case 'RUNNING': return 'text-warning';
      case 'COMPLETED': return 'text-success';
      case 'STOPPED': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Simulation Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5" />
              Monte Carlo Risk Simulation
              <Badge variant={isRunning ? 'secondary' : simulationStatus === 'COMPLETED' ? 'default' : 'outline'}>
                {simulationStatus}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={isRunning}
              >
                {Object.entries(SIMULATION_MODELS).map(([key, model]) => (
                  <option key={key} value={key}>{model.label}</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedPreset}
                onChange={(e) => setSelectedPreset(e.target.value)}
                disabled={isRunning}
              >
                {Object.entries(SIMULATION_PRESETS).map(([key, preset]) => (
                  <option key={key} value={key}>{preset.label}</option>
                ))}
              </select>
              <Button
                size="sm"
                onClick={isRunning ? stopSimulation : startSimulation}
                variant={isRunning ? "destructive" : "default"}
                className="flex items-center gap-2"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Stop' : 'Run'}
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Simulations</p>
              <p className="text-2xl font-bold">{SIMULATION_PRESETS[selectedPreset].simulations.toLocaleString()}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Model Complexity</p>
              <p className="text-2xl font-bold">{SIMULATION_MODELS[selectedModel].complexity}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Convergence</p>
              <p className={`text-2xl font-bold ${simulationData.convergenceMetrics.convergenceReached ? 'text-success' : 'text-destructive'}`}>
                {simulationData.convergenceMetrics.convergenceReached ? 'Reached' : 'Pending'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Status</p>
              <p className={`text-2xl font-bold ${getStatusColor(simulationStatus)}`}>
                {simulationStatus}
              </p>
            </div>
          </div>
          
          {isRunning && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{progress.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Portfolio Value Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Portfolio Value Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Mean Value</p>
              <p className="text-xl font-bold text-primary">{formatCurrency(simulationData.results.portfolioValue.mean)}</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Median Value</p>
              <p className="text-xl font-bold text-success">{formatCurrency(simulationData.results.portfolioValue.median)}</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Standard Deviation</p>
              <p className="text-xl font-bold text-warning">{formatCurrency(simulationData.results.portfolioValue.std)}</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Range</p>
              <div>
                <p className="text-sm font-medium text-destructive">{formatCurrency(simulationData.results.portfolioValue.min)}</p>
                <p className="text-xs text-muted-foreground">to</p>
                <p className="text-sm font-medium text-success">{formatCurrency(simulationData.results.portfolioValue.max)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium">Value Percentiles</h4>
            <div className="space-y-2">
              {Object.entries(simulationData.results.portfolioValue.percentiles).map(([percentile, value]) => (
                <div key={percentile} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{percentile}th Percentile</span>
                  <span className="font-medium">{formatCurrency(value)}</span>
                  <div className="w-32 ml-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(value / simulationData.results.portfolioValue.max) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Simulated Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">VaR (95%)</span>
                <span className="font-medium text-destructive">{formatCurrency(simulationData.results.riskMetrics.var95)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">VaR (99%)</span>
                <span className="font-medium text-red-800">{formatCurrency(simulationData.results.riskMetrics.var99)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Expected Shortfall</span>
                <span className="font-medium text-destructive">{formatCurrency(simulationData.results.riskMetrics.expectedShortfall95)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Max Drawdown</span>
                <span className="font-medium text-destructive">{(simulationData.results.returns.maxDrawdown * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Conditional Drawdown</span>
                <span className="font-medium text-red-800">{(simulationData.results.riskMetrics.conditionalDrawdown * 100).toFixed(1)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Return Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Mean Return</span>
                <span className="font-medium text-success">{(simulationData.results.returns.mean * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Median Return</span>
                <span className="font-medium text-primary">{(simulationData.results.returns.median * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Volatility</span>
                <span className="font-medium text-warning">{(simulationData.results.returns.std * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Sharpe Ratio</span>
                <span className="font-medium">{simulationData.results.returns.sharpe.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Sortino Ratio</span>
                <span className="font-medium">{simulationData.results.returns.sortino.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Probability Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="w-5 h-5" />
            Probability Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {simulationData.results.probabilityAnalysis.map((prob, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <span className="font-medium">{prob.threshold}</span>
                  <p className="text-sm text-muted-foreground">{prob.count.toLocaleString()} simulations</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold">{(prob.probability * 100).toFixed(1)}%</span>
                  <div className="w-24">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          prob.threshold.includes('Loss') ? 'bg-red-600' : 'bg-green-600'
                        }`}
                        style={{ width: `${prob.probability * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scenario Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LineChart className="w-5 h-5" />
            Scenario Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {simulationData.scenarioAnalysis.map((scenario, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">{scenario.scenario}</h4>
                  <Badge variant={scenario.avgReturn > 0 ? 'default' : 'destructive'}>
                    {(scenario.probability * 100).toFixed(1)}% Probability
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Avg Return:</span>
                    <p className={`font-medium ${scenario.avgReturn > 0 ? 'text-success' : 'text-destructive'}`}>
                      {scenario.avgReturn > 0 ? '+' : ''}{(scenario.avgReturn * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Portfolio Value:</span>
                    <p className="font-medium">{formatCurrency(scenario.avgValue)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">VaR (95%):</span>
                    <p className="font-medium text-destructive">{formatCurrency(scenario.var95)}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${scenario.probability * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Convergence Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCw className="w-5 h-5" />
            Convergence Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Mean Stability</p>
              <p className="text-xl font-bold text-success">{simulationData.convergenceMetrics.meanStability.toFixed(4)}</p>
              <p className="text-xs text-muted-foreground mt-1">Target: &lt; 0.01</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">VaR Stability</p>
              <p className="text-xl font-bold text-success">{simulationData.convergenceMetrics.varStability.toFixed(4)}</p>
              <p className="text-xs text-muted-foreground mt-1">Target: &lt; 0.02</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Required Simulations</p>
              <p className="text-xl font-bold text-primary">{simulationData.convergenceMetrics.requiredSimulations.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">For convergence</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Convergence Status</p>
              <div className="flex items-center justify-center gap-2">
                {simulationData.convergenceMetrics.convergenceReached ? (
                  <CheckCircle className="w-6 h-6 text-success" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                )}
                <span className={`text-lg font-bold ${simulationData.convergenceMetrics.convergenceReached ? 'text-success' : 'text-destructive'}`}>
                  {simulationData.convergenceMetrics.convergenceReached ? 'Reached' : 'Pending'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}