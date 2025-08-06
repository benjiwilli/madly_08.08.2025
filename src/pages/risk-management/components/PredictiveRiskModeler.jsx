import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  LineChart,
  PieChart,
  Target,
  Calendar,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Activity,
  Eye,
  Filter,
  Search,
  ArrowUp,
  ArrowDown,
  Minus,
  Lightbulb,
  Database,
  Cpu,
  Gauge
} from 'lucide-react';

const PREDICTION_HORIZONS = {
  '1D': { label: '1 Day', value: 1 },
  '1W': { label: '1 Week', value: 7 },
  '1M': { label: '1 Month', value: 30 },
  '3M': { label: '3 Months', value: 90 },
  '6M': { label: '6 Months', value: 180 },
  '1Y': { label: '1 Year', value: 365 }
};

const MODEL_TYPES = {
  LSTM: { label: 'LSTM Neural Network', accuracy: 0.87, color: 'text-primary' },
  ARIMA: { label: 'ARIMA', accuracy: 0.82, color: 'text-success' },
  GARCH: { label: 'GARCH', accuracy: 0.85, color: 'text-primary' },
  ENSEMBLE: { label: 'Ensemble Model', accuracy: 0.91, color: 'text-destructive' },
  SVM: { label: 'Support Vector Machine', accuracy: 0.79, color: 'text-warning' },
  RANDOM_FOREST: { label: 'Random Forest', accuracy: 0.84, color: 'text-cyan-600' }
};

const RISK_FACTORS = {
  MARKET: { label: 'Market Risk', weight: 0.35, trend: 'up' },
  CREDIT: { label: 'Credit Risk', weight: 0.20, trend: 'stable' },
  OPERATIONAL: { label: 'Operational Risk', weight: 0.15, trend: 'down' },
  LIQUIDITY: { label: 'Liquidity Risk', weight: 0.12, trend: 'up' },
  REGULATORY: { label: 'Regulatory Risk', weight: 0.10, trend: 'stable' },
  ESG: { label: 'ESG Risk', weight: 0.08, trend: 'down' }
};

export default function PredictiveRiskModeler() {
  const [selectedHorizon, setSelectedHorizon] = useState('1M');
  const [selectedModel, setSelectedModel] = useState('ENSEMBLE');
  const [isRunning, setIsRunning] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [modelData, setModelData] = useState({
    currentPredictions: {
      portfolioVar: {
        current: 2.8,
        predicted: 3.2,
        confidence: 0.89,
        trend: 'up',
        change: 0.4
      },
      volatility: {
        current: 18.5,
        predicted: 21.2,
        confidence: 0.91,
        trend: 'up',
        change: 2.7
      },
      correlation: {
        current: 0.45,
        predicted: 0.52,
        confidence: 0.85,
        trend: 'up',
        change: 0.07
      },
      riskScore: {
        current: 75,
        predicted: 82,
        confidence: 0.88,
        trend: 'up',
        change: 7
      }
    },
    scenarios: [
      {
        id: 1,
        name: 'Base Case',
        probability: 0.65,
        portfolioVar: 3.2,
        volatility: 21.2,
        expectedReturn: 0.12,
        description: 'Normal market conditions continue'
      },
      {
        id: 2,
        name: 'Bull Market',
        probability: 0.20,
        portfolioVar: 2.8,
        volatility: 18.5,
        expectedReturn: 0.18,
        description: 'Strong economic growth, low volatility'
      },
      {
        id: 3,
        name: 'Market Stress',
        probability: 0.12,
        portfolioVar: 4.5,
        volatility: 28.7,
        expectedReturn: -0.05,
        description: 'Economic uncertainty, high volatility'
      },
      {
        id: 4,
        name: 'Crisis Scenario',
        probability: 0.03,
        portfolioVar: 6.8,
        volatility: 35.2,
        expectedReturn: -0.15,
        description: 'Severe market disruption'
      }
    ],
    modelPerformance: {
      accuracy: MODEL_TYPES[selectedModel].accuracy,
      backtestResults: {
        totalPredictions: 1247,
        correct: 1138,
        falsePositives: 45,
        falseNegatives: 64,
        precision: 0.96,
        recall: 0.91
      },
      featureImportance: [
        { feature: 'Market Volatility', importance: 0.28 },
        { feature: 'Credit Spreads', importance: 0.22 },
        { feature: 'Economic Indicators', importance: 0.18 },
        { feature: 'Correlation Changes', importance: 0.15 },
        { feature: 'Regulatory Environment', importance: 0.10 },
        { feature: 'ESG Factors', importance: 0.07 }
      ]
    },
    alertPredictions: [
      {
        id: 1,
        type: 'Concentration Risk',
        probability: 0.78,
        timeframe: '5-7 days',
        severity: 'HIGH',
        confidence: 0.85,
        trigger: 'Technology sector exposure increase',
        impact: '$25M potential loss'
      },
      {
        id: 2,
        type: 'Volatility Spike',
        probability: 0.65,
        timeframe: '2-3 days',
        severity: 'MEDIUM',
        confidence: 0.82,
        trigger: 'Economic data release',
        impact: '$12M potential loss'
      },
      {
        id: 3,
        type: 'Correlation Breakdown',
        probability: 0.45,
        timeframe: '1-2 weeks',
        severity: 'MEDIUM',
        confidence: 0.79,
        trigger: 'Geopolitical events',
        impact: '$8M potential loss'
      }
    ]
  });

  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setModelData(prev => ({
          ...prev,
          currentPredictions: {
            ...prev.currentPredictions,
            portfolioVar: {
              ...prev.currentPredictions.portfolioVar,
              predicted: prev.currentPredictions.portfolioVar.predicted + (Math.random() - 0.5) * 0.1
            },
            volatility: {
              ...prev.currentPredictions.volatility,
              predicted: prev.currentPredictions.volatility.predicted + (Math.random() - 0.5) * 0.5
            }
          }
        }));
        setLastUpdated(new Date());
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <ArrowUp className="w-4 h-4 text-destructive" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-success" />;
      case 'stable': return <Minus className="w-4 h-4 text-muted-foreground" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return 'text-success';
    if (confidence >= 0.8) return 'text-primary';
    if (confidence >= 0.7) return 'text-warning';
    return 'text-destructive';
  };

  const getSeverityBadge = (severity) => {
    const variants = {
      LOW: 'default',
      MEDIUM: 'secondary',
      HIGH: 'destructive'
    };
    return <Badge variant={variants[severity] || 'secondary'}>{severity}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Model Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              AI-Powered Risk Forecasting
              <Badge variant={isRunning ? 'default' : 'secondary'}>
                {isRunning ? 'Running' : 'Stopped'}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {Object.entries(MODEL_TYPES).map(([key, model]) => (
                  <option key={key} value={key}>{model.label}</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedHorizon}
                onChange={(e) => setSelectedHorizon(e.target.value)}
              >
                {Object.entries(PREDICTION_HORIZONS).map(([key, horizon]) => (
                  <option key={key} value={key}>{horizon.label}</option>
                ))}
              </select>
              <Button
                size="sm"
                variant={isRunning ? "destructive" : "default"}
                onClick={() => setIsRunning(!isRunning)}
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Model Accuracy</p>
              <p className="text-2xl font-bold text-success">{Math.round(modelData.modelPerformance.accuracy * 100)}%</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Prediction Horizon</p>
              <p className="text-2xl font-bold">{PREDICTION_HORIZONS[selectedHorizon].label}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Predictions</p>
              <p className="text-2xl font-bold">{Object.keys(modelData.currentPredictions).length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="text-2xl font-bold">{lastUpdated.toLocaleTimeString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Current Risk Predictions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Portfolio VaR</h4>
                <div className="flex items-center gap-1">
                  {getTrendIcon(modelData.currentPredictions.portfolioVar.trend)}
                  <span className={getConfidenceColor(modelData.currentPredictions.portfolioVar.confidence)}>
                    {Math.round(modelData.currentPredictions.portfolioVar.confidence * 100)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current:</span>
                  <span className="font-medium">{modelData.currentPredictions.portfolioVar.current}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Predicted:</span>
                  <span className="font-medium text-destructive">{modelData.currentPredictions.portfolioVar.predicted.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Change:</span>
                  <span className="font-medium text-destructive">+{modelData.currentPredictions.portfolioVar.change}%</span>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Volatility</h4>
                <div className="flex items-center gap-1">
                  {getTrendIcon(modelData.currentPredictions.volatility.trend)}
                  <span className={getConfidenceColor(modelData.currentPredictions.volatility.confidence)}>
                    {Math.round(modelData.currentPredictions.volatility.confidence * 100)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current:</span>
                  <span className="font-medium">{modelData.currentPredictions.volatility.current}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Predicted:</span>
                  <span className="font-medium text-destructive">{modelData.currentPredictions.volatility.predicted.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Change:</span>
                  <span className="font-medium text-destructive">+{modelData.currentPredictions.volatility.change}%</span>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Correlation</h4>
                <div className="flex items-center gap-1">
                  {getTrendIcon(modelData.currentPredictions.correlation.trend)}
                  <span className={getConfidenceColor(modelData.currentPredictions.correlation.confidence)}>
                    {Math.round(modelData.currentPredictions.correlation.confidence * 100)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current:</span>
                  <span className="font-medium">{modelData.currentPredictions.correlation.current}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Predicted:</span>
                  <span className="font-medium text-destructive">{modelData.currentPredictions.correlation.predicted.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Change:</span>
                  <span className="font-medium text-destructive">+{modelData.currentPredictions.correlation.change.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Risk Score</h4>
                <div className="flex items-center gap-1">
                  {getTrendIcon(modelData.currentPredictions.riskScore.trend)}
                  <span className={getConfidenceColor(modelData.currentPredictions.riskScore.confidence)}>
                    {Math.round(modelData.currentPredictions.riskScore.confidence * 100)}%
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current:</span>
                  <span className="font-medium">{modelData.currentPredictions.riskScore.current}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Predicted:</span>
                  <span className="font-medium text-destructive">{modelData.currentPredictions.riskScore.predicted}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Change:</span>
                  <span className="font-medium text-destructive">+{modelData.currentPredictions.riskScore.change}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scenario Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Predictive Scenario Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {modelData.scenarios.map(scenario => (
              <div key={scenario.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium">{scenario.name}</h4>
                    <p className="text-sm text-muted-foreground">{scenario.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{Math.round(scenario.probability * 100)}%</div>
                    <div className="text-xs text-muted-foreground">Probability</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Portfolio VaR:</span>
                    <p className="font-medium">{scenario.portfolioVar}%</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Volatility:</span>
                    <p className="font-medium">{scenario.volatility}%</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Expected Return:</span>
                    <p className={`font-medium ${scenario.expectedReturn >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {scenario.expectedReturn >= 0 ? '+' : ''}{Math.round(scenario.expectedReturn * 100)}%
                    </p>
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

      {/* Predictive Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            Predictive Risk Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {modelData.alertPredictions.map(alert => (
              <div key={alert.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{alert.type}</h4>
                      {getSeverityBadge(alert.severity)}
                      <Badge variant="outline" size="sm">
                        {Math.round(alert.probability * 100)}% Probability
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Timeframe:</span>
                        <p className="font-medium">{alert.timeframe}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Confidence:</span>
                        <p className={`font-medium ${getConfidenceColor(alert.confidence)}`}>
                          {Math.round(alert.confidence * 100)}%
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Trigger:</span>
                        <p className="font-medium">{alert.trigger}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Impact:</span>
                        <p className="font-medium">{alert.impact}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            alert.severity === 'HIGH' ? 'bg-red-600' : 
                            alert.severity === 'MEDIUM' ? 'bg-yellow-600' : 'bg-green-600'
                          }`}
                          style={{ width: `${alert.probability * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4 mr-1" />
                      Details
                    </Button>
                    <Button size="sm">
                      Plan
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Model Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5" />
              Model Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Overall Accuracy</span>
                <span className="font-medium text-success">{Math.round(modelData.modelPerformance.accuracy * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Precision</span>
                <span className="font-medium">{Math.round(modelData.modelPerformance.backtestResults.precision * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Recall</span>
                <span className="font-medium">{Math.round(modelData.modelPerformance.backtestResults.recall * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Predictions</span>
                <span className="font-medium">{modelData.modelPerformance.backtestResults.totalPredictions.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">False Positives</span>
                <span className="font-medium">{modelData.modelPerformance.backtestResults.falsePositives}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">False Negatives</span>
                <span className="font-medium">{modelData.modelPerformance.backtestResults.falseNegatives}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Feature Importance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {modelData.modelPerformance.featureImportance.map((feature, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{feature.feature}</span>
                    <span className="font-medium">{Math.round(feature.importance * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${feature.importance * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}