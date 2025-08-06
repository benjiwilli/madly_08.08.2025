import React, { useState, useEffect } from 'react';
import { Calculator, TrendingUp, BarChart3, PieChart, DollarSign, Target, Layers, LineChart, Award, Star, Zap } from 'lucide-react';

/**
 * Multi-Method Valuation Component
 * Comprehensive valuation analysis across methodologies
 */
export default function MultiMethodValuation({ 
  valuationScenarios = [], 
  marketAnalysis, 
  onValuationUpdate, 
  intelligenceEnabled = true 
}) {
  const [activeMethod, setActiveMethod] = useState('dcf');
  const [scenarioWeighting, setScenarioWeighting] = useState('equal');
  const [sensitivityAnalysis, setSensitivityAnalysis] = useState(false);

  // Mock valuation data across different methodologies
  const valuationMethods = {
    dcf: {
      name: 'Discounted Cash Flow',
      icon: <LineChart className="w-5 h-5" />,
      valuation: '$2.4B',
      range: '$2.1B - $2.8B',
      multiple: '10.7x',
      wacc: '9.2%',
      terminal_growth: '3.5%',
      confidence: 85,
      key_assumptions: [
        'Revenue CAGR: 15%',
        'EBITDA Margin: 28%',
        'Capex: 3% of revenue',
        'Tax Rate: 25%'
      ],
      sensitivity_factors: [
        { factor: 'WACC', impact: '+/-15%', range: '8.5% - 9.9%' },
        { factor: 'Terminal Growth', impact: '+/-12%', range: '2.5% - 4.5%' },
        { factor: 'EBITDA Margin', impact: '+/-20%', range: '25% - 31%' }
      ]
    },
    comparable: {
      name: 'Comparable Companies',
      icon: <BarChart3 className="w-5 h-5" />,
      valuation: '$2.6B',
      range: '$2.2B - $3.1B',
      multiple: '11.6x',
      ev_revenue: '4.2x',
      ev_ebitda: '14.8x',
      confidence: 78,
      peer_companies: [
        { name: 'TechCorp A', ev_revenue: '4.5x', ev_ebitda: '15.2x', growth: '18%' },
        { name: 'InnovateB', ev_revenue: '3.8x', ev_ebitda: '13.9x', growth: '22%' },
        { name: 'ScaleC', ev_revenue: '4.3x', ev_ebitda: '15.8x', growth: '16%' },
        { name: 'GrowthD', ev_revenue: '4.1x', ev_ebitda: '14.2x', growth: '20%' }
      ],
      adjustments: [
        'Size premium: +10%',
        'Liquidity discount: -5%',
        'Growth premium: +15%'
      ]
    },
    precedent: {
      name: 'Precedent Transactions',
      icon: <Target className="w-5 h-5" />,
      valuation: '$2.8B',
      range: '$2.4B - $3.3B',
      multiple: '12.5x',
      ev_revenue: '4.7x',
      ev_ebitda: '16.2x',
      confidence: 72,
      transactions: [
        { target: 'Similar Co A', ev_revenue: '5.1x', ev_ebitda: '17.8x', date: '2023-Q4', premium: '35%' },
        { target: 'Peer B', ev_revenue: '4.2x', ev_ebitda: '14.6x', date: '2023-Q3', premium: '28%' },
        { target: 'Comp C', ev_revenue: '4.9x', ev_ebitda: '16.8x', date: '2023-Q2', premium: '42%' },
        { target: 'Industry D', ev_revenue: '4.6x', ev_ebitda: '15.9x', date: '2023-Q1', premium: '31%' }
      ],
      control_premium: '32%'
    },
    lbo: {
      name: 'LBO Analysis',
      icon: <TrendingUp className="w-5 h-5" />,
      valuation: '$2.2B',
      range: '$1.9B - $2.5B',
      multiple: '9.8x',
      irr_target: '20%',
      leverage: '5.5x',
      confidence: 80,
      assumptions: [
        'Entry Multiple: 9.8x EBITDA',
        'Exit Multiple: 11.2x EBITDA',
        'Leverage: 5.5x at entry',
        'Hold Period: 5 years'
      ],
      returns: [
        { scenario: 'Base Case', irr: '22%', moic: '2.8x' },
        { scenario: 'Upside', irr: '28%', moic: '3.4x' },
        { scenario: 'Downside', irr: '16%', moic: '2.2x' }
      ]
    }
  };

  // Weighted average valuation calculation
  const calculateWeightedValuation = () => {
    const weights = scenarioWeighting === 'equal' 
      ? { dcf: 0.3, comparable: 0.25, precedent: 0.25, lbo: 0.2 }
      : { dcf: 0.4, comparable: 0.2, precedent: 0.2, lbo: 0.2 }; // DCF weighted

    let totalValue = 0;
    Object.entries(weights).forEach(([method, weight]) => {
      const value = parseFloat(valuationMethods[method].valuation.replace(/[$B]/g, ''));
      totalValue += value * weight;
    });

    return totalValue.toFixed(1);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-success dark:text-green-400';
    if (confidence >= 70) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  const getConfidenceBackground = (confidence) => {
    if (confidence >= 80) return 'bg-success/10 dark:bg-green-900/20';
    if (confidence >= 70) return 'bg-warning/10 dark:bg-yellow-900/20';
    return 'bg-destructive/10 dark:bg-red-900/20';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <Calculator className="w-6 h-6 text-success" />
            Multi-Method Valuation
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Comprehensive valuation analysis across methodologies
          </p>
        </div>
        {intelligenceEnabled && (
          <div className="bg-success/5 dark:bg-green-900/20 px-2 py-1 rounded text-xs font-medium text-success dark:text-green-300">
            AI Optimized
          </div>
        )}
      </div>

      {/* Valuation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-success" />
            <span className="font-medium text-green-900 dark:text-green-100">Weighted Average</span>
          </div>
          <div className="text-2xl font-bold text-green-900 dark:text-green-100">
            ${calculateWeightedValuation()}B
          </div>
          <div className="text-sm text-success dark:text-green-300">Primary Valuation</div>
        </div>

        {Object.entries(valuationMethods).slice(0, 3).map(([key, method]) => (
          <div key={key} className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2 text-foreground dark:text-gray-300">
              {method.icon}
              <span className="font-medium text-sm">{method.name.split(' ')[0]}</span>
            </div>
            <div className="text-xl font-bold text-foreground dark:text-white">
              {method.valuation}
            </div>
            <div className="text-sm text-muted-foreground dark:text-gray-400">
              Multiple: {method.multiple}
            </div>
          </div>
        ))}
      </div>

      {/* Method Selection */}
      <div className="flex flex-wrap gap-2 mb-6">
        {Object.entries(valuationMethods).map(([key, method]) => (
          <button
            key={key}
            onClick={() => setActiveMethod(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeMethod === key
                ? 'bg-green-600 text-white'
                : 'bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {method.icon}
            {method.name}
            <div className={`px-2 py-1 rounded text-xs ${getConfidenceBackground(method.confidence)} ${getConfidenceColor(method.confidence)}`}>
              {method.confidence}%
            </div>
          </button>
        ))}
      </div>

      {/* Active Method Details */}
      {activeMethod && (
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            {valuationMethods[activeMethod].icon}
            <h3 className="text-xl font-semibold text-foreground dark:text-white">
              {valuationMethods[activeMethod].name}
            </h3>
            <div className={`px-3 py-1 rounded ${getConfidenceBackground(valuationMethods[activeMethod].confidence)}`}>
              <span className={`text-sm font-medium ${getConfidenceColor(valuationMethods[activeMethod].confidence)}`}>
                Confidence: {valuationMethods[activeMethod].confidence}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Valuation Summary */}
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-3">Valuation Summary</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Enterprise Value</span>
                  <span className="font-semibold text-foreground dark:text-white">
                    {valuationMethods[activeMethod].valuation}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Valuation Range</span>
                  <span className="font-medium text-foreground dark:text-white">
                    {valuationMethods[activeMethod].range}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">EBITDA Multiple</span>
                  <span className="font-medium text-foreground dark:text-white">
                    {valuationMethods[activeMethod].multiple}
                  </span>
                </div>
                {valuationMethods[activeMethod].ev_revenue && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground dark:text-gray-400">Revenue Multiple</span>
                    <span className="font-medium text-foreground dark:text-white">
                      {valuationMethods[activeMethod].ev_revenue}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Method-Specific Data */}
            <div className="lg:col-span-2">
              {activeMethod === 'dcf' && (
                <div>
                  <h4 className="font-medium text-foreground dark:text-white mb-3">Key Assumptions</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <ul className="space-y-2">
                        {valuationMethods.dcf.key_assumptions.map((assumption, idx) => (
                          <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                            <div className="w-2 h-2 bg-success/50 rounded-full"></div>
                            {assumption}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium text-foreground dark:text-white mb-2">Sensitivity Analysis</h5>
                      <div className="space-y-2">
                        {valuationMethods.dcf.sensitivity_factors.map((factor, idx) => (
                          <div key={idx} className="text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground dark:text-gray-400">{factor.factor}</span>
                              <span className="font-medium text-foreground dark:text-white">{factor.impact}</span>
                            </div>
                            <div className="text-xs text-muted-foreground dark:text-muted-foreground">Range: {factor.range}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeMethod === 'comparable' && (
                <div>
                  <h4 className="font-medium text-foreground dark:text-white mb-3">Peer Companies</h4>
                  <div className="space-y-3">
                    {valuationMethods.comparable.peer_companies.map((peer, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded border">
                        <span className="font-medium text-foreground dark:text-white">{peer.name}</span>
                        <div className="text-sm text-muted-foreground dark:text-gray-400">
                          EV/Rev: {peer.ev_revenue} • EV/EBITDA: {peer.ev_ebitda} • Growth: {peer.growth}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <h5 className="font-medium text-foreground dark:text-white mb-2">Valuation Adjustments</h5>
                    <ul className="space-y-1">
                      {valuationMethods.comparable.adjustments.map((adj, idx) => (
                        <li key={idx} className="text-sm text-foreground dark:text-gray-300">{adj}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeMethod === 'precedent' && (
                <div>
                  <h4 className="font-medium text-foreground dark:text-white mb-3">Recent Transactions</h4>
                  <div className="space-y-3">
                    {valuationMethods.precedent.transactions.map((txn, idx) => (
                      <div key={idx} className="p-3 bg-white dark:bg-gray-800 rounded border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-foreground dark:text-white">{txn.target}</span>
                          <span className="text-sm text-muted-foreground dark:text-gray-400">{txn.date}</span>
                        </div>
                        <div className="text-sm text-muted-foreground dark:text-gray-400">
                          EV/Rev: {txn.ev_revenue} • EV/EBITDA: {txn.ev_ebitda} • Premium: {txn.premium}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-primary/5 dark:bg-blue-900/20 rounded">
                    <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                      Average Control Premium: {valuationMethods.precedent.control_premium}
                    </span>
                  </div>
                </div>
              )}

              {activeMethod === 'lbo' && (
                <div>
                  <h4 className="font-medium text-foreground dark:text-white mb-3">LBO Analysis</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-foreground dark:text-white mb-2">Key Assumptions</h5>
                      <ul className="space-y-1">
                        {valuationMethods.lbo.assumptions.map((assumption, idx) => (
                          <li key={idx} className="text-sm text-foreground dark:text-gray-300">{assumption}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium text-foreground dark:text-white mb-2">Return Scenarios</h5>
                      <div className="space-y-2">
                        {valuationMethods.lbo.returns.map((scenario, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-muted-foreground dark:text-gray-400">{scenario.scenario}</span>
                            <span className="font-medium text-foreground dark:text-white">
                              IRR: {scenario.irr} • MOIC: {scenario.moic}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Valuation Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
            Weighting Approach
          </label>
          <select 
            value={scenarioWeighting}
            onChange={(e) => setScenarioWeighting(e.target.value)}
            className="w-full px-3 py-2 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-foreground dark:text-white"
          >
            <option value="equal">Equal Weighting</option>
            <option value="dcf_weighted">DCF Weighted</option>
            <option value="market_weighted">Market Weighted</option>
          </select>
        </div>
        <div className="flex items-end">
          <button 
            onClick={() => setSensitivityAnalysis(!sensitivityAnalysis)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              sensitivityAnalysis
                ? 'bg-green-600 text-white'
                : 'bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300'
            }`}
          >
            <Zap className="w-4 h-4" />
            Sensitivity Analysis
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm">
          <Calculator className="w-4 h-4" />
          Recalculate
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <PieChart className="w-4 h-4" />
          Scenario Analysis
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Star className="w-4 h-4" />
          Export Valuation
        </button>
      </div>
    </div>
  );
}
