import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const AdvancedScenarioPlanner = ({ isOpen, onClose, gridData, assumptions, onScenarioUpdate }) => {
  const [activeTab, setActiveTab] = useState('monte-carlo');
  const [simulationResults, setSimulationResults] = useState(null);
  const [stressTestResults, setStressTestResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [simulationParams, setSimulationParams] = useState({
    iterations: 10000,
    confidence_levels: [90, 95, 99],
    variables: {
      revenue_growth: { min: -0.1, max: 0.3, distribution: 'normal', mean: 0.08, std: 0.05 },
      ebitda_margin: { min: 0.1, max: 0.4, distribution: 'normal', mean: 0.22, std: 0.03 },
      capex_ratio: { min: 0.02, max: 0.08, distribution: 'uniform', mean: 0.05, std: 0.01 },
      tax_rate: { min: 0.2, max: 0.3, distribution: 'normal', mean: 0.25, std: 0.02 }
    }
  });

  const stressScenarios = {
    recession: {
      name: 'Economic Recession',
      description: 'Severe economic downturn scenario',
      icon: 'trending-down',
      impacts: {
        revenue_growth: -0.15,
        ebitda_margin: -0.05,
        discount_rate: +0.02,
        terminal_growth: -0.01
      }
    },
    pandemic: {
      name: 'Pandemic Crisis',
      description: 'Global health crisis impact',
      icon: 'alert-circle',
      impacts: {
        revenue_growth: -0.25,
        ebitda_margin: -0.08,
        working_capital: +0.03,
        capex_delay: 0.5
      }
    },
    inflation: {
      name: 'High Inflation',
      description: 'Persistent high inflation environment',
      icon: 'arrow-up',
      impacts: {
        discount_rate: +0.03,
        cost_inflation: +0.06,
        wage_inflation: +0.04,
        margin_compression: -0.02
      }
    },
    regulatory: {
      name: 'Regulatory Change',
      description: 'Adverse regulatory environment',
      icon: 'shield',
      impacts: {
        compliance_cost: +0.02,
        tax_rate: +0.05,
        operational_efficiency: -0.1
      }
    }
  };

  const runMonteCarloSimulation = async () => {
    setIsRunning(true);
    try {
      // Simulate Monte Carlo analysis
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock results generation
      const baseValuation = 1250000000;
      const results = [];
      
      for (let i = 0; i < simulationParams.iterations; i++) {
        // Simulate random variables based on distributions
        const revenueGrowth = normalRandom(
          simulationParams.variables.revenue_growth.mean,
          simulationParams.variables.revenue_growth.std
        );
        const ebitdaMargin = normalRandom(
          simulationParams.variables.ebitda_margin.mean,
          simulationParams.variables.ebitda_margin.std
        );
        
        // Calculate impact on valuation
        const growthImpact = (1 + revenueGrowth) ** 5;
        const marginImpact = ebitdaMargin / simulationParams.variables.ebitda_margin.mean;
        const valuation = baseValuation * growthImpact * marginImpact;
        
        results.push(valuation);
      }
      
      results.sort((a, b) => a - b);
      
      const getPercentile = (p) => results[Math.floor(results.length * p / 100)];
      
      setSimulationResults({
        mean: results.reduce((a, b) => a + b, 0) / results.length,
        median: getPercentile(50),
        std: Math.sqrt(results.reduce((sum, x) => sum + Math.pow(x - results.reduce((a, b) => a + b, 0) / results.length, 2), 0) / results.length),
        percentiles: {
          p5: getPercentile(5),
          p10: getPercentile(10),
          p25: getPercentile(25),
          p75: getPercentile(75),
          p90: getPercentile(90),
          p95: getPercentile(95),
          p99: getPercentile(99)
        },
        var_95: getPercentile(5),
        var_99: getPercentile(1),
        probability_loss: (results.filter(x => x < baseValuation).length / results.length) * 100,
        distribution: results.slice(0, 100) // Sample for visualization
      });
      
    } catch (error) {
      console.error('Monte Carlo simulation error:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const runStressTest = async (scenario) => {
    setIsRunning(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const baseValue = 1250000000;
      const stressedValue = baseValue * 0.75; // Simulate 25% decline
      
      setStressTestResults({
        scenario: scenario,
        base_case: baseValue,
        stressed_case: stressedValue,
        impact: ((stressedValue - baseValue) / baseValue) * 100,
        recovery_time: Math.floor(Math.random() * 24) + 12, // 12-36 months
        key_risks: [
          'Revenue decline of 15-25%',
          'Margin compression of 300-500 bps',
          'Increased financing costs',
          'Working capital strain'
        ],
        mitigation_strategies: [
          'Cost reduction initiatives',
          'Revenue diversification',
          'Liquidity preservation',
          'Operational efficiency improvements'
        ]
      });
      
    } catch (error) {
      console.error('Stress test error:', error);
    } finally {
      setIsRunning(false);
    }
  };

  // Helper function for normal distribution
  const normalRandom = (mean, std) => {
    let u = 0, v = 0;
    while(u === 0) u = Math.random();
    while(v === 0) v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * std + mean;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="activity" className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Advanced Scenario Planner</h2>
            <div className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded font-medium">
              MONTE CARLO & STRESS TESTING
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('monte-carlo')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'monte-carlo'
                ? 'border-b-2 border-purple-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Monte Carlo Simulation
          </button>
          <button
            onClick={() => setActiveTab('stress-testing')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'stress-testing'
                ? 'border-b-2 border-purple-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Stress Testing
          </button>
          <button
            onClick={() => setActiveTab('regulatory')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'regulatory'
                ? 'border-b-2 border-purple-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Regulatory Scenarios
          </button>
        </div>

        <div className="flex-1 overflow-hidden">
          {/* Monte Carlo Tab */}
          {activeTab === 'monte-carlo' && (
            <div className="p-6 h-full overflow-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                {/* Parameters Panel */}
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">Simulation Parameters</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Iterations</label>
                      <input
                        type="number"
                        value={simulationParams.iterations}
                        onChange={(e) => setSimulationParams(prev => ({
                          ...prev,
                          iterations: parseInt(e.target.value)
                        }))}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Variable Distributions</h4>
                      <div className="space-y-3">
                        {Object.entries(simulationParams.variables).map(([key, variable]) => (
                          <div key={key} className="p-3 bg-white rounded border">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium capitalize">
                                {key.replace('_', ' ')}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {variable.distribution}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>
                                <span className="text-muted-foreground">Mean:</span>
                                <span className="ml-1 font-medium">
                                  {(variable.mean * 100).toFixed(1)}%
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Std:</span>
                                <span className="ml-1 font-medium">
                                  {(variable.std * 100).toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={runMonteCarloSimulation}
                      disabled={isRunning}
                      className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                    >
                      {isRunning ? 'Running Simulation...' : 'Run Monte Carlo'}
                    </button>
                  </div>
                </div>

                {/* Results Panel */}
                <div className="lg:col-span-2">
                  {isRunning && (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="animate-spin w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Running Monte Carlo simulation...</p>
                        <p className="text-sm text-muted-foreground mt-1">{simulationParams.iterations.toLocaleString()} iterations</p>
                      </div>
                    </div>
                  )}

                  {simulationResults && !isRunning && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Simulation Results</h3>
                      
                      {/* Key Statistics */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-primary/5 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-blue-900">Mean Value</h4>
                          <p className="text-xl font-bold text-primary">
                            ${(simulationResults.mean / 1000000).toFixed(0)}M
                          </p>
                        </div>
                        <div className="bg-success/5 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-green-900">Median Value</h4>
                          <p className="text-xl font-bold text-success">
                            ${(simulationResults.median / 1000000).toFixed(0)}M
                          </p>
                        </div>
                        <div className="bg-destructive/5 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-red-900">VaR (95%)</h4>
                          <p className="text-xl font-bold text-destructive">
                            ${(simulationResults.var_95 / 1000000).toFixed(0)}M
                          </p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-orange-900">Prob. of Loss</h4>
                          <p className="text-xl font-bold text-orange-700">
                            {simulationResults.probability_loss.toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      {/* Percentile Analysis */}
                      <div className="bg-muted/50 p-4 rounded-lg">
                        <h4 className="font-medium mb-3">Percentile Analysis</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          {Object.entries(simulationResults.percentiles).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-muted-foreground">{key.toUpperCase()}:</span>
                              <span className="font-medium">${(value / 1000000).toFixed(0)}M</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Risk Metrics */}
                      <div className="bg-warning/5 p-4 rounded-lg">
                        <h4 className="font-medium mb-3">Risk Metrics</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Standard Deviation:</span>
                            <span className="ml-2 font-medium">
                              ${(simulationResults.std / 1000000).toFixed(0)}M
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Coefficient of Variation:</span>
                            <span className="ml-2 font-medium">
                              {(simulationResults.std / simulationResults.mean * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Stress Testing Tab */}
          {activeTab === 'stress-testing' && (
            <div className="p-6 h-full overflow-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Scenario Selection */}
                <div>
                  <h3 className="font-semibold mb-4">Stress Test Scenarios</h3>
                  <div className="space-y-3">
                    {Object.entries(stressScenarios).map(([key, scenario]) => (
                      <button
                        key={key}
                        onClick={() => runStressTest(key)}
                        disabled={isRunning}
                        className="w-full p-4 text-left border rounded-lg hover:bg-muted/50 transition-colors disabled:opacity-50"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Icon name={scenario.icon} className="w-5 h-5 text-destructive" />
                          <span className="font-medium">{scenario.name}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{scenario.description}</p>
                        <div className="mt-2 text-xs text-muted-foreground">
                          Key impacts: {Object.keys(scenario.impacts).join(', ')}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Results */}
                <div>
                  {isRunning && (
                    <div className="flex items-center justify-center h-64">
                      <div className="text-center">
                        <div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Running stress test...</p>
                      </div>
                    </div>
                  )}

                  {stressTestResults && !isRunning && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">
                        {stressScenarios[stressTestResults.scenario]?.name} Results
                      </h3>
                      
                      <div className="grid grid-cols-1 gap-4">
                        <div className="bg-success/5 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-green-900">Base Case Value</h4>
                          <p className="text-xl font-bold text-success">
                            ${(stressTestResults.base_case / 1000000).toFixed(0)}M
                          </p>
                        </div>
                        <div className="bg-destructive/5 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-red-900">Stressed Value</h4>
                          <p className="text-xl font-bold text-destructive">
                            ${(stressTestResults.stressed_case / 1000000).toFixed(0)}M
                          </p>
                          <p className="text-sm text-destructive mt-1">
                            Impact: {stressTestResults.impact.toFixed(1)}%
                          </p>
                        </div>
                        <div className="bg-primary/5 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-blue-900">Recovery Time</h4>
                          <p className="text-xl font-bold text-primary">
                            {stressTestResults.recovery_time} months
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="bg-muted/50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Key Risks</h4>
                          <ul className="text-sm space-y-1">
                            {stressTestResults.key_risks.map((risk, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <Icon name="alert-triangle" className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                {risk}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-muted/50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Mitigation Strategies</h4>
                          <ul className="text-sm space-y-1">
                            {stressTestResults.mitigation_strategies.map((strategy, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <Icon name="shield" className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                {strategy}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Regulatory Scenarios Tab */}
          {activeTab === 'regulatory' && (
            <div className="p-6 h-full overflow-auto">
              <div className="text-center py-12">
                <Icon name="construction" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Regulatory Scenarios</h3>
                <p className="text-muted-foreground">Advanced regulatory compliance testing coming soon</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedScenarioPlanner;
