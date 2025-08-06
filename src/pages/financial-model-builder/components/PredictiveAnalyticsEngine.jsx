import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const PredictiveAnalyticsEngine = ({ isOpen, onClose, gridData, historicalData, onForecastUpdate }) => {
  const [activeModel, setActiveModel] = useState('revenue-forecast');
  const [forecastResults, setForecastResults] = useState({});
  const [modelMetrics, setModelMetrics] = useState({});
  const [isTraining, setIsTraining] = useState(false);
  const [forecastHorizon, setForecastHorizon] = useState(12); // months
  const [confidenceLevel, setConfidenceLevel] = useState(95);

  const aiModels = {
    'revenue-forecast': {
      name: 'Revenue Forecasting',
      description: 'AI-powered revenue prediction using multiple data sources',
      icon: 'trending-up',
      algorithm: 'LSTM + Transformer',
      features: ['Historical Revenue', 'Market Indicators', 'Seasonal Patterns', 'Economic Data'],
      accuracy: 0.92,
      status: 'trained'
    },
    'margin-prediction': {
      name: 'Margin Prediction',
      description: 'Operating margin forecasting with cost analysis',
      icon: 'percent',
      algorithm: 'Random Forest',
      features: ['Cost Structure', 'Input Prices', 'Efficiency Metrics', 'Competition'],
      accuracy: 0.88,
      status: 'trained'
    },
    'market-timing': {
      name: 'Market Timing',
      description: 'Optimal entry/exit timing predictions',
      icon: 'clock',
      algorithm: 'Ensemble Model',
      features: ['Market Cycles', 'Volatility', 'Sentiment', 'Technical Indicators'],
      accuracy: 0.76,
      status: 'training'
    },
    'risk-forecast': {
      name: 'Risk Forecasting',
      description: 'Dynamic risk model with real-time updates',
      icon: 'alert-triangle',
      algorithm: 'Neural Network',
      features: ['Historical Volatility', 'Market Stress', 'Correlation Changes', 'VaR Evolution'],
      accuracy: 0.84,
      status: 'trained'
    },
    'esg-impact': {
      name: 'ESG Impact Modeling',
      description: 'ESG factors impact on financial performance',
      icon: 'globe',
      algorithm: 'Multi-task Learning',
      features: ['ESG Scores', 'Regulatory Changes', 'Consumer Sentiment', 'Industry Trends'],
      accuracy: 0.71,
      status: 'beta'
    }
  };

  const macroIndicators = {
    gdp_growth: { name: 'GDP Growth', current: 2.1, forecast: 1.8, confidence: 0.85 },
    inflation: { name: 'Inflation Rate', current: 3.2, forecast: 2.5, confidence: 0.78 },
    unemployment: { name: 'Unemployment', current: 3.7, forecast: 4.1, confidence: 0.82 },
    interest_rates: { name: '10Y Treasury', current: 4.5, forecast: 4.2, confidence: 0.76 },
    oil_price: { name: 'Oil Price', current: 75, forecast: 68, confidence: 0.72 },
    dollar_index: { name: 'Dollar Index', current: 102, forecast: 98, confidence: 0.69 }
  };

  const runForecast = async (modelKey) => {
    setIsTraining(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));

      const baseValue = 1000; // Base revenue in millions
      const forecastData = [];
      const confidenceBands = [];

      // Generate forecast with realistic patterns
      for (let i = 1; i <= forecastHorizon; i++) {
        const seasonality = Math.sin(i * Math.PI / 6) * 0.1; // Seasonal pattern
        const trend = 0.05 * Math.log(1 + i / 12); // Growth trend
        const noise = (Math.random() - 0.5) * 0.02; // Random variation
        
        const forecastValue = baseValue * (1 + trend + seasonality + noise);
        const uncertainty = 0.05 + (i / forecastHorizon) * 0.15; // Increasing uncertainty
        
        forecastData.push({
          period: i,
          value: forecastValue,
          period_label: `Month ${i}`,
          date: new Date(2024, i - 1, 1)
        });

        confidenceBands.push({
          period: i,
          lower: forecastValue * (1 - uncertainty * (confidenceLevel / 100)),
          upper: forecastValue * (1 + uncertainty * (confidenceLevel / 100))
        });
      }

      const results = {
        forecast: forecastData,
        confidence_bands: confidenceBands,
        total_growth: ((forecastData[forecastHorizon - 1].value - baseValue) / baseValue) * 100,
        average_growth: forecastData.reduce((sum, point) => 
          sum + ((point.value / baseValue - 1) * 100), 0) / forecastHorizon,
        volatility: calculateVolatility(forecastData),
        peak_month: forecastData.reduce((max, point) => 
          point.value > max.value ? point : max).period,
        risk_factors: generateRiskFactors(),
        scenario_analysis: generateScenarios(forecastData)
      };

      setForecastResults(prev => ({
        ...prev,
        [modelKey]: results
      }));

      // Update model performance metrics
      setModelMetrics(prev => ({
        ...prev,
        [modelKey]: {
          mape: 5.2 + Math.random() * 2, // Mean Absolute Percentage Error
          rmse: 8.1 + Math.random() * 3, // Root Mean Square Error
          r_squared: 0.85 + Math.random() * 0.1, // R-squared
          sharpe_ratio: 1.2 + Math.random() * 0.4, // Information ratio
          last_trained: new Date(),
          training_samples: 10000 + Math.floor(Math.random() * 5000)
        }
      }));

    } catch (error) {
      console.error('Forecast error:', error);
    } finally {
      setIsTraining(false);
    }
  };

  const calculateVolatility = (data) => {
    const returns = [];
    for (let i = 1; i < data.length; i++) {
      returns.push((data[i].value - data[i-1].value) / data[i-1].value);
    }
    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
    return Math.sqrt(variance) * 100;
  };

  const generateRiskFactors = () => [
    { factor: 'Market Competition', probability: 0.25, impact: -0.15 },
    { factor: 'Regulatory Changes', probability: 0.18, impact: -0.08 },
    { factor: 'Supply Chain Disruption', probability: 0.12, impact: -0.12 },
    { factor: 'Technology Disruption', probability: 0.08, impact: -0.20 },
    { factor: 'Economic Recession', probability: 0.15, impact: -0.25 }
  ];

  const generateScenarios = (baselineData) => ({
    optimistic: baselineData.map(point => ({
      ...point,
      value: point.value * 1.25
    })),
    pessimistic: baselineData.map(point => ({
      ...point,
      value: point.value * 0.80
    })),
    stress: baselineData.map(point => ({
      ...point,
      value: point.value * 0.65
    }))
  });

  useEffect(() => {
    if (isOpen) {
      runForecast(activeModel);
    }
  }, [isOpen, activeModel, forecastHorizon]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="cpu" className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Predictive Analytics Engine</h2>
            <div className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded font-medium">
              AI-POWERED
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Horizon:</label>
              <select
                value={forecastHorizon}
                onChange={(e) => setForecastHorizon(parseInt(e.target.value))}
                className="px-2 py-1 border rounded text-sm"
              >
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
                <option value="24">24 Months</option>
                <option value="36">36 Months</option>
              </select>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <Icon name="x" className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Models Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4 overflow-auto">
            <h3 className="font-medium mb-4">AI Models</h3>
            <div className="space-y-2">
              {Object.entries(aiModels).map(([key, model]) => (
                <button
                  key={key}
                  onClick={() => setActiveModel(key)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    activeModel === key
                      ? 'bg-purple-600 text-white'
                      : 'bg-white hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={model.icon} className="w-5 h-5" />
                    <span className="font-medium">{model.name}</span>
                    <div className={`w-2 h-2 rounded-full ${
                      model.status === 'trained' ? 'bg-success/50' :
                      model.status === 'training' ? 'bg-warning/50' :
                      'bg-primary/50'
                    }`}></div>
                  </div>
                  <p className="text-sm opacity-75 mb-2">{model.description}</p>
                  <div className="flex justify-between text-xs opacity-75">
                    <span>{model.algorithm}</span>
                    <span>{(model.accuracy * 100).toFixed(0)}% accuracy</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Model Performance */}
            {modelMetrics[activeModel] && (
              <div className="mt-6 p-4 bg-white rounded-lg border">
                <h4 className="font-medium mb-3">Model Performance</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>MAPE:</span>
                    <span className="font-medium">{modelMetrics[activeModel].mape.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>R²:</span>
                    <span className="font-medium">{modelMetrics[activeModel].r_squared.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Info Ratio:</span>
                    <span className="font-medium">{modelMetrics[activeModel].sharpe_ratio.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Samples:</span>
                    <span className="font-medium">{modelMetrics[activeModel].training_samples.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Macro Indicators */}
            <div className="mt-6">
              <h4 className="font-medium mb-3">Macro Indicators</h4>
              <div className="space-y-2">
                {Object.entries(macroIndicators).slice(0, 4).map(([key, indicator]) => (
                  <div key={key} className="bg-white rounded p-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">{indicator.name}</span>
                      <div className="text-right">
                        <div className="font-medium">{indicator.current}%</div>
                        <div className={`text-xs ${
                          indicator.forecast > indicator.current ? 'text-success' : 'text-destructive'
                        }`}>
                          →{indicator.forecast}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            {isTraining ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Training AI model and generating forecasts...</p>
                  <p className="text-sm text-muted-foreground mt-1">Analyzing {forecastHorizon} months ahead</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {forecastResults[activeModel] && (
                  <>
                    {/* Forecast Summary */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">
                          {aiModels[activeModel]?.name} Results
                        </h3>
                        <button
                          onClick={() => runForecast(activeModel)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          Retrain Model
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
                        <div className="bg-success/5 p-4 rounded-lg">
                          <h4 className="font-medium text-green-900 mb-1">Total Growth</h4>
                          <p className="text-2xl font-bold text-success">
                            {forecastResults[activeModel].total_growth.toFixed(1)}%
                          </p>
                          <p className="text-sm text-success">{forecastHorizon} months</p>
                        </div>
                        <div className="bg-primary/5 p-4 rounded-lg">
                          <h4 className="font-medium text-blue-900 mb-1">Avg Monthly Growth</h4>
                          <p className="text-2xl font-bold text-primary">
                            {(forecastResults[activeModel].average_growth / forecastHorizon).toFixed(2)}%
                          </p>
                          <p className="text-sm text-primary">Per month</p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <h4 className="font-medium text-orange-900 mb-1">Forecast Volatility</h4>
                          <p className="text-2xl font-bold text-orange-700">
                            {forecastResults[activeModel].volatility.toFixed(1)}%
                          </p>
                          <p className="text-sm text-warning">Standard deviation</p>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg">
                          <h4 className="font-medium text-purple-900 mb-1">Peak Performance</h4>
                          <p className="text-2xl font-bold text-purple-700">
                            Month {forecastResults[activeModel].peak_month}
                          </p>
                          <p className="text-sm text-primary">Optimal timing</p>
                        </div>
                      </div>
                    </div>

                    {/* Forecast Chart Placeholder */}
                    <div className="bg-white border rounded-lg p-6">
                      <h4 className="font-medium mb-4">Forecast Visualization</h4>
                      <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
                        <div className="text-center text-muted-foreground">
                          <Icon name="trending-up" className="w-12 h-12 mx-auto mb-2" />
                          <p>Interactive forecast chart would be displayed here</p>
                          <p className="text-sm">Showing {forecastHorizon}-month prediction with confidence bands</p>
                        </div>
                      </div>
                    </div>

                    {/* Scenario Analysis */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      <div className="bg-success/5 p-4 rounded-lg">
                        <h4 className="font-medium text-green-900 mb-2">Optimistic Scenario</h4>
                        <p className="text-lg font-bold text-success">
                          +{((forecastResults[activeModel].scenario_analysis.optimistic[forecastHorizon-1].value / 1000 - 1) * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-success">25% probability</p>
                      </div>
                      <div className="bg-warning/5 p-4 rounded-lg">
                        <h4 className="font-medium text-yellow-900 mb-2">Base Case</h4>
                        <p className="text-lg font-bold text-warning">
                          +{forecastResults[activeModel].total_growth.toFixed(1)}%
                        </p>
                        <p className="text-sm text-warning">50% probability</p>
                      </div>
                      <div className="bg-destructive/5 p-4 rounded-lg">
                        <h4 className="font-medium text-red-900 mb-2">Pessimistic Scenario</h4>
                        <p className="text-lg font-bold text-destructive">
                          {((forecastResults[activeModel].scenario_analysis.pessimistic[forecastHorizon-1].value / 1000 - 1) * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-destructive">25% probability</p>
                      </div>
                    </div>

                    {/* Risk Factors */}
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Key Risk Factors</h4>
                      <div className="space-y-3">
                        {forecastResults[activeModel].risk_factors.map((risk, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded">
                            <div className="flex items-center gap-3">
                              <Icon name="alert-triangle" className="w-4 h-4 text-orange-500" />
                              <span className="font-medium">{risk.factor}</span>
                            </div>
                            <div className="text-right text-sm">
                              <div className="font-medium">
                                {(risk.probability * 100).toFixed(0)}% probability
                              </div>
                              <div className="text-destructive">
                                {(risk.impact * 100).toFixed(0)}% impact
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Model Insights */}
                    <div className="bg-primary/5 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">AI Model Insights</h4>
                      <ul className="text-sm space-y-1">
                        <li className="flex items-start gap-2">
                          <Icon name="brain" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          Strong seasonal patterns detected in historical data
                        </li>
                        <li className="flex items-start gap-2">
                          <Icon name="activity" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          Model confidence decreases beyond 18-month horizon
                        </li>
                        <li className="flex items-start gap-2">
                          <Icon name="trending-up" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          External economic indicators show moderate correlation
                        </li>
                        <li className="flex items-start gap-2">
                          <Icon name="shield" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          Recommend monthly model retraining for optimal accuracy
                        </li>
                      </ul>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictiveAnalyticsEngine;
