import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const CorrelationAnalyzer = ({ isOpen, onClose, portfolioData, marketData }) => {
  const [activeView, setActiveView] = useState('correlation-matrix');
  const [correlationData, setCorrelationData] = useState({});
  const [factorAnalysis, setFactorAnalysis] = useState({});
  const [timeFrame, setTimeFrame] = useState('1Y');
  const [isCalculating, setIsCalculating] = useState(false);
  const [selectedAssets, setSelectedAssets] = useState([]);

  const assetCategories = {
    equities: {
      name: 'Equity Holdings',
      assets: [
        { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', weight: 0.08 },
        { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', weight: 0.07 },
        { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', weight: 0.06 },
        { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary', weight: 0.05 },
        { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Discretionary', weight: 0.04 }
      ]
    },
    fixed_income: {
      name: 'Fixed Income',
      assets: [
        { symbol: 'AGG', name: 'Core Bond ETF', sector: 'Government', weight: 0.15 },
        { symbol: 'TLT', name: 'Long Treasury ETF', sector: 'Government', weight: 0.10 },
        { symbol: 'HYG', name: 'High Yield ETF', sector: 'Corporate', weight: 0.08 },
        { symbol: 'EMB', name: 'EM Bond ETF', sector: 'Emerging Markets', weight: 0.05 }
      ]
    },
    alternatives: {
      name: 'Alternative Investments',
      assets: [
        { symbol: 'VNQ', name: 'Real Estate ETF', sector: 'Real Estate', weight: 0.12 },
        { symbol: 'GLD', name: 'Gold ETF', sector: 'Commodities', weight: 0.08 },
        { symbol: 'USO', name: 'Oil ETF', sector: 'Commodities', weight: 0.04 },
        { symbol: 'UNG', name: 'Natural Gas ETF', sector: 'Commodities', weight: 0.03 }
      ]
    }
  };

  const riskFactors = {
    market: { name: 'Market Factor', beta: 1.0, exposure: 0.65 },
    size: { name: 'Size Factor (SMB)', beta: 0.15, exposure: 0.12 },
    value: { name: 'Value Factor (HML)', beta: -0.08, exposure: -0.05 },
    momentum: { name: 'Momentum Factor', beta: 0.22, exposure: 0.18 },
    quality: { name: 'Quality Factor', beta: 0.18, exposure: 0.14 },
    volatility: { name: 'Volatility Factor', beta: -0.12, exposure: -0.08 }
  };

  const generateCorrelationMatrix = () => {
    const allAssets = [
      ...assetCategories.equities.assets,
      ...assetCategories.fixed_income.assets,
      ...assetCategories.alternatives.assets
    ];

    const matrix = {};
    const returns = {};

    // Generate mock historical returns
    allAssets.forEach(asset => {
      returns[asset.symbol] = Array.from({ length: 252 }, () => 
        (Math.random() - 0.5) * 0.04 // Daily returns between -2% and +2%
      );
    });

    // Calculate correlations
    allAssets.forEach(asset1 => {
      matrix[asset1.symbol] = {};
      allAssets.forEach(asset2 => {
        if (asset1.symbol === asset2.symbol) {
          matrix[asset1.symbol][asset2.symbol] = 1.0;
        } else {
          const corr = calculateCorrelation(returns[asset1.symbol], returns[asset2.symbol]);
          matrix[asset1.symbol][asset2.symbol] = Math.round(corr * 100) / 100;
        }
      });
    });

    return { matrix, assets: allAssets };
  };

  const calculateCorrelation = (x, y) => {
    const n = x.length;
    const meanX = x.reduce((a, b) => a + b) / n;
    const meanY = y.reduce((a, b) => a + b) / n;
    
    let numerator = 0;
    let sumXSquare = 0;
    let sumYSquare = 0;
    
    for (let i = 0; i < n; i++) {
      numerator += (x[i] - meanX) * (y[i] - meanY);
      sumXSquare += Math.pow(x[i] - meanX, 2);
      sumYSquare += Math.pow(y[i] - meanY, 2);
    }
    
    return numerator / Math.sqrt(sumXSquare * sumYSquare);
  };

  const performFactorAnalysis = () => {
    // Mock factor analysis results
    const analysis = {
      explained_variance: {
        factor1: 0.42, // Market factor
        factor2: 0.18, // Size factor
        factor3: 0.12, // Value factor
        factor4: 0.08, // Momentum factor
        residual: 0.20
      },
      factor_loadings: {},
      risk_attribution: {
        systematic_risk: 0.78,
        idiosyncratic_risk: 0.22,
        concentration_risk: 0.15
      }
    };

    // Generate factor loadings for each asset
    Object.values(assetCategories).forEach(category => {
      category.assets.forEach(asset => {
        analysis.factor_loadings[asset.symbol] = {
          market: 0.8 + (Math.random() - 0.5) * 0.4,
          size: (Math.random() - 0.5) * 0.6,
          value: (Math.random() - 0.5) * 0.5,
          momentum: (Math.random() - 0.5) * 0.7,
          quality: (Math.random() - 0.5) * 0.4,
          volatility: (Math.random() - 0.5) * 0.3
        };
      });
    });

    return analysis;
  };

  const runAnalysis = async () => {
    setIsCalculating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const correlationResults = generateCorrelationMatrix();
      const factorResults = performFactorAnalysis();

      setCorrelationData(correlationResults);
      setFactorAnalysis(factorResults);

    } catch (error) {
      console.error('Correlation analysis error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runAnalysis();
    }
  }, [isOpen, timeFrame]);

  const getCorrelationColor = (correlation) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.8) return 'bg-destructive/50';
    if (abs >= 0.6) return 'bg-orange-500';
    if (abs >= 0.4) return 'bg-warning/50';
    if (abs >= 0.2) return 'bg-success/50';
    return 'bg-gray-300';
  };

  const getCorrelationIntensity = (correlation) => {
    const abs = Math.abs(correlation);
    return `opacity-${Math.round(abs * 100)}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="grid" className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Correlation Analyzer</h2>
            <div className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded font-medium">
              FACTOR ANALYSIS
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Time Frame:</label>
              <select
                value={timeFrame}
                onChange={(e) => setTimeFrame(e.target.value)}
                className="px-2 py-1 border rounded text-sm"
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
                <option value="1Y">1 Year</option>
                <option value="2Y">2 Years</option>
                <option value="5Y">5 Years</option>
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

        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveView('correlation-matrix')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeView === 'correlation-matrix'
                ? 'border-b-2 border-indigo-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Correlation Matrix
          </button>
          <button
            onClick={() => setActiveView('factor-analysis')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeView === 'factor-analysis'
                ? 'border-b-2 border-indigo-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Factor Analysis
          </button>
          <button
            onClick={() => setActiveView('risk-attribution')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeView === 'risk-attribution'
                ? 'border-b-2 border-indigo-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Risk Attribution
          </button>
          <button
            onClick={() => setActiveView('portfolio-impact')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeView === 'portfolio-impact'
                ? 'border-b-2 border-indigo-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Portfolio Impact
          </button>
        </div>

        <div className="flex-1 overflow-hidden">
          {isCalculating ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Analyzing correlations and factor exposures...</p>
              </div>
            </div>
          ) : (
            <div className="p-6 h-full overflow-auto">
              {/* Correlation Matrix View */}
              {activeView === 'correlation-matrix' && correlationData.matrix && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Asset Correlation Matrix</h3>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-destructive/50 rounded"></div>
                        <span>High (≥0.8)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-orange-500 rounded"></div>
                        <span>Medium (0.6-0.8)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-warning/50 rounded"></div>
                        <span>Low (0.4-0.6)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-success/50 rounded"></div>
                        <span>Very Low (0.2-0.4)</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border rounded-lg overflow-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="p-2 text-left font-medium sticky left-0 bg-muted/50">Asset</th>
                          {correlationData.assets.map(asset => (
                            <th key={asset.symbol} className="p-2 text-center font-medium min-w-[60px]">
                              <div className="text-xs">{asset.symbol}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {correlationData.assets.map((asset1, i) => (
                          <tr key={asset1.symbol} className="border-t">
                            <td className="p-2 font-medium sticky left-0 bg-white border-r">
                              <div className="flex items-center gap-2">
                                <span>{asset1.symbol}</span>
                                <span className="text-xs text-muted-foreground">{asset1.sector}</span>
                              </div>
                            </td>
                            {correlationData.assets.map((asset2, j) => (
                              <td key={asset2.symbol} className="p-1 text-center">
                                <div 
                                  className={`w-10 h-10 rounded flex items-center justify-center text-white text-xs font-medium mx-auto ${
                                    getCorrelationColor(correlationData.matrix[asset1.symbol][asset2.symbol])
                                  }`}
                                  title={`${asset1.symbol} vs ${asset2.symbol}: ${correlationData.matrix[asset1.symbol][asset2.symbol]}`}
                                >
                                  {correlationData.matrix[asset1.symbol][asset2.symbol].toFixed(2)}
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* High Correlation Warnings */}
                  <div className="bg-warning/5 p-4 rounded-lg">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Icon name="alert-triangle" className="w-4 h-4 text-warning" />
                      High Correlation Alert
                    </h4>
                    <p className="text-sm text-warning">
                      Several technology stocks show correlations above 0.7, indicating potential concentration risk.
                      Consider diversification to reduce portfolio volatility during sector-specific stress events.
                    </p>
                  </div>
                </div>
              )}

              {/* Factor Analysis View */}
              {activeView === 'factor-analysis' && factorAnalysis.factor_loadings && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Multi-Factor Risk Model</h3>
                  
                  {/* Explained Variance */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Variance Explained by Factors</h4>
                      <div className="space-y-3">
                        {Object.entries(factorAnalysis.explained_variance).map(([factor, variance]) => (
                          <div key={factor} className="flex items-center justify-between">
                            <span className="text-sm capitalize">{factor.replace('_', ' ')}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-indigo-600 h-2 rounded-full"
                                  style={{ width: `${variance * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium w-12 text-right">
                                {(variance * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Risk Factor Exposures</h4>
                      <div className="space-y-3">
                        {Object.entries(riskFactors).map(([key, factor]) => (
                          <div key={key} className="flex items-center justify-between">
                            <span className="text-sm">{factor.name}</span>
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-medium ${
                                factor.exposure > 0 ? 'text-success' : 'text-destructive'
                              }`}>
                                {factor.exposure > 0 ? '+' : ''}{(factor.exposure * 100).toFixed(1)}%
                              </span>
                              <span className="text-xs text-muted-foreground">
                                β={factor.beta.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Factor Loadings Heatmap */}
                  <div className="bg-white border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Asset Factor Loadings</h4>
                    <div className="overflow-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="p-2 text-left">Asset</th>
                            {Object.keys(riskFactors).map(factor => (
                              <th key={factor} className="p-2 text-center capitalize">
                                {factor}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(factorAnalysis.factor_loadings).slice(0, 10).map(([symbol, loadings]) => (
                            <tr key={symbol} className="border-b">
                              <td className="p-2 font-medium">{symbol}</td>
                              {Object.entries(loadings).map(([factor, loading]) => (
                                <td key={factor} className="p-2 text-center">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    Math.abs(loading) > 0.5 ? 
                                      (loading > 0 ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive') :
                                      'bg-muted text-foreground'
                                  }`}>
                                    {loading.toFixed(2)}
                                  </span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Risk Attribution View */}
              {activeView === 'risk-attribution' && factorAnalysis.risk_attribution && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Risk Attribution Analysis</h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-primary/5 p-6 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Systematic Risk</h4>
                      <p className="text-2xl font-bold text-primary">
                        {(factorAnalysis.risk_attribution.systematic_risk * 100).toFixed(1)}%
                      </p>
                      <p className="text-sm text-primary mt-1">Market-driven risk</p>
                    </div>
                    <div className="bg-success/5 p-6 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Idiosyncratic Risk</h4>
                      <p className="text-2xl font-bold text-success">
                        {(factorAnalysis.risk_attribution.idiosyncratic_risk * 100).toFixed(1)}%
                      </p>
                      <p className="text-sm text-success mt-1">Asset-specific risk</p>
                    </div>
                    <div className="bg-orange-50 p-6 rounded-lg">
                      <h4 className="font-medium text-orange-900 mb-2">Concentration Risk</h4>
                      <p className="text-2xl font-bold text-orange-700">
                        {(factorAnalysis.risk_attribution.concentration_risk * 100).toFixed(1)}%
                      </p>
                      <p className="text-sm text-warning mt-1">Position concentration</p>
                    </div>
                  </div>

                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-medium mb-3">Risk Decomposition Insights</h4>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                      <div>
                        <h5 className="font-medium mb-2">Systematic Risk Drivers</h5>
                        <ul className="space-y-1 text-foreground">
                          <li>• Market factor: 42% of total variance</li>
                          <li>• Size factor: 18% contribution</li>
                          <li>• Momentum factor: 12% contribution</li>
                          <li>• High correlation with broad market</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium mb-2">Risk Management Actions</h5>
                        <ul className="space-y-1 text-foreground">
                          <li>• Consider factor-neutral positions</li>
                          <li>• Hedge systematic exposures</li>
                          <li>• Diversify across uncorrelated assets</li>
                          <li>• Monitor factor regime changes</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Portfolio Impact View */}
              {activeView === 'portfolio-impact' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Portfolio Impact Assessment</h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Diversification Benefits</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Portfolio Volatility</span>
                          <span className="font-medium">14.2%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Weighted Average Vol</span>
                          <span className="font-medium">18.7%</span>
                        </div>
                        <div className="flex justify-between items-center border-t pt-2">
                          <span className="text-sm font-medium">Diversification Benefit</span>
                          <span className="font-bold text-success">-4.5%</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Correlation Impact</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Average Correlation</span>
                          <span className="font-medium">0.45</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Max Pairwise Correlation</span>
                          <span className="font-medium text-destructive">0.87</span>
                        </div>
                        <div className="flex justify-between items-center border-t pt-2">
                          <span className="text-sm font-medium">Correlation Risk Score</span>
                          <span className="font-bold text-warning">Medium</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-primary/5 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Portfolio Optimization Recommendations</h4>
                    <ul className="text-sm space-y-1">
                      <li className="flex items-start gap-2">
                        <Icon name="trending-up" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        Reduce technology sector concentration to improve diversification
                      </li>
                      <li className="flex items-start gap-2">
                        <Icon name="shield" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        Add negatively correlated assets (e.g., utilities, consumer staples)
                      </li>
                      <li className="flex items-start gap-2">
                        <Icon name="globe" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        Increase international exposure to reduce US market dependence
                      </li>
                      <li className="flex items-start gap-2">
                        <Icon name="activity" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        Consider factor-based strategies to manage systematic risk
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CorrelationAnalyzer;
