/**
 * Risk Management Suite - Advanced Portfolio Risk Analytics
 * Part of Portfolio Operations Hub Institutional Upgrade
 */

import React, { useState, useMemo } from 'react';
import { 
  Shield, AlertTriangle, TrendingDown, ArrowUpRight, 
  DollarSign, Activity, BarChart3, Eye, RefreshCw 
} from 'lucide-react';

const RiskManagementSuite = ({ portfolioData, companies, formatCurrency, formatPercentage }) => {
  const [selectedRiskView, setSelectedRiskView] = useState('overview');
  const [selectedTimeframe, setSelectedTimeframe] = useState('12M');

  // Advanced risk calculations
  const riskMetrics = useMemo(() => {
    return {
      portfolioVaR: {
        oneDay: 0.025,     // 2.5% 1-day VaR
        tenDay: 0.089,     // 8.9% 10-day VaR
        confidence: 95     // 95% confidence level
      },
      concentrationRisk: {
        topFiveExposure: 0.42,        // 42% of portfolio in top 5 investments
        sectorConcentration: 0.31,    // 31% max sector exposure
        geographicRisk: 0.78          // 78% in primary geography
      },
      liquidityRisk: {
        immediatelyLiquid: 0.15,      // 15% liquid within 30 days
        nearTermLiquid: 0.34,         // 34% liquid within 12 months
        longTermHold: 0.51            // 51% requiring 2+ years
      },
      correlationRisk: {
        averageCorrelation: 0.34,     // Average portfolio correlation
        maxCorrelation: 0.67,         // Highest pairwise correlation
        diversificationRatio: 0.73     // Portfolio diversification benefit
      }
    };
  }, []);

  const riskScenarios = [
    {
      scenario: 'Market Correction (-20%)',
      probability: 0.15,
      portfolioImpact: -0.18,
      worstCaseCompanies: ['TechFlow Solutions', 'FinServ Innovations'],
      mitigationActions: ['Hedge equity exposure', 'Accelerate exits']
    },
    {
      scenario: 'Interest Rate Spike (+300bps)',
      probability: 0.25,
      portfolioImpact: -0.12,
      worstCaseCompanies: ['Real Estate Holdings', 'Utility Corp'],
      mitigationActions: ['Fixed rate debt conversion', 'Duration hedging']
    },
    {
      scenario: 'Credit Crisis',
      probability: 0.08,
      portfolioImpact: -0.35,
      worstCaseCompanies: ['Leveraged companies', 'Financial services'],
      mitigationActions: ['Liquidity preservation', 'Debt restructuring']
    },
    {
      scenario: 'Sector Disruption (Tech)',
      probability: 0.20,
      portfolioImpact: -0.08,
      worstCaseCompanies: ['Technology companies'],
      mitigationActions: ['Technology refresh', 'Business model evolution']
    }
  ];

  const getStatusColor = (risk) => {
    if (risk < 0.05) return 'text-green-600';
    if (risk < 0.15) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusBgColor = (risk) => {
    if (risk < 0.05) return 'bg-green-100';
    if (risk < 0.15) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="space-y-8">
      {/* Risk Overview Dashboard */}
      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-8 border border-red-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-red-900">Risk Management Suite</h2>
            <p className="text-red-700">Portfolio-wide risk monitoring and mitigation</p>
          </div>
          <div className="flex items-center space-x-4">
            <select 
              value={selectedRiskView} 
              onChange={(e) => setSelectedRiskView(e.target.value)}
              className="px-4 py-2 border border-red-300 rounded-lg bg-white text-red-900"
            >
              <option value="overview">Risk Overview</option>
              <option value="var">Value at Risk</option>
              <option value="scenarios">Scenario Analysis</option>
              <option value="concentration">Concentration Risk</option>
            </select>
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2">
              <RefreshCw className="h-4 w-4" />
              <span>Update Risk Model</span>
            </button>
          </div>
        </div>

        {/* Risk Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Portfolio VaR (1-day)</div>
              <Shield className="h-5 w-5 text-red-600" />
            </div>
            <div className={`text-3xl font-bold ${getStatusColor(riskMetrics.portfolioVaR.oneDay)}`}>
              {formatPercentage(riskMetrics.portfolioVaR.oneDay)}
            </div>
            <div className="text-sm text-gray-600 mt-2">95% confidence</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Concentration Risk</div>
              <BarChart3 className="h-5 w-5 text-yellow-600" />
            </div>
            <div className={`text-3xl font-bold ${getStatusColor(riskMetrics.concentrationRisk.topFiveExposure)}`}>
              {formatPercentage(riskMetrics.concentrationRisk.topFiveExposure)}
            </div>
            <div className="text-sm text-gray-600 mt-2">Top 5 exposure</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Liquidity Risk</div>
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
            <div className={`text-3xl font-bold ${getStatusColor(riskMetrics.liquidityRisk.longTermHold)}`}>
              {formatPercentage(riskMetrics.liquidityRisk.longTermHold)}
            </div>
            <div className="text-sm text-gray-600 mt-2">Long-term hold</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Diversification</div>
              <ArrowUpRight className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">
              {formatPercentage(riskMetrics.correlationRisk.diversificationRatio)}
            </div>
            <div className="text-sm text-gray-600 mt-2">Diversification benefit</div>
          </div>
        </div>
      </div>

      {/* Scenario Analysis */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Stress Testing & Scenario Analysis</h3>
          <div className="flex items-center space-x-4">
            <select 
              value={selectedTimeframe} 
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="3M">3 Months</option>
              <option value="6M">6 Months</option>
              <option value="12M">12 Months</option>
              <option value="24M">24 Months</option>
            </select>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Run New Scenario
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {riskScenarios.map((scenario, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{scenario.scenario}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      scenario.probability > 0.2 ? 'bg-red-100 text-red-800' :
                      scenario.probability > 0.1 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {formatPercentage(scenario.probability)} probability
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">
                    Worst affected: {scenario.worstCaseCompanies.join(', ')}
                  </p>
                  <p className="text-gray-600 text-sm">
                    Mitigation: {scenario.mitigationActions.join(', ')}
                  </p>
                </div>
                
                <div className="text-right">
                  <div className={`text-2xl font-bold ${scenario.portfolioImpact < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {scenario.portfolioImpact > 0 ? '+' : ''}{formatPercentage(scenario.portfolioImpact)}
                  </div>
                  <div className="text-sm text-gray-600">Portfolio Impact</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Expected Loss</div>
                  <div className="font-semibold text-red-600">
                    {formatCurrency(8500000000 * Math.abs(scenario.portfolioImpact))}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600">Recovery Time</div>
                  <div className="font-semibold text-gray-900">
                    {Math.ceil(Math.abs(scenario.portfolioImpact) * 24)} months
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600">Action Required</div>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    View Playbook
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Monitoring Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Factor Monitoring</h3>
          
          <div className="space-y-4">
            {[
              { factor: 'Market Beta Exposure', current: 1.12, target: 1.0, status: 'caution' },
              { factor: 'Credit Risk Profile', current: 0.68, target: 0.75, status: 'good' },
              { factor: 'Currency Exposure', current: 0.23, target: 0.20, status: 'caution' },
              { factor: 'Liquidity Coverage', current: 0.87, target: 0.85, status: 'good' }
            ].map((factor) => (
              <div key={factor.factor} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    factor.status === 'good' ? 'bg-green-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="font-medium text-gray-900">{factor.factor}</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">{factor.current.toFixed(2)}</div>
                  <div className="text-sm text-gray-600">Target: {factor.target.toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Early Warning Indicators</h3>
          
          <div className="space-y-4">
            {[
              { 
                indicator: 'Credit Spread Widening', 
                level: 'Medium',
                description: 'High-yield spreads increased 50bps this week',
                action: 'Monitor refinancing needs'
              },
              { 
                indicator: 'Sector Rotation Signal', 
                level: 'Low',
                description: 'Tech sector showing relative weakness',
                action: 'Review tech portfolio exposure'
              },
              { 
                indicator: 'Liquidity Stress Test', 
                level: 'High',
                description: 'Two companies failed stress scenario',
                action: 'Prepare contingency funding'
              }
            ].map((alert, index) => (
              <div key={index} className={`p-3 rounded-lg border ${
                alert.level === 'High' ? 'bg-red-50 border-red-200' :
                alert.level === 'Medium' ? 'bg-yellow-50 border-yellow-200' :
                'bg-green-50 border-green-200'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{alert.indicator}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    alert.level === 'High' ? 'bg-red-100 text-red-800' :
                    alert.level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {alert.level}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                <p className="text-sm font-medium text-gray-900">{alert.action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskManagementSuite;
