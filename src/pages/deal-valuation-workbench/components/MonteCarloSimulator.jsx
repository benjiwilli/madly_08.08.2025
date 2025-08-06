import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Activity, 
  Settings, 
  Play, 
  Pause, 
  RefreshCw,
  Download,
  Info
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, HistogramChart, BarChart, Bar } from 'recharts';

/**
 * Monte Carlo Simulation Component for Deal Valuation
 * Provides probabilistic analysis with multiple distribution types
 */
const MonteCarloSimulator = ({ baseAssumptions, onResultsUpdate }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [simulationResults, setSimulationResults] = useState(null);
  const [config, setConfig] = useState({
    iterations: 10000,
    variables: {
      revenueGrowth: {
        enabled: true,
        distribution: 'normal',
        mean: baseAssumptions?.revenueGrowth || 15,
        stdDev: 5,
        min: 5,
        max: 30
      },
      ebitdaMargin: {
        enabled: true,
        distribution: 'triangular',
        min: 15,
        mode: baseAssumptions?.ebitdaMargin || 22,
        max: 28
      },
      exitMultiple: {
        enabled: true,
        distribution: 'lognormal',
        mu: Math.log(baseAssumptions?.exitMultiple || 8.5),
        sigma: 0.3,
        min: 6,
        max: 12
      },
      wacc: {
        enabled: true,
        distribution: 'uniform',
        min: 8,
        max: 15
      }
    }
  });

  // Random number generators for different distributions
  const generators = {
    normal: (mean, stdDev) => {
      const u1 = Math.random();
      const u2 = Math.random();
      const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      return mean + stdDev * z0;
    },
    
    uniform: (min, max) => {
      return min + Math.random() * (max - min);
    },
    
    triangular: (min, mode, max) => {
      const u = Math.random();
      if (u < (mode - min) / (max - min)) {
        return min + Math.sqrt(u * (max - min) * (mode - min));
      } else {
        return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
      }
    },
    
    lognormal: (mu, sigma) => {
      const normal = generators.normal(0, 1);
      return Math.exp(mu + sigma * normal);
    }
  };

  // Valuation calculation function
  const calculateValuation = (assumptions) => {
    const {
      baseRevenue = 12500, // $000s
      revenueGrowth,
      ebitdaMargin,
      exitMultiple,
      wacc,
      terminalGrowth = 3,
      projectionYears = 5
    } = assumptions;

    // Project revenues
    const revenues = [];
    let currentRevenue = baseRevenue;
    for (let year = 1; year <= projectionYears; year++) {
      currentRevenue *= (1 + revenueGrowth / 100);
      revenues.push(currentRevenue);
    }

    // Calculate EBITDA for each year
    const ebitdas = revenues.map(rev => rev * (ebitdaMargin / 100));
    
    // Terminal value calculation
    const terminalEbitda = ebitdas[ebitdas.length - 1] * (1 + terminalGrowth / 100);
    const terminalValue = terminalEbitda * exitMultiple;
    
    // Discount cash flows
    const discountRate = wacc / 100;
    let dcfValue = 0;
    
    // Present value of explicit forecast period
    for (let year = 1; year <= projectionYears; year++) {
      const pv = ebitdas[year - 1] / Math.pow(1 + discountRate, year);
      dcfValue += pv;
    }
    
    // Present value of terminal value
    const pvTerminal = terminalValue / Math.pow(1 + discountRate, projectionYears);
    dcfValue += pvTerminal;
    
    return {
      enterpriseValue: dcfValue,
      terminalValue,
      pvTerminal,
      revenues,
      ebitdas,
      assumptions
    };
  };

  // Run Monte Carlo simulation
  const runSimulation = async () => {
    setIsRunning(true);
    const results = [];
    const startTime = Date.now();

    try {
      for (let i = 0; i < config.iterations; i++) {
        const sampledAssumptions = {};
        
        // Sample from each enabled variable
        Object.entries(config.variables).forEach(([key, variable]) => {
          if (!variable.enabled) return;
          
          let sample;
          switch (variable.distribution) {
            case 'normal':
              sample = generators.normal(variable.mean, variable.stdDev);
              break;
            case 'uniform':
              sample = generators.uniform(variable.min, variable.max);
              break;
            case 'triangular':
              sample = generators.triangular(variable.min, variable.mode, variable.max);
              break;
            case 'lognormal':
              sample = generators.lognormal(variable.mu, variable.sigma);
              break;
            default:
              sample = variable.mean || variable.mode || (variable.min + variable.max) / 2;
          }
          
          // Apply bounds if specified
          if (variable.min !== undefined) sample = Math.max(sample, variable.min);
          if (variable.max !== undefined) sample = Math.min(sample, variable.max);
          
          sampledAssumptions[key] = sample;
        });

        // Calculate valuation for this sample
        const valuation = calculateValuation(sampledAssumptions);
        results.push({
          iteration: i + 1,
          enterpriseValue: valuation.enterpriseValue,
          ...sampledAssumptions
        });
        
        // Yield control periodically to prevent UI blocking
        if (i % 1000 === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }

      // Calculate statistics
      const enterpriseValues = results.map(r => r.enterpriseValue);
      enterpriseValues.sort((a, b) => a - b);
      
      const statistics = {
        mean: enterpriseValues.reduce((sum, val) => sum + val, 0) / enterpriseValues.length,
        median: enterpriseValues[Math.floor(enterpriseValues.length / 2)],
        stdDev: Math.sqrt(enterpriseValues.reduce((sum, val) => sum + Math.pow(val - (enterpriseValues.reduce((s, v) => s + v, 0) / enterpriseValues.length), 2), 0) / enterpriseValues.length),
        min: Math.min(...enterpriseValues),
        max: Math.max(...enterpriseValues),
        percentiles: {
          p5: enterpriseValues[Math.floor(enterpriseValues.length * 0.05)],
          p25: enterpriseValues[Math.floor(enterpriseValues.length * 0.25)],
          p75: enterpriseValues[Math.floor(enterpriseValues.length * 0.75)],
          p95: enterpriseValues[Math.floor(enterpriseValues.length * 0.95)]
        }
      };

      // Create histogram data
      const binCount = 50;
      const binSize = (statistics.max - statistics.min) / binCount;
      const histogram = Array(binCount).fill(0).map((_, i) => ({
        bin: statistics.min + i * binSize,
        count: 0,
        range: `${(statistics.min + i * binSize).toFixed(0)} - ${(statistics.min + (i + 1) * binSize).toFixed(0)}`
      }));
      
      enterpriseValues.forEach(value => {
        const binIndex = Math.min(Math.floor((value - statistics.min) / binSize), binCount - 1);
        histogram[binIndex].count++;
      });

      const simulationData = {
        results,
        statistics,
        histogram,
        executionTime: Date.now() - startTime,
        config: { ...config }
      };

      setSimulationResults(simulationData);
      onResultsUpdate?.(simulationData);

    } catch (error) {
      console.error('Monte Carlo simulation error:', error);
    } finally {
      setIsRunning(false);
    }
  };

  // Export simulation results
  const exportResults = () => {
    if (!simulationResults) return;
    
    const csvData = [
      ['Iteration', 'Enterprise Value', 'Revenue Growth', 'EBITDA Margin', 'Exit Multiple', 'WACC'],
      ...simulationResults.results.map(r => [
        r.iteration,
        r.enterpriseValue.toFixed(2),
        r.revenueGrowth?.toFixed(2) || '',
        r.ebitdaMargin?.toFixed(2) || '',
        r.exitMultiple?.toFixed(2) || '',
        r.wacc?.toFixed(2) || ''
      ])
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monte-carlo-results-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value * 1000); // Convert from $000s to actual dollars
  };

  return (
    <div className="space-y-6">
      {/* Configuration Panel */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground dark:text-white flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Monte Carlo Configuration
          </h3>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={config.iterations}
              onChange={(e) => setConfig(prev => ({ ...prev, iterations: Math.max(1000, parseInt(e.target.value) || 1000) }))}
              className="w-20 px-2 py-1 text-sm border border-border dark:border-gray-600 rounded dark:bg-gray-700"
              min="1000"
              max="100000"
              step="1000"
            />
            <span className="text-sm text-muted-foreground dark:text-gray-400">iterations</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(config.variables).map(([key, variable]) => (
            <div key={key} className="p-4 border border-border dark:border-gray-600 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={variable.enabled}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      variables: {
                        ...prev.variables,
                        [key]: { ...prev.variables[key], enabled: e.target.checked }
                      }
                    }))}
                    className="mr-2"
                  />
                  <span className="font-medium text-sm text-foreground dark:text-white capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </label>
                <select
                  value={variable.distribution}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    variables: {
                      ...prev.variables,
                      [key]: { ...prev.variables[key], distribution: e.target.value }
                    }
                  }))}
                  className="text-xs px-2 py-1 border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                  disabled={!variable.enabled}
                >
                  <option value="normal">Normal</option>
                  <option value="uniform">Uniform</option>
                  <option value="triangular">Triangular</option>
                  <option value="lognormal">Log-Normal</option>
                </select>
              </div>
              
              {variable.enabled && (
                <div className="space-y-1">
                  {variable.distribution === 'normal' && (
                    <>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Mean:</span>
                        <input
                          type="number"
                          value={variable.mean}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], mean: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Std Dev:</span>
                        <input
                          type="number"
                          value={variable.stdDev}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], stdDev: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                          min="0"
                        />
                      </div>
                    </>
                  )}
                  
                  {variable.distribution === 'triangular' && (
                    <>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Min:</span>
                        <input
                          type="number"
                          value={variable.min}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], min: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Mode:</span>
                        <input
                          type="number"
                          value={variable.mode}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], mode: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Max:</span>
                        <input
                          type="number"
                          value={variable.max}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], max: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                        />
                      </div>
                    </>
                  )}
                  
                  {variable.distribution === 'uniform' && (
                    <>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Min:</span>
                        <input
                          type="number"
                          value={variable.min}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], min: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground dark:text-gray-400 w-12">Max:</span>
                        <input
                          type="number"
                          value={variable.max}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            variables: {
                              ...prev.variables,
                              [key]: { ...prev.variables[key], max: parseFloat(e.target.value) || 0 }
                            }
                          }))}
                          className="flex-1 px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
                          step="0.1"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mt-4">
          <button
            onClick={runSimulation}
            disabled={isRunning}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run Simulation
              </>
            )}
          </button>
          
          {simulationResults && (
            <button
              onClick={exportResults}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Results
            </button>
          )}
        </div>
      </div>

      {/* Results Panel */}
      {simulationResults && (
        <div className="space-y-6">
          {/* Statistics Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Simulation Results
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary dark:text-blue-400">
                  {formatCurrency(simulationResults.statistics.mean)}
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">Mean</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-success dark:text-green-400">
                  {formatCurrency(simulationResults.statistics.median)}
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">Median</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-warning dark:text-orange-400">
                  {formatCurrency(simulationResults.statistics.stdDev)}
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">Std Dev</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground dark:text-gray-400">
                  {config.iterations.toLocaleString()} iterations
                </div>
                <div className="text-xs text-muted-foreground dark:text-muted-foreground">
                  {(simulationResults.executionTime / 1000).toFixed(1)}s
                </div>
              </div>
            </div>

            {/* Percentiles */}
            <div className="grid grid-cols-5 gap-4 text-center">
              <div>
                <div className="text-lg font-semibold text-foreground dark:text-white">
                  {formatCurrency(simulationResults.statistics.percentiles.p5)}
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400">5th %ile</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground dark:text-white">
                  {formatCurrency(simulationResults.statistics.percentiles.p25)}
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400">25th %ile</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-primary dark:text-blue-400">
                  {formatCurrency(simulationResults.statistics.median)}
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400">50th %ile</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground dark:text-white">
                  {formatCurrency(simulationResults.statistics.percentiles.p75)}
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400">75th %ile</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground dark:text-white">
                  {formatCurrency(simulationResults.statistics.percentiles.p95)}
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400">95th %ile</div>
              </div>
            </div>
          </div>

          {/* Histogram */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
            <h4 className="text-lg font-semibold text-foreground dark:text-white mb-4">
              Enterprise Value Distribution
            </h4>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={simulationResults.histogram}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="bin" 
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}M`}
                  />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [value, 'Count']}
                    labelFormatter={(value) => `${formatCurrency(value)}`}
                  />
                  <Bar dataKey="count" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonteCarloSimulator;
