import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const RiskQuantificationEngine = ({ isOpen, onClose, gridData, assumptions, portfolioData }) => {
  const [activeMetric, setActiveMetric] = useState('var');
  const [riskResults, setRiskResults] = useState({});
  const [sensitivityData, setSensitivityData] = useState({});
  const [isCalculating, setIsCalculating] = useState(false);
  const [timeHorizon, setTimeHorizon] = useState(1); // days
  const [confidenceLevel, setConfidenceLevel] = useState(95);

  const riskMetrics = {
    var: {
      name: 'Value at Risk',
      description: 'Maximum expected loss over time horizon',
      icon: 'alert-triangle',
      unit: '$',
      color: 'red'
    },
    expectedShortfall: {
      name: 'Expected Shortfall',
      description: 'Expected loss beyond VaR threshold',
      icon: 'trending-down',
      unit: '$',
      color: 'orange'
    },
    volatility: {
      name: 'Portfolio Volatility',
      description: 'Standard deviation of returns',
      icon: 'activity',
      unit: '%',
      color: 'blue'
    },
    sharpe: {
      name: 'Sharpe Ratio',
      description: 'Risk-adjusted return measure',
      icon: 'target',
      unit: 'ratio',
      color: 'green'
    },
    beta: {
      name: 'Portfolio Beta',
      description: 'Systematic risk relative to market',
      icon: 'trending-up',
      unit: 'ratio',
      color: 'purple'
    },
    correlation: {
      name: 'Asset Correlations',
      description: 'Cross-asset correlation matrix',
      icon: 'grid',
      unit: 'correlation',
      color: 'indigo'
    }
  };

  const sensitivityVariables = {
    interest_rates: {
      name: 'Interest Rates',
      current: 0.045,
      shocks: [-0.02, -0.01, -0.005, 0, 0.005, 0.01, 0.02],
      impact_type: 'discount_rate'
    },
    credit_spreads: {
      name: 'Credit Spreads',
      current: 0.015,
      shocks: [-0.01, -0.005, -0.002, 0, 0.002, 0.005, 0.01],
      impact_type: 'cost_of_capital'
    },
    equity_volatility: {
      name: 'Equity Volatility',
      current: 0.18,
      shocks: [-0.05, -0.03, -0.01, 0, 0.01, 0.03, 0.05],
      impact_type: 'valuation_multiple'
    },
    fx_rates: {
      name: 'FX Rates',
      current: 1.08,
      shocks: [-0.1, -0.05, -0.02, 0, 0.02, 0.05, 0.1],
      impact_type: 'currency_exposure'
    },
    commodity_prices: {
      name: 'Commodity Prices',
      current: 75,
      shocks: [-0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2],
      impact_type: 'input_costs'
    }
  };

  const calculateRiskMetrics = async () => {
    setIsCalculating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));

      const baseValue = 1250000000; // $1.25B portfolio value
      const dailyVol = 0.015; // 1.5% daily volatility
      const annualVol = dailyVol * Math.sqrt(252);

      // Calculate VaR using normal distribution approximation
      const zScore = confidenceLevel === 95 ? 1.645 : confidenceLevel === 99 ? 2.326 : 1.282;
      const varDaily = baseValue * dailyVol * zScore;
      const varHorizon = varDaily * Math.sqrt(timeHorizon);

      // Expected Shortfall (CVaR)
      const expectedShortfall = varHorizon * 1.28; // Approximation for normal distribution

      // Portfolio metrics
      const sharpeRatio = 0.08 / annualVol; // Assuming 8% excess return
      const portfolioBeta = 1.15;
      
      setRiskResults({
        var: {
          daily: varDaily,
          horizon: varHorizon,
          percentage: (varHorizon / baseValue) * 100
        },
        expectedShortfall: {
          value: expectedShortfall,
          percentage: (expectedShortfall / baseValue) * 100
        },
        volatility: {
          daily: dailyVol * 100,
          annual: annualVol * 100
        },
        sharpe: sharpeRatio,
        beta: portfolioBeta,
        correlation: generateCorrelationMatrix()
      });

    } catch (error) {
      console.error('Risk calculation error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const calculateSensitivityAnalysis = async () => {
    setIsCalculating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const baseValue = 1250000000;
      const sensitivity = {};

      Object.entries(sensitivityVariables).forEach(([key, variable]) => {
        const impacts = variable.shocks.map(shock => {
          // Simulate impact calculation
          let impactFactor = 1;
          
          switch (variable.impact_type) {
            case 'discount_rate':
              impactFactor = 1 / (1 + shock * 2); // Inverse relationship
              break;
            case 'cost_of_capital':
              impactFactor = 1 - (shock * 1.5); // Negative relationship
              break;
            case 'valuation_multiple':
              impactFactor = 1 - (shock * 0.8); // Negative relationship with vol
              break;
            case 'currency_exposure':
              impactFactor = 1 + (shock * 0.3); // 30% FX exposure
              break;
            case 'input_costs':
              impactFactor = 1 - (shock * 0.2); // 20% cost impact
              break;
            default:
              impactFactor = 1 - (shock * 0.5);
          }

          const newValue = baseValue * impactFactor;
          return {
            shock: shock,
            value: newValue,
            impact: ((newValue - baseValue) / baseValue) * 100,
            shockLabel: `${shock > 0 ? '+' : ''}${(shock * 100).toFixed(1)}%`
          };
        });

        sensitivity[key] = {
          name: variable.name,
          current: variable.current,
          impacts: impacts,
          sensitivity_score: Math.max(...impacts.map(i => Math.abs(i.impact))) // Max impact
        };
      });

      setSensitivityData(sensitivity);

    } catch (error) {
      console.error('Sensitivity analysis error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const generateCorrelationMatrix = () => {
    const assets = ['Equity', 'Fixed Income', 'Real Estate', 'Commodities', 'FX'];
    const matrix = {};
    
    assets.forEach(asset1 => {
      matrix[asset1] = {};
      assets.forEach(asset2 => {
        if (asset1 === asset2) {
          matrix[asset1][asset2] = 1.0;
        } else {
          // Generate realistic correlations
          const correlation = Math.random() * 0.8 - 0.1; // Range: -0.1 to 0.7
          matrix[asset1][asset2] = Math.round(correlation * 100) / 100;
        }
      });
    });
    
    return matrix;
  };

  useEffect(() => {
    if (isOpen) {
      calculateRiskMetrics();
      calculateSensitivityAnalysis();
    }
  }, [isOpen, timeHorizon, confidenceLevel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="shield" className="w-6 h-6 text-destructive" />
            <h2 className="text-xl font-semibold">Risk Quantification Engine</h2>
            <div className="px-2 py-1 bg-destructive/10 text-destructive text-xs rounded font-medium">
              ENTERPRISE RISK
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Time Horizon:</label>
              <select
                value={timeHorizon}
                onChange={(e) => setTimeHorizon(parseInt(e.target.value))}
                className="px-2 py-1 border rounded text-sm"
              >
                <option value="1">1 Day</option>
                <option value="5">5 Days</option>
                <option value="10">10 Days</option>
                <option value="22">1 Month</option>
                <option value="66">3 Months</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Confidence:</label>
              <select
                value={confidenceLevel}
                onChange={(e) => setConfidenceLevel(parseInt(e.target.value))}
                className="px-2 py-1 border rounded text-sm"
              >
                <option value="90">90%</option>
                <option value="95">95%</option>
                <option value="99">99%</option>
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
          {/* Risk Metrics Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4 overflow-auto">
            <h3 className="font-medium mb-4">Risk Metrics</h3>
            <div className="space-y-2">
              {Object.entries(riskMetrics).map(([key, metric]) => (
                <button
                  key={key}
                  onClick={() => setActiveMetric(key)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    activeMetric === key
                      ? `bg-${metric.color}-600 text-white`
                      : 'bg-white hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={metric.icon} className="w-5 h-5" />
                    <span className="font-medium">{metric.name}</span>
                  </div>
                  <p className="text-sm opacity-75">{metric.description}</p>
                </button>
              ))}
            </div>

            {/* Quick Stats */}
            {riskResults.var && (
              <div className="mt-6 p-4 bg-white rounded-lg border">
                <h4 className="font-medium mb-3">Risk Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>VaR ({confidenceLevel}%):</span>
                    <span className="font-medium text-destructive">
                      ${(riskResults.var.horizon / 1000000).toFixed(1)}M
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Expected Shortfall:</span>
                    <span className="font-medium text-warning">
                      ${(riskResults.expectedShortfall.value / 1000000).toFixed(1)}M
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Portfolio Vol:</span>
                    <span className="font-medium text-primary">
                      {riskResults.volatility.annual.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sharpe Ratio:</span>
                    <span className="font-medium text-success">
                      {riskResults.sharpe.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            {isCalculating ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Calculating risk metrics...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Risk Metric Display */}
                {activeMetric === 'var' && riskResults.var && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Value at Risk Analysis</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                      <div className="bg-destructive/5 p-6 rounded-lg">
                        <h4 className="font-medium text-red-900 mb-2">VaR ({timeHorizon} day{timeHorizon > 1 ? 's' : ''})</h4>
                        <p className="text-2xl font-bold text-destructive">
                          ${(riskResults.var.horizon / 1000000).toFixed(1)}M
                        </p>
                        <p className="text-sm text-destructive mt-1">
                          {riskResults.var.percentage.toFixed(2)}% of portfolio value
                        </p>
                      </div>
                      <div className="bg-orange-50 p-6 rounded-lg">
                        <h4 className="font-medium text-orange-900 mb-2">Daily VaR</h4>
                        <p className="text-2xl font-bold text-orange-700">
                          ${(riskResults.var.daily / 1000000).toFixed(1)}M
                        </p>
                        <p className="text-sm text-warning mt-1">
                          {confidenceLevel}% confidence level
                        </p>
                      </div>
                      <div className="bg-warning/5 p-6 rounded-lg">
                        <h4 className="font-medium text-yellow-900 mb-2">Annualized VaR</h4>
                        <p className="text-2xl font-bold text-warning">
                          ${(riskResults.var.daily * Math.sqrt(252) / 1000000).toFixed(1)}M
                        </p>
                        <p className="text-sm text-warning mt-1">
                          252-day extrapolation
                        </p>
                      </div>
                    </div>

                    {/* VaR Interpretation */}
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">Risk Interpretation</h4>
                      <p className="text-sm text-foreground">
                        There is a {100 - confidenceLevel}% probability that the portfolio will lose more than{' '}
                        <span className="font-medium">${(riskResults.var.horizon / 1000000).toFixed(1)}M</span>{' '}
                        over the next {timeHorizon} day{timeHorizon > 1 ? 's' : ''}.
                      </p>
                    </div>
                  </div>
                )}

                {activeMetric === 'expectedShortfall' && riskResults.expectedShortfall && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Expected Shortfall (CVaR)</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                      <div className="bg-orange-50 p-6 rounded-lg">
                        <h4 className="font-medium text-orange-900 mb-2">Expected Shortfall</h4>
                        <p className="text-2xl font-bold text-orange-700">
                          ${(riskResults.expectedShortfall.value / 1000000).toFixed(1)}M
                        </p>
                        <p className="text-sm text-warning mt-1">
                          Average loss beyond VaR
                        </p>
                      </div>
                      <div className="bg-destructive/5 p-6 rounded-lg">
                        <h4 className="font-medium text-red-900 mb-2">Tail Risk Impact</h4>
                        <p className="text-2xl font-bold text-destructive">
                          {riskResults.expectedShortfall.percentage.toFixed(2)}%
                        </p>
                        <p className="text-sm text-destructive mt-1">
                          Of portfolio value
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeMetric === 'correlation' && riskResults.correlation && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Asset Correlation Matrix</h3>
                    <div className="bg-white border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="p-3 text-left font-medium">Asset</th>
                            {Object.keys(riskResults.correlation).map(asset => (
                              <th key={asset} className="p-3 text-center font-medium text-xs">
                                {asset}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(riskResults.correlation).map(([asset1, correlations]) => (
                            <tr key={asset1} className="border-t">
                              <td className="p-3 font-medium">{asset1}</td>
                              {Object.entries(correlations).map(([asset2, corr]) => (
                                <td key={asset2} className="p-3 text-center">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    corr === 1 ? 'bg-muted text-foreground' :
                                    corr > 0.5 ? 'bg-destructive/10 text-destructive' :
                                    corr > 0 ? 'bg-warning/10 text-warning' :
                                    'bg-success/10 text-success'
                                  }`}>
                                    {corr.toFixed(2)}
                                  </span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Sensitivity Analysis */}
                {Object.keys(sensitivityData).length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Sensitivity Analysis</h3>
                    <div className="space-y-4">
                      {Object.entries(sensitivityData).map(([key, data]) => (
                        <div key={key} className="bg-white border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">{data.name}</h4>
                            <div className="text-sm text-muted-foreground">
                              Sensitivity Score: {data.sensitivity_score.toFixed(1)}%
                            </div>
                          </div>
                          <div className="grid grid-cols-7 gap-2">
                            {data.impacts.map((impact, index) => (
                              <div key={index} className="text-center">
                                <div className="text-xs text-muted-foreground mb-1">
                                  {impact.shockLabel}
                                </div>
                                <div className={`p-2 rounded text-xs font-medium ${
                                  impact.impact > 0 ? 'bg-success/10 text-success' : 
                                  impact.impact < -5 ? 'bg-destructive/10 text-destructive' :
                                  'bg-warning/10 text-warning'
                                }`}>
                                  {impact.impact > 0 ? '+' : ''}{impact.impact.toFixed(1)}%
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Items */}
                <div className="bg-primary/5 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Risk Management Recommendations</h4>
                  <ul className="text-sm space-y-1">
                    <li className="flex items-start gap-2">
                      <Icon name="check-circle" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      Consider hedging interest rate exposure through derivatives
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon name="check-circle" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      Monitor correlation changes during market stress
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon name="check-circle" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      Implement dynamic position sizing based on VaR limits
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon name="check-circle" className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      Regular stress testing of extreme scenarios
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskQuantificationEngine;
