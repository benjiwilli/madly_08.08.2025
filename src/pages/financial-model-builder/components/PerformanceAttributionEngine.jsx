import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const PerformanceAttributionEngine = ({ isOpen, onClose, portfolioData, benchmarkData, timeframe }) => {
  const [activeAnalysis, setActiveAnalysis] = useState('brinson-attribution');
  const [attributionResults, setAttributionResults] = useState({});
  const [isCalculating, setIsCalculating] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('YTD');

  const attributionMethods = {
    'brinson-attribution': {
      name: 'Brinson Attribution',
      description: 'Sector allocation and security selection analysis',
      icon: 'pie-chart',
      type: 'sector-based'
    },
    'factor-attribution': {
      name: 'Factor Attribution',
      description: 'Risk factor exposure and performance attribution',
      icon: 'layers',
      type: 'factor-based'
    },
    'style-attribution': {
      name: 'Style Attribution',
      description: 'Growth vs Value, Large vs Small cap analysis',
      icon: 'trending-up',
      type: 'style-based'
    },
    'security-attribution': {
      name: 'Security Attribution',
      description: 'Individual security contribution analysis',
      icon: 'target',
      type: 'security-based'
    }
  };

  const sectors = [
    { name: 'Technology', weight_portfolio: 0.28, weight_benchmark: 0.25, return_portfolio: 15.2, return_benchmark: 12.8 },
    { name: 'Healthcare', weight_portfolio: 0.18, weight_benchmark: 0.20, return_portfolio: 8.9, return_benchmark: 9.5 },
    { name: 'Financial Services', weight_portfolio: 0.15, weight_benchmark: 0.18, return_portfolio: 11.2, return_benchmark: 10.1 },
    { name: 'Consumer Discretionary', weight_portfolio: 0.12, weight_benchmark: 0.15, return_portfolio: 7.8, return_benchmark: 6.9 },
    { name: 'Industrials', weight_portfolio: 0.10, weight_benchmark: 0.08, return_portfolio: 9.5, return_benchmark: 8.7 },
    { name: 'Energy', weight_portfolio: 0.08, weight_benchmark: 0.06, return_portfolio: 18.3, return_benchmark: 16.2 },
    { name: 'Materials', weight_portfolio: 0.05, weight_benchmark: 0.04, return_portfolio: 12.1, return_benchmark: 11.8 },
    { name: 'Utilities', weight_portfolio: 0.04, weight_benchmark: 0.04, return_portfolio: 5.2, return_benchmark: 5.8 }
  ];

  const riskFactors = [
    { name: 'Market', exposure: 0.85, return_contribution: 8.2, benchmark_exposure: 1.0 },
    { name: 'Size', exposure: -0.12, return_contribution: -0.8, benchmark_exposure: 0.0 },
    { name: 'Value', exposure: 0.25, return_contribution: 1.9, benchmark_exposure: 0.0 },
    { name: 'Momentum', exposure: 0.18, return_contribution: 2.1, benchmark_exposure: 0.0 },
    { name: 'Quality', exposure: 0.22, return_contribution: 1.5, benchmark_exposure: 0.0 },
    { name: 'Volatility', exposure: -0.08, return_contribution: -0.3, benchmark_exposure: 0.0 }
  ];

  const topSecurities = [
    { symbol: 'AAPL', name: 'Apple Inc.', weight: 0.08, return: 22.5, contribution: 1.8, sector: 'Technology' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', weight: 0.07, return: 28.1, contribution: 1.97, sector: 'Technology' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', weight: 0.06, return: 15.8, contribution: 0.95, sector: 'Technology' },
    { symbol: 'AMZN', name: 'Amazon.com', weight: 0.05, return: -8.2, contribution: -0.41, sector: 'Consumer Discretionary' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', weight: 0.04, return: 45.2, contribution: 1.81, sector: 'Technology' }
  ];

  const calculateBrinsonAttribution = () => {
    const results = sectors.map(sector => {
      const allocationEffect = (sector.weight_portfolio - sector.weight_benchmark) * sector.return_benchmark;
      const selectionEffect = sector.weight_benchmark * (sector.return_portfolio - sector.return_benchmark);
      const interactionEffect = (sector.weight_portfolio - sector.weight_benchmark) * (sector.return_portfolio - sector.return_benchmark);
      
      return {
        ...sector,
        allocation_effect: allocationEffect,
        selection_effect: selectionEffect,
        interaction_effect: interactionEffect,
        total_effect: allocationEffect + selectionEffect + interactionEffect
      };
    });

    const totalAllocation = results.reduce((sum, s) => sum + s.allocation_effect, 0);
    const totalSelection = results.reduce((sum, s) => sum + s.selection_effect, 0);
    const totalInteraction = results.reduce((sum, s) => sum + s.interaction_effect, 0);

    return {
      sector_results: results,
      total_allocation_effect: totalAllocation,
      total_selection_effect: totalSelection,
      total_interaction_effect: totalInteraction,
      total_active_return: totalAllocation + totalSelection + totalInteraction,
      portfolio_return: results.reduce((sum, s) => sum + (s.weight_portfolio * s.return_portfolio), 0),
      benchmark_return: results.reduce((sum, s) => sum + (s.weight_benchmark * s.return_benchmark), 0)
    };
  };

  const calculateFactorAttribution = () => {
    const factorContributions = riskFactors.map(factor => ({
      ...factor,
      active_exposure: factor.exposure - factor.benchmark_exposure,
      attribution: factor.exposure * factor.return_contribution / 100
    }));

    const systematicReturn = factorContributions.reduce((sum, f) => sum + f.attribution, 0);
    const idiosyncraticReturn = 2.3; // Residual return
    const totalReturn = systematicReturn + idiosyncraticReturn;

    return {
      factor_contributions: factorContributions,
      systematic_return: systematicReturn,
      idiosyncratic_return: idiosyncraticReturn,
      total_return: totalReturn,
      factor_variance_explained: 0.78
    };
  };

  const runAttribution = async () => {
    setIsCalculating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      let results = {};

      switch (activeAnalysis) {
        case 'brinson-attribution':
          results = calculateBrinsonAttribution();
          break;
        case 'factor-attribution':
          results = calculateFactorAttribution();
          break;
        case 'style-attribution':
          results = {
            style_exposures: {
              growth_vs_value: { exposure: 0.15, return_contribution: 1.2 },
              large_vs_small: { exposure: -0.08, return_contribution: -0.6 },
              quality_vs_junk: { exposure: 0.22, return_contribution: 1.8 }
            },
            style_return: 2.4
          };
          break;
        case 'security-attribution':
          results = {
            top_contributors: topSecurities.filter(s => s.contribution > 0).slice(0, 5),
            top_detractors: topSecurities.filter(s => s.contribution < 0).slice(0, 5),
            concentration_risk: 0.35
          };
          break;
      }

      setAttributionResults(prev => ({
        ...prev,
        [activeAnalysis]: results
      }));

    } catch (error) {
      console.error('Attribution calculation error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runAttribution();
    }
  }, [isOpen, activeAnalysis, selectedPeriod]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="pie-chart" className="w-6 h-6 text-success" />
            <h2 className="text-xl font-semibold">Performance Attribution Engine</h2>
            <div className="px-2 py-1 bg-success/10 text-success text-xs rounded font-medium">
              FACTOR ANALYSIS
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Period:</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-2 py-1 border rounded text-sm"
              >
                <option value="MTD">Month to Date</option>
                <option value="QTD">Quarter to Date</option>
                <option value="YTD">Year to Date</option>
                <option value="1Y">1 Year</option>
                <option value="3Y">3 Years</option>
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
          {/* Attribution Methods Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4 overflow-auto">
            <h3 className="font-medium mb-4">Attribution Methods</h3>
            <div className="space-y-2">
              {Object.entries(attributionMethods).map(([key, method]) => (
                <button
                  key={key}
                  onClick={() => setActiveAnalysis(key)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    activeAnalysis === key
                      ? 'bg-green-600 text-white'
                      : 'bg-white hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={method.icon} className="w-5 h-5" />
                    <span className="font-medium">{method.name}</span>
                  </div>
                  <p className="text-sm opacity-75">{method.description}</p>
                  <div className="text-xs opacity-75 mt-1 capitalize">
                    {method.type.replace('-', ' ')}
                  </div>
                </button>
              ))}
            </div>

            {/* Performance Summary */}
            <div className="mt-6 p-4 bg-white rounded-lg border">
              <h4 className="font-medium mb-3">Performance Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Portfolio Return:</span>
                  <span className="font-medium text-success">+12.4%</span>
                </div>
                <div className="flex justify-between">
                  <span>Benchmark Return:</span>
                  <span className="font-medium">+10.1%</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>Active Return:</span>
                  <span className="font-medium text-primary">+2.3%</span>
                </div>
                <div className="flex justify-between">
                  <span>Tracking Error:</span>
                  <span className="font-medium">4.8%</span>
                </div>
                <div className="flex justify-between">
                  <span>Information Ratio:</span>
                  <span className="font-medium">0.48</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            {isCalculating ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Calculating performance attribution...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Brinson Attribution */}
                {activeAnalysis === 'brinson-attribution' && attributionResults['brinson-attribution'] && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Brinson Attribution Analysis</h3>
                    
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
                      <div className="bg-primary/5 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-1">Allocation Effect</h4>
                        <p className="text-2xl font-bold text-primary">
                          {attributionResults['brinson-attribution'].total_allocation_effect > 0 ? '+' : ''}
                          {attributionResults['brinson-attribution'].total_allocation_effect.toFixed(2)}%
                        </p>
                      </div>
                      <div className="bg-success/5 p-4 rounded-lg">
                        <h4 className="font-medium text-green-900 mb-1">Selection Effect</h4>
                        <p className="text-2xl font-bold text-success">
                          {attributionResults['brinson-attribution'].total_selection_effect > 0 ? '+' : ''}
                          {attributionResults['brinson-attribution'].total_selection_effect.toFixed(2)}%
                        </p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <h4 className="font-medium text-purple-900 mb-1">Interaction Effect</h4>
                        <p className="text-2xl font-bold text-purple-700">
                          {attributionResults['brinson-attribution'].total_interaction_effect > 0 ? '+' : ''}
                          {attributionResults['brinson-attribution'].total_interaction_effect.toFixed(2)}%
                        </p>
                      </div>
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <h4 className="font-medium text-orange-900 mb-1">Total Active Return</h4>
                        <p className="text-2xl font-bold text-orange-700">
                          {attributionResults['brinson-attribution'].total_active_return > 0 ? '+' : ''}
                          {attributionResults['brinson-attribution'].total_active_return.toFixed(2)}%
                        </p>
                      </div>
                    </div>

                    {/* Sector Attribution Table */}
                    <div className="bg-white border rounded-lg overflow-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="p-3 text-left font-medium">Sector</th>
                            <th className="p-3 text-center font-medium">Portfolio Weight</th>
                            <th className="p-3 text-center font-medium">Benchmark Weight</th>
                            <th className="p-3 text-center font-medium">Allocation Effect</th>
                            <th className="p-3 text-center font-medium">Selection Effect</th>
                            <th className="p-3 text-center font-medium">Total Effect</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attributionResults['brinson-attribution'].sector_results.map((sector, index) => (
                            <tr key={index} className="border-t">
                              <td className="p-3 font-medium">{sector.name}</td>
                              <td className="p-3 text-center">{(sector.weight_portfolio * 100).toFixed(1)}%</td>
                              <td className="p-3 text-center">{(sector.weight_benchmark * 100).toFixed(1)}%</td>
                              <td className={`p-3 text-center font-medium ${
                                sector.allocation_effect > 0 ? 'text-success' : 'text-destructive'
                              }`}>
                                {sector.allocation_effect > 0 ? '+' : ''}{sector.allocation_effect.toFixed(2)}%
                              </td>
                              <td className={`p-3 text-center font-medium ${
                                sector.selection_effect > 0 ? 'text-success' : 'text-destructive'
                              }`}>
                                {sector.selection_effect > 0 ? '+' : ''}{sector.selection_effect.toFixed(2)}%
                              </td>
                              <td className={`p-3 text-center font-medium ${
                                sector.total_effect > 0 ? 'text-success' : 'text-destructive'
                              }`}>
                                {sector.total_effect > 0 ? '+' : ''}{sector.total_effect.toFixed(2)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Factor Attribution */}
                {activeAnalysis === 'factor-attribution' && attributionResults['factor-attribution'] && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Factor Attribution Analysis</h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                      <div className="bg-primary/5 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-1">Systematic Return</h4>
                        <p className="text-2xl font-bold text-primary">
                          +{attributionResults['factor-attribution'].systematic_return.toFixed(2)}%
                        </p>
                      </div>
                      <div className="bg-success/5 p-4 rounded-lg">
                        <h4 className="font-medium text-green-900 mb-1">Idiosyncratic Return</h4>
                        <p className="text-2xl font-bold text-success">
                          +{attributionResults['factor-attribution'].idiosyncratic_return.toFixed(2)}%
                        </p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <h4 className="font-medium text-purple-900 mb-1">Variance Explained</h4>
                        <p className="text-2xl font-bold text-purple-700">
                          {(attributionResults['factor-attribution'].factor_variance_explained * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Factor Contributions</h4>
                      <div className="space-y-3">
                        {attributionResults['factor-attribution'].factor_contributions.map((factor, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded">
                            <div className="flex items-center gap-3">
                              <span className="font-medium">{factor.name}</span>
                              <span className="text-sm text-muted-foreground">
                                Exposure: {factor.exposure.toFixed(2)}
                              </span>
                            </div>
                            <div className={`font-medium ${
                              factor.attribution > 0 ? 'text-success' : 'text-destructive'
                            }`}>
                              {factor.attribution > 0 ? '+' : ''}{factor.attribution.toFixed(2)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Security Attribution */}
                {activeAnalysis === 'security-attribution' && attributionResults['security-attribution'] && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Security Attribution Analysis</h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white border rounded-lg p-4">
                        <h4 className="font-medium mb-3 text-success">Top Contributors</h4>
                        <div className="space-y-2">
                          {attributionResults['security-attribution'].top_contributors.map((security, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-success/5 rounded">
                              <div>
                                <div className="font-medium">{security.symbol}</div>
                                <div className="text-sm text-muted-foreground">{security.name}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium text-success">+{security.contribution.toFixed(2)}%</div>
                                <div className="text-sm text-muted-foreground">{(security.weight * 100).toFixed(1)}% weight</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white border rounded-lg p-4">
                        <h4 className="font-medium mb-3 text-destructive">Top Detractors</h4>
                        <div className="space-y-2">
                          {attributionResults['security-attribution'].top_detractors.map((security, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-destructive/5 rounded">
                              <div>
                                <div className="font-medium">{security.symbol}</div>
                                <div className="text-sm text-muted-foreground">{security.name}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium text-destructive">{security.contribution.toFixed(2)}%</div>
                                <div className="text-sm text-muted-foreground">{(security.weight * 100).toFixed(1)}% weight</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Insights and Recommendations */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium mb-3">Attribution Insights</h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h5 className="font-medium mb-2">Key Findings</h5>
                      <ul className="space-y-1 text-foreground">
                        <li>• Technology overweight contributed +1.2% to performance</li>
                        <li>• Security selection was the primary driver of outperformance</li>
                        <li>• Factor exposure to momentum added +2.1% return</li>
                        <li>• Concentration risk within top 5 holdings: 35%</li>
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium mb-2">Recommendations</h5>
                      <ul className="space-y-1 text-foreground">
                        <li>• Consider reducing technology overweight</li>
                        <li>• Maintain strong security selection capabilities</li>
                        <li>• Monitor factor timing for momentum exposure</li>
                        <li>• Evaluate concentration risk management</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceAttributionEngine;
