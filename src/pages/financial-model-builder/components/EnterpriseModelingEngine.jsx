import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const EnterpriseModelingEngine = ({ isOpen, onClose, gridData, onModelChange }) => {
  const [activeMethod, setActiveMethod] = useState('dcf');
  const [modelResults, setModelResults] = useState({});
  const [validationResults, setValidationResults] = useState({});
  const [isCalculating, setIsCalculating] = useState(false);

  const valuationMethods = {
    dcf: {
      name: 'Discounted Cash Flow',
      description: 'Traditional DCF with multiple growth scenarios',
      icon: 'trending-up',
      inputs: ['revenue', 'margins', 'capex', 'tax_rate', 'wacc', 'terminal_growth']
    },
    lbo: {
      name: 'Leveraged Buyout',
      description: 'LBO analysis with leverage scenarios',
      icon: 'calculator',
      inputs: ['purchase_price', 'debt_multiple', 'equity_contribution', 'exit_multiple']
    },
    comparable: {
      name: 'Comparable Analysis',
      description: 'Market multiples and peer analysis',
      icon: 'bar-chart',
      inputs: ['revenue', 'ebitda', 'industry_multiples', 'growth_premium']
    },
    precedent: {
      name: 'Precedent Transactions',
      description: 'Historical transaction analysis',
      icon: 'history',
      inputs: ['transaction_multiples', 'control_premium', 'synergies']
    }
  };

  const runValuation = async (method) => {
    setIsCalculating(true);
    try {
      // Simulate advanced valuation calculations
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockResults = {
        dcf: {
          equity_value: 1250000000,
          enterprise_value: 1500000000,
          per_share_value: 52.08,
          sensitivity_range: [45.20, 58.96],
          wacc_sensitivity: [8.5, 9.0, 9.5, 10.0, 10.5],
          irr: 15.2
        },
        lbo: {
          equity_irr: 22.5,
          equity_multiple: 3.2,
          debt_paydown: 0.65,
          exit_value: 1800000000
        },
        comparable: {
          ev_revenue: 2.8,
          ev_ebitda: 12.5,
          implied_value: 1320000000,
          percentile_rank: 75
        },
        precedent: {
          median_multiple: 14.2,
          control_premium: 0.25,
          implied_value: 1425000000
        }
      };

      setModelResults(prev => ({
        ...prev,
        [method]: mockResults[method]
      }));

      // Run validation
      setValidationResults(prev => ({
        ...prev,
        [method]: {
          accuracy: 0.92,
          confidence: 0.87,
          warnings: method === 'dcf' ? ['Terminal growth rate seems high'] : [],
          recommendations: ['Consider stress testing key assumptions']
        }
      }));

    } catch (error) {
      console.error('Valuation calculation error:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeMethod) {
      runValuation(activeMethod);
    }
  }, [isOpen, activeMethod]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="calculator" className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Enterprise Modeling Engine</h2>
            <div className="px-2 py-1 bg-primary/10 text-primary text-xs rounded font-medium">
              INSTITUTIONAL
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Method Selection Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4">
            <h3 className="font-medium mb-4">Valuation Methods</h3>
            <div className="space-y-2">
              {Object.entries(valuationMethods).map(([key, method]) => (
                <button
                  key={key}
                  onClick={() => setActiveMethod(key)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    activeMethod === key
                      ? 'bg-blue-600 text-white'
                      : 'bg-white hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={method.icon} className="w-5 h-5" />
                    <span className="font-medium">{method.name}</span>
                  </div>
                  <p className="text-sm opacity-75">{method.description}</p>
                </button>
              ))}
            </div>

            {/* Model Validation */}
            {validationResults[activeMethod] && (
              <div className="mt-6 p-4 bg-white rounded-lg border">
                <h4 className="font-medium mb-2">Model Validation</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Accuracy:</span>
                    <span className="font-medium text-success">
                      {(validationResults[activeMethod].accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Confidence:</span>
                    <span className="font-medium text-primary">
                      {(validationResults[activeMethod].confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  {validationResults[activeMethod].warnings.length > 0 && (
                    <div className="mt-2 p-2 bg-warning/5 rounded text-warning">
                      <Icon name="alert-triangle" className="w-4 h-4 inline mr-1" />
                      {validationResults[activeMethod].warnings[0]}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            {isCalculating ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Running {valuationMethods[activeMethod]?.name} analysis...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Results Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    {valuationMethods[activeMethod]?.name} Results
                  </h3>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Export Results
                    </button>
                    <button 
                      onClick={() => runValuation(activeMethod)}
                      className="px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      Recalculate
                    </button>
                  </div>
                </div>

                {/* Results Grid */}
                {modelResults[activeMethod] && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {activeMethod === 'dcf' && (
                      <>
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg">
                          <h4 className="font-medium text-blue-900 mb-2">Enterprise Value</h4>
                          <p className="text-2xl font-bold text-primary">
                            ${(modelResults[activeMethod].enterprise_value / 1000000).toFixed(0)}M
                          </p>
                          <p className="text-sm text-primary mt-1">
                            Range: ${(modelResults[activeMethod].sensitivity_range[0])}-${(modelResults[activeMethod].sensitivity_range[1])}
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg">
                          <h4 className="font-medium text-green-900 mb-2">Equity Value</h4>
                          <p className="text-2xl font-bold text-success">
                            ${(modelResults[activeMethod].equity_value / 1000000).toFixed(0)}M
                          </p>
                          <p className="text-sm text-success mt-1">
                            IRR: {modelResults[activeMethod].irr}%
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg">
                          <h4 className="font-medium text-purple-900 mb-2">Per Share Value</h4>
                          <p className="text-2xl font-bold text-purple-700">
                            ${modelResults[activeMethod].per_share_value}
                          </p>
                          <p className="text-sm text-primary mt-1">
                            WACC: 9.2%
                          </p>
                        </div>
                      </>
                    )}

                    {activeMethod === 'lbo' && (
                      <>
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg">
                          <h4 className="font-medium text-orange-900 mb-2">Equity IRR</h4>
                          <p className="text-2xl font-bold text-orange-700">
                            {modelResults[activeMethod].equity_irr}%
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg">
                          <h4 className="font-medium text-red-900 mb-2">Equity Multiple</h4>
                          <p className="text-2xl font-bold text-destructive">
                            {modelResults[activeMethod].equity_multiple}x
                          </p>
                        </div>
                        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 rounded-lg">
                          <h4 className="font-medium text-indigo-900 mb-2">Debt Paydown</h4>
                          <p className="text-2xl font-bold text-indigo-700">
                            {(modelResults[activeMethod].debt_paydown * 100).toFixed(0)}%
                          </p>
                        </div>
                      </>
                    )}

                    {(activeMethod === 'comparable' || activeMethod === 'precedent') && (
                      <>
                        <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-6 rounded-lg">
                          <h4 className="font-medium text-teal-900 mb-2">Implied Value</h4>
                          <p className="text-2xl font-bold text-teal-700">
                            ${(modelResults[activeMethod].implied_value / 1000000).toFixed(0)}M
                          </p>
                        </div>
                        {activeMethod === 'comparable' && (
                          <>
                            <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-6 rounded-lg">
                              <h4 className="font-medium text-cyan-900 mb-2">EV/Revenue</h4>
                              <p className="text-2xl font-bold text-cyan-700">
                                {modelResults[activeMethod].ev_revenue}x
                              </p>
                            </div>
                            <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-lg">
                              <h4 className="font-medium text-slate-900 mb-2">EV/EBITDA</h4>
                              <p className="text-2xl font-bold text-slate-700">
                                {modelResults[activeMethod].ev_ebitda}x
                              </p>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Sensitivity Analysis */}
                <div className="bg-muted/50 p-6 rounded-lg">
                  <h4 className="font-medium mb-4">Sensitivity Analysis</h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h5 className="text-sm font-medium text-foreground mb-2">Key Variables Impact</h5>
                      <div className="space-y-2">
                        {[
                          { name: 'Revenue Growth', impact: '+/- 15%', sensitivity: 'High' },
                          { name: 'EBITDA Margin', impact: '+/- 12%', sensitivity: 'High' },
                          { name: 'Discount Rate', impact: '+/- 8%', sensitivity: 'Medium' },
                          { name: 'Terminal Growth', impact: '+/- 5%', sensitivity: 'Low' }
                        ].map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <span>{item.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">{item.impact}</span>
                              <span className={`px-2 py-1 rounded text-xs ${
                                item.sensitivity === 'High' ? 'bg-destructive/10 text-destructive' :
                                item.sensitivity === 'Medium' ? 'bg-warning/10 text-warning' :
                                'bg-success/10 text-success'
                              }`}>
                                {item.sensitivity}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-foreground mb-2">Model Assumptions</h5>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div>• Base case scenario assumptions</div>
                        <div>• Market risk premium: 6.0%</div>
                        <div>• Beta: 1.2 (industry adjusted)</div>
                        <div>• Tax rate: 25% (blended)</div>
                      </div>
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

export default EnterpriseModelingEngine;
