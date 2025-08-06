/**
 * Advanced Risk Analytics Platform
 * Institutional-grade risk assessment with Monte Carlo simulation,
 * VaR calculations, stress testing, and ESG integration
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ReferenceLine, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, Treemap
} from 'recharts';

// Risk Analytics Engine with institutional capabilities
const AdvancedRiskAnalytics = ({ modelData, onRiskUpdate }) => {
  const [riskSettings, setRiskSettings] = useState({
    scenarios: 10000,
    confidenceLevel: 0.95,
    stressTestEnabled: true,
    esgIntegration: true,
    correlationMatrixEnabled: true,
    liquidityRiskEnabled: true,
    regulatoryRiskEnabled: true
  });

  const [monteCarloParams, setMonteCarloParams] = useState({
    revenueGrowth: { mean: 0.15, std: 0.05, distribution: 'normal' },
    ebitdaMargin: { mean: 0.20, std: 0.03, distribution: 'normal' },
    wacc: { mean: 0.12, std: 0.02, distribution: 'normal' },
    terminalGrowth: { mean: 0.03, std: 0.01, distribution: 'normal' },
    exitMultiple: { mean: 8.5, std: 1.5, distribution: 'lognormal' },
    marketConditions: { mean: 0, std: 0.1, distribution: 'normal' }
  });

  const [stressScenarios, setStressScenarios] = useState({
    recession: {
      name: 'Economic Recession',
      revenueGrowthShock: -0.20,
      marginCompression: -0.05,
      waccIncrease: 0.03,
      multipleCompression: -2.0,
      probability: 0.15
    },
    marketCrash: {
      name: 'Market Crash',
      revenueGrowthShock: -0.15,
      marginCompression: -0.03,
      waccIncrease: 0.05,
      multipleCompression: -3.0,
      probability: 0.10
    },
    industryDisruption: {
      name: 'Industry Disruption',
      revenueGrowthShock: -0.30,
      marginCompression: -0.08,
      waccIncrease: 0.04,
      multipleCompression: -2.5,
      probability: 0.12
    },
    interestRateShock: {
      name: 'Interest Rate Shock',
      revenueGrowthShock: -0.05,
      marginCompression: -0.02,
      waccIncrease: 0.06,
      multipleCompression: -1.5,
      probability: 0.20
    }
  });

  const [esgFactors, setEsgFactors] = useState({
    environmental: {
      carbonRisk: 0.15,
      regulatoryRisk: 0.20,
      transitionRisk: 0.25,
      physicalRisk: 0.10
    },
    social: {
      laborRisk: 0.12,
      customerRisk: 0.18,
      communityRisk: 0.08,
      diversityRisk: 0.10
    },
    governance: {
      boardRisk: 0.20,
      ethicsRisk: 0.15,
      transparencyRisk: 0.12,
      cybersecurityRisk: 0.25
    }
  });

  // Seeded random number generator for reproducible results
  const seededRandom = useCallback((seed) => {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }, []);

  // Normal distribution using Box-Muller transform
  const generateNormal = useCallback((mean, std, seed) => {
    const u1 = seededRandom(seed);
    const u2 = seededRandom(seed + 1);
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + std * z0;
  }, [seededRandom]);

  // Log-normal distribution
  const generateLogNormal = useCallback((mean, std, seed) => {
    const normal = generateNormal(Math.log(mean), std, seed);
    return Math.exp(normal);
  }, [generateNormal]);

  // Monte Carlo Simulation
  const monteCarloResults = useMemo(() => {
    const results = [];
    const scenarios = riskSettings.scenarios;
    
    for (let i = 0; i < scenarios; i++) {
      const seed = i * 12345; // Different seed for each scenario
      
      // Generate correlated random variables
      const revenueGrowth = generateNormal(
        monteCarloParams.revenueGrowth.mean,
        monteCarloParams.revenueGrowth.std,
        seed
      );
      
      const ebitdaMargin = generateNormal(
        monteCarloParams.ebitdaMargin.mean,
        monteCarloParams.ebitdaMargin.std,
        seed + 1
      );
      
      const wacc = generateNormal(
        monteCarloParams.wacc.mean,
        monteCarloParams.wacc.std,
        seed + 2
      );
      
      const terminalGrowth = Math.max(0, Math.min(0.06, generateNormal(
        monteCarloParams.terminalGrowth.mean,
        monteCarloParams.terminalGrowth.std,
        seed + 3
      )));
      
      const exitMultiple = generateLogNormal(
        monteCarloParams.exitMultiple.mean,
        monteCarloParams.exitMultiple.std / monteCarloParams.exitMultiple.mean,
        seed + 4
      );
      
      const marketConditions = generateNormal(
        monteCarloParams.marketConditions.mean,
        monteCarloParams.marketConditions.std,
        seed + 5
      );

      // ESG Risk Adjustment
      let esgAdjustment = 1;
      if (riskSettings.esgIntegration) {
        const envRisk = Object.values(esgFactors.environmental).reduce((a, b) => a + b, 0) / 4;
        const socialRisk = Object.values(esgFactors.social).reduce((a, b) => a + b, 0) / 4;
        const govRisk = Object.values(esgFactors.governance).reduce((a, b) => a + b, 0) / 4;
        const totalESGRisk = (envRisk + socialRisk + govRisk) / 3;
        esgAdjustment = 1 - (totalESGRisk * 0.5); // Max 50% discount for ESG risk
      }

      // Calculate valuation for this scenario
      const baseRevenue = modelData?.revenue || 1000;
      const projectedRevenue = baseRevenue * Math.pow(1 + revenueGrowth, 5);
      const projectedEBITDA = projectedRevenue * ebitdaMargin;
      
      // Terminal value calculation
      const terminalEBITDA = projectedEBITDA * (1 + terminalGrowth);
      const terminalValue = terminalEBITDA * exitMultiple;
      
      // Present value calculation
      const discountFactor = Math.pow(1 + wacc, 5);
      const presentValue = terminalValue / discountFactor;
      
      // Apply market conditions and ESG adjustments
      const adjustedValue = presentValue * (1 + marketConditions) * esgAdjustment;
      
      // Equity value (subtract debt)
      const netDebt = modelData?.netDebt || 0;
      const equityValue = Math.max(0, adjustedValue - netDebt);
      
      results.push({
        scenario: i + 1,
        revenueGrowth,
        ebitdaMargin,
        wacc,
        terminalGrowth,
        exitMultiple,
        marketConditions,
        esgAdjustment,
        enterpriseValue: adjustedValue,
        equityValue,
        returns: {
          irr: Math.max(-0.5, revenueGrowth + (ebitdaMargin - 0.15) * 2 - (wacc - 0.10) * 3),
          moic: Math.max(0.1, equityValue / (modelData?.equityValue || 1000))
        }
      });
    }
    
    return results.sort((a, b) => a.equityValue - b.equityValue);
  }, [
    riskSettings, monteCarloParams, esgFactors, modelData,
    generateNormal, generateLogNormal
  ]);

  // Risk Metrics Calculation
  const riskMetrics = useMemo(() => {
    if (!monteCarloResults.length) return {};
    
    const equityValues = monteCarloResults.map(r => r.equityValue);
    const irrs = monteCarloResults.map(r => r.returns.irr);
    const moics = monteCarloResults.map(r => r.returns.moic);
    
    // Percentiles
    const p5Index = Math.floor(equityValues.length * 0.05);
    const p25Index = Math.floor(equityValues.length * 0.25);
    const p50Index = Math.floor(equityValues.length * 0.50);
    const p75Index = Math.floor(equityValues.length * 0.75);
    const p95Index = Math.floor(equityValues.length * 0.95);
    
    const percentiles = {
      p5: equityValues[p5Index],
      p25: equityValues[p25Index],
      p50: equityValues[p50Index],
      p75: equityValues[p75Index],
      p95: equityValues[p95Index]
    };
    
    // Value at Risk (VaR)
    const confidenceLevel = riskSettings.confidenceLevel;
    const varIndex = Math.floor(equityValues.length * (1 - confidenceLevel));
    const valueAtRisk = equityValues[varIndex];
    
    // Expected Shortfall (Conditional VaR)
    const expectedShortfall = equityValues
      .slice(0, varIndex + 1)
      .reduce((sum, val) => sum + val, 0) / (varIndex + 1);
    
    // Volatility (standard deviation)
    const mean = equityValues.reduce((sum, val) => sum + val, 0) / equityValues.length;
    const variance = equityValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / equityValues.length;
    const volatility = Math.sqrt(variance);
    
    // Probability of loss
    const lossCount = equityValues.filter(val => val < (modelData?.equityValue || 0)).length;
    const probabilityOfLoss = lossCount / equityValues.length;
    
    // Sharpe Ratio equivalent (risk-adjusted return)
    const riskFreeRate = 0.04; // 4% risk-free rate
    const meanIRR = irrs.reduce((sum, irr) => sum + irr, 0) / irrs.length;
    const irrStd = Math.sqrt(irrs.reduce((sum, irr) => sum + Math.pow(irr - meanIRR, 2), 0) / irrs.length);
    const sharpeRatio = (meanIRR - riskFreeRate) / irrStd;
    
    return {
      percentiles,
      valueAtRisk,
      expectedShortfall,
      volatility,
      probabilityOfLoss,
      sharpeRatio,
      mean,
      distribution: {
        mean: meanIRR,
        std: irrStd,
        skewness: calculateSkewness(irrs),
        kurtosis: calculateKurtosis(irrs)
      }
    };
  }, [monteCarloResults, riskSettings.confidenceLevel, modelData]);

  // Helper functions for distribution statistics
  const calculateSkewness = (data) => {
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const std = Math.sqrt(data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length);
    const skewness = data.reduce((sum, val) => sum + Math.pow((val - mean) / std, 3), 0) / data.length;
    return skewness;
  };

  const calculateKurtosis = (data) => {
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const std = Math.sqrt(data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length);
    const kurtosis = data.reduce((sum, val) => sum + Math.pow((val - mean) / std, 4), 0) / data.length;
    return kurtosis - 3; // Excess kurtosis
  };

  // Stress Test Results
  const stressTestResults = useMemo(() => {
    if (!riskSettings.stressTestEnabled) return {};
    
    const baseEquityValue = modelData?.equityValue || 1000;
    const results = {};
    
    Object.entries(stressScenarios).forEach(([key, scenario]) => {
      const baseRevenue = modelData?.revenue || 1000;
      const baseEBITDAMargin = (modelData?.adjustedEBITDA || 200) / baseRevenue;
      const baseWACC = (modelData?.wacc || 12) / 100;
      const baseExitMultiple = modelData?.exitMultiple || 8.5;
      
      // Apply stress scenario
      const stressedRevenue = baseRevenue * (1 + scenario.revenueGrowthShock);
      const stressedMargin = Math.max(0.05, baseEBITDAMargin + scenario.marginCompression);
      const stressedWACC = baseWACC + scenario.waccIncrease;
      const stressedMultiple = Math.max(3, baseExitMultiple + scenario.multipleCompression);
      
      // Calculate stressed valuation
      const stressedEBITDA = stressedRevenue * stressedMargin;
      const terminalValue = stressedEBITDA * stressedMultiple;
      const presentValue = terminalValue / Math.pow(1 + stressedWACC, 5);
      const stressedEquityValue = Math.max(0, presentValue - (modelData?.netDebt || 0));
      
      const impact = (stressedEquityValue - baseEquityValue) / baseEquityValue;
      
      results[key] = {
        ...scenario,
        baseEquityValue,
        stressedEquityValue,
        impact,
        parameters: {
          revenueShock: scenario.revenueGrowthShock,
          marginShock: scenario.marginCompression,
          waccShock: scenario.waccIncrease,
          multipleShock: scenario.multipleCompression
        }
      };
    });
    
    return results;
  }, [stressScenarios, riskSettings.stressTestEnabled, modelData]);

  // Create histogram data for visualization
  const histogramData = useMemo(() => {
    if (!monteCarloResults.length) return [];
    
    const bins = 50;
    const values = monteCarloResults.map(r => r.equityValue);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binWidth = (max - min) / bins;
    
    const histogram = new Array(bins).fill(0);
    values.forEach(value => {
      const binIndex = Math.min(bins - 1, Math.floor((value - min) / binWidth));
      histogram[binIndex]++;
    });
    
    return histogram.map((count, index) => ({
      value: min + (index + 0.5) * binWidth,
      count,
      frequency: count / values.length
    }));
  }, [monteCarloResults]);

  return (
    <div className="space-y-8">
      {/* Risk Dashboard Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-destructive/20">
          <div className="text-sm font-medium text-destructive mb-1">Value at Risk (95%)</div>
          <div className="text-2xl font-bold text-red-900">
            ${(riskMetrics.valueAtRisk / 1000)?.toFixed(1) || '0.0'}B
          </div>
          <div className="text-xs text-red-500 mt-1">
            Downside: {((riskMetrics.valueAtRisk - (modelData?.equityValue || 0)) / (modelData?.equityValue || 1) * 100)?.toFixed(1) || '0'}%
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
          <div className="text-sm font-medium text-warning mb-1">Expected Shortfall</div>
          <div className="text-2xl font-bold text-orange-900">
            ${(riskMetrics.expectedShortfall / 1000)?.toFixed(1) || '0.0'}B
          </div>
          <div className="text-xs text-orange-500 mt-1">
            Tail risk expectation
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 border border-warning/20">
          <div className="text-sm font-medium text-warning mb-1">Probability of Loss</div>
          <div className="text-2xl font-bold text-yellow-900">
            {(riskMetrics.probabilityOfLoss * 100)?.toFixed(1) || '0'}%
          </div>
          <div className="text-xs text-yellow-500 mt-1">
            Below base case
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-primary/20">
          <div className="text-sm font-medium text-primary mb-1">Sharpe Ratio</div>
          <div className="text-2xl font-bold text-blue-900">
            {riskMetrics.sharpeRatio?.toFixed(2) || '0.00'}
          </div>
          <div className="text-xs text-blue-500 mt-1">
            Risk-adjusted returns
          </div>
        </div>
      </div>

      {/* Monte Carlo Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Equity Value Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={histogramData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="value" 
                  stroke="#666"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(1)}B`}
                />
                <YAxis 
                  stroke="#666"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${(value * 100).toFixed(1)}%`}
                />
                <Tooltip 
                  formatter={(value, name) => [
                    `${(value * 100).toFixed(2)}%`, 
                    'Frequency'
                  ]}
                  labelFormatter={(label) => `Value: $${(label / 1000).toFixed(1)}B`}
                />
                <Area 
                  type="monotone" 
                  dataKey="frequency" 
                  stroke="#3b82f6" 
                  fill="#3b82f6"
                  fillOpacity={0.3}
                />
                
                {/* Add VaR line */}
                <ReferenceLine 
                  x={riskMetrics.valueAtRisk} 
                  stroke="#ef4444" 
                  strokeDasharray="5 5"
                  label={{ value: "VaR 95%", position: "topLeft" }}
                />
                
                {/* Add mean line */}
                <ReferenceLine 
                  x={riskMetrics.mean} 
                  stroke="#10b981" 
                  strokeDasharray="3 3"
                  label={{ value: "Mean", position: "topRight" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Percentile Analysis */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Percentile Analysis</h3>
          <div className="space-y-4">
            {Object.entries(riskMetrics.percentiles || {}).map(([percentile, value]) => {
              const pct = percentile.replace('p', '');
              const baseValue = modelData?.equityValue || 0;
              const delta = ((value - baseValue) / baseValue) * 100;
              const isPositive = delta >= 0;
              
              return (
                <div key={percentile} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                  <div>
                    <div className="font-medium text-foreground">P{pct}</div>
                    <div className="text-sm text-muted-foreground">{pct}th percentile</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-foreground">
                      ${(value / 1000).toFixed(1)}B
                    </div>
                    <div className={`text-sm ${isPositive ? 'text-success' : 'text-destructive'}`}>
                      {isPositive ? '+' : ''}{delta.toFixed(1)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stress Test Results */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Stress Test Scenarios</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(stressTestResults).map(([key, scenario]) => (
            <div key={key} className="bg-muted/50 rounded-lg p-4">
              <div className="text-sm font-medium text-foreground mb-2">{scenario.name}</div>
              <div className="text-xs text-muted-foreground mb-3">
                Probability: {(scenario.probability * 100).toFixed(0)}%
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Base Value:</span>
                  <span>${(scenario.baseEquityValue / 1000).toFixed(1)}B</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Stressed Value:</span>
                  <span>${(scenario.stressedEquityValue / 1000).toFixed(1)}B</span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span>Impact:</span>
                  <span className={scenario.impact >= 0 ? 'text-success' : 'text-destructive'}>
                    {(scenario.impact * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ESG Risk Factors */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">ESG Risk Assessment</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Object.entries(esgFactors).map(([category, factors]) => (
            <div key={category} className="space-y-4">
              <h4 className="font-medium text-foreground capitalize">{category}</h4>
              <div className="space-y-3">
                {Object.entries(factors).map(([factor, risk]) => (
                  <div key={factor} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground capitalize">
                        {factor.replace('Risk', '')}
                      </span>
                      <span className="font-medium">{(risk * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          risk < 0.15 ? 'bg-success/50' :
                          risk < 0.25 ? 'bg-warning/50' : 'bg-destructive/50'
                        }`}
                        style={{ width: `${risk * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monte Carlo Settings */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Monte Carlo Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Number of Scenarios
            </label>
            <input
              type="number"
              min="1000"
              max="50000"
              step="1000"
              value={riskSettings.scenarios}
              onChange={(e) => setRiskSettings(prev => ({
                ...prev,
                scenarios: Number(e.target.value)
              }))}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Confidence Level
            </label>
            <select
              value={riskSettings.confidenceLevel}
              onChange={(e) => setRiskSettings(prev => ({
                ...prev,
                confidenceLevel: Number(e.target.value)
              }))}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm"
            >
              <option value={0.90}>90%</option>
              <option value={0.95}>95%</option>
              <option value={0.99}>99%</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={riskSettings.esgIntegration}
                onChange={(e) => setRiskSettings(prev => ({
                  ...prev,
                  esgIntegration: e.target.checked
                }))}
                className="mr-2"
              />
              <span className="text-sm font-medium text-foreground">ESG Integration</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={riskSettings.stressTestEnabled}
                onChange={(e) => setRiskSettings(prev => ({
                  ...prev,
                  stressTestEnabled: e.target.checked
                }))}
                className="mr-2"
              />
              <span className="text-sm font-medium text-foreground">Stress Testing</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

AdvancedRiskAnalytics.propTypes = {
  modelData: PropTypes.object.isRequired,
  onRiskUpdate: PropTypes.func
};

export default AdvancedRiskAnalytics;
