/**
 * Market Intelligence Hub
 * Real-time market data integration with AI-powered insights
 * and comprehensive transaction database
 */

import React, { useState, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';

// Market Intelligence Engine with real-time capabilities
const MarketIntelligenceHub = ({ modelData, onInsightUpdate }) => {
  const [marketSettings, setMarketSettings] = useState({
    realTimeEnabled: true,
    aiInsightsEnabled: true,
    transactionAnalysisEnabled: true,
    competitiveIntelligence: true,
    macroeconomicFactors: true,
    industryTrends: true
  });

  const [dataProvider, setDataProvider] = useState('bloomberg'); // bloomberg, factset, refinitiv
  const [updateInterval, setUpdateInterval] = useState(300000); // 5 minutes
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Mock real-time market data (simulating Bloomberg/FactSet integration)
  const [marketData, setMarketData] = useState({
    indices: {
      sp500: { value: 4150.5, change: 0.8, volume: 3.2e9 },
      nasdaq: { value: 12750.2, change: 1.2, volume: 4.1e9 },
      dowjones: { value: 33500.8, change: 0.6, volume: 2.8e9 },
      vix: { value: 18.5, change: -0.3 }
    },
    rates: {
      treasury10y: { value: 4.25, change: 0.05 },
      treasury2y: { value: 4.85, change: 0.08 },
      fedFunds: { value: 5.25, change: 0.00 },
      corporateAAA: { value: 5.15, change: 0.03 }
    },
    commodities: {
      oil: { value: 72.5, change: 1.2 },
      gold: { value: 1985.0, change: -0.5 },
      copper: { value: 8250.0, change: 0.8 }
    },
    forex: {
      eurusd: { value: 1.0820, change: 0.2 },
      gbpusd: { value: 1.2650, change: -0.1 },
      usdjpy: { value: 149.80, change: 0.3 }
    }
  });

  // Comprehensive transaction database (mock data)
  const [transactionDatabase, setTransactionDatabase] = useState([
    {
      id: 'TX001',
      date: '2024-03-15',
      target: 'MedTech Solutions Inc.',
      acquirer: 'Global Health Partners',
      industry: 'Healthcare Technology',
      value: 2.5e9,
      revenue: 450e6,
      ebitda: 85e6,
      evRevenue: 5.6,
      evEbitda: 29.4,
      premiumToClose: 0.35,
      synergies: 25e6,
      dealType: 'Strategic Acquisition',
      geography: 'North America',
      paymentMethod: 'Cash + Stock'
    },
    {
      id: 'TX002',
      date: '2024-02-28',
      target: 'TechFlow Dynamics',
      acquirer: 'Apex Private Equity',
      industry: 'Software',
      value: 1.8e9,
      revenue: 320e6,
      ebitda: 75e6,
      evRevenue: 5.6,
      evEbitda: 24.0,
      premiumToClose: 0.42,
      synergies: 15e6,
      dealType: 'LBO',
      geography: 'North America',
      paymentMethod: 'Cash'
    },
    {
      id: 'TX003',
      date: '2024-01-20',
      target: 'European Logistics Corp',
      acquirer: 'Infrastructure Capital',
      industry: 'Logistics',
      value: 3.2e9,
      revenue: 580e6,
      ebitda: 125e6,
      evRevenue: 5.5,
      evEbitda: 25.6,
      premiumToClose: 0.28,
      synergies: 35e6,
      dealType: 'Strategic Acquisition',
      geography: 'Europe',
      paymentMethod: 'Cash + Debt'
    }
  ]);

  // AI-powered market insights
  const [aiInsights, setAiInsights] = useState({
    marketSentiment: 'Positive',
    confidenceScore: 0.78,
    keyTrends: [
      'Healthcare technology M&A activity increasing 25% YoY',
      'Private equity dry powder at record highs ($3.7T)',
      'Interest rate environment stabilizing, improving deal financing',
      'ESG considerations driving 40% of strategic decisions',
      'AI/ML companies commanding premium valuations (30-50x revenue)'
    ],
    riskFactors: [
      'Geopolitical tensions affecting cross-border deals',
      'Regulatory scrutiny on large technology acquisitions',
      'Credit market tightening for highly leveraged transactions',
      'Supply chain disruptions in manufacturing sectors'
    ],
    opportunities: [
      'Distressed debt opportunities in commercial real estate',
      'Energy transition investments with government incentives',
      'Digital transformation accelerating in traditional industries',
      'Demographic trends driving healthcare innovation demand'
    ],
    predictions: {
      next6Months: 'Continued strong M&A activity with focus on technology and healthcare',
      marketDirection: 'Stable with selective growth opportunities',
      valuationTrend: 'Moderate compression from peak levels but remaining elevated'
    }
  });

  // Industry-specific analysis
  const industryAnalysis = useMemo(() => {
    const targetIndustry = modelData?.industry || 'Healthcare Technology';
    
    return {
      industry: targetIndustry,
      marketSize: 125e9, // $125B
      growthRate: 0.12, // 12% CAGR
      marketShare: {
        leader: { name: 'Market Leader Corp', share: 0.15 },
        challenger: { name: 'Growth Challenger', share: 0.12 },
        target: { name: 'Target Company', share: 0.08 }
      },
      competitiveDynamics: {
        consolidation: 'High',
        barriers: 'Medium-High',
        disruption: 'Medium',
        regulation: 'High'
      },
      keyMetrics: {
        avgEvRevenue: 5.2,
        avgEvEbitda: 18.5,
        avgGrowthRate: 0.15,
        avgMargin: 0.22
      },
      recentTransactions: transactionDatabase.filter(tx => 
        tx.industry === targetIndustry
      ).slice(0, 5),
      outlook: {
        shortTerm: 'Positive growth driven by digital transformation',
        mediumTerm: 'Consolidation expected as market matures',
        longTerm: 'Technology convergence creating new opportunities'
      }
    };
  }, [modelData, transactionDatabase]);

  // Comparable company analysis with real-time data
  const comparableAnalysis = useMemo(() => {
    // Mock comparable companies with real-time market data
    const comparables = [
      {
        name: 'HealthTech Leader Inc.',
        ticker: 'HTL',
        marketCap: 15.2e9,
        revenue: 2.1e9,
        ebitda: 420e6,
        evRevenue: 7.2,
        evEbitda: 36.2,
        growthRate: 0.18,
        margin: 0.20,
        beta: 1.15,
        peRatio: 28.5
      },
      {
        name: 'Digital Health Solutions',
        ticker: 'DHS',
        marketCap: 8.5e9,
        revenue: 1.2e9,
        ebitda: 240e6,
        evRevenue: 7.1,
        evEbitda: 35.4,
        growthRate: 0.22,
        margin: 0.20,
        beta: 1.25,
        peRatio: 32.1
      },
      {
        name: 'MedTech Innovations',
        ticker: 'MTI',
        marketCap: 12.8e9,
        revenue: 1.8e9,
        ebitda: 360e6,
        evRevenue: 7.1,
        evEbitda: 35.6,
        growthRate: 0.16,
        margin: 0.20,
        beta: 1.08,
        peRatio: 29.8
      }
    ];

    // Calculate peer metrics
    const avgEvRevenue = comparables.reduce((sum, comp) => sum + comp.evRevenue, 0) / comparables.length;
    const avgEvEbitda = comparables.reduce((sum, comp) => sum + comp.evEbitda, 0) / comparables.length;
    const avgGrowthRate = comparables.reduce((sum, comp) => sum + comp.growthRate, 0) / comparables.length;
    const avgMargin = comparables.reduce((sum, comp) => sum + comp.margin, 0) / comparables.length;

    return {
      comparables,
      peerMetrics: {
        avgEvRevenue,
        avgEvEbitda,
        avgGrowthRate,
        avgMargin
      },
      positioning: {
        relativeSize: modelData?.revenue / (comparables[0]?.revenue || 1),
        relativeGrowth: (modelData?.revenueGrowth || 15) / 100 / avgGrowthRate,
        relativeMargin: ((modelData?.adjustedEBITDA || 200) / (modelData?.revenue || 1000)) / avgMargin
      }
    };
  }, [modelData]);

  // Market conditions impact assessment
  const marketConditionsImpact = useMemo(() => {
    const conditions = {
      interestRates: {
        current: marketData.rates.treasury10y.value,
        impact: marketData.rates.treasury10y.value > 4.5 ? 'Negative' : 
                marketData.rates.treasury10y.value < 3.5 ? 'Positive' : 'Neutral',
        valuationEffect: (4.5 - marketData.rates.treasury10y.value) * 0.1 // 10% per 100bps
      },
      marketVolatility: {
        current: marketData.indices.vix.value,
        impact: marketData.indices.vix.value > 25 ? 'High Risk' :
                marketData.indices.vix.value > 20 ? 'Moderate Risk' : 'Low Risk',
        dealEffect: marketData.indices.vix.value > 25 ? -0.15 : 
                   marketData.indices.vix.value > 20 ? -0.05 : 0.05
      },
      creditMarkets: {
        spread: marketData.rates.corporateAAA.value - marketData.rates.treasury10y.value,
        impact: function() {
          const spread = this.spread;
          return spread > 1.5 ? 'Tight' : spread > 1.0 ? 'Normal' : 'Wide';
        }(),
        financingEffect: function() {
          const spread = this.spread;
          return spread > 1.5 ? -0.10 : spread < 1.0 ? 0.10 : 0;
        }()
      }
    };

    const overallImpact = (
      conditions.interestRates.valuationEffect +
      conditions.marketVolatility.dealEffect +
      conditions.creditMarkets.financingEffect
    ) / 3;

    return {
      ...conditions,
      overallImpact,
      recommendation: overallImpact > 0.05 ? 'Favorable' :
                     overallImpact < -0.05 ? 'Cautious' : 'Neutral'
    };
  }, [marketData]);

  // Update market data (simulated real-time feed)
  useEffect(() => {
    if (!marketSettings.realTimeEnabled) return;

    const interval = setInterval(() => {
      setMarketData(prev => ({
        ...prev,
        indices: {
          ...prev.indices,
          sp500: {
            ...prev.indices.sp500,
            value: prev.indices.sp500.value * (1 + (Math.random() - 0.5) * 0.002),
            change: (Math.random() - 0.5) * 2
          }
        }
      }));
      setLastUpdate(new Date());
    }, updateInterval);

    return () => clearInterval(interval);
  }, [marketSettings.realTimeEnabled, updateInterval]);

  return (
    <div className="space-y-8">
      {/* Market Intelligence Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-primary/20">
          <div className="text-sm font-medium text-primary mb-1">Market Sentiment</div>
          <div className="text-2xl font-bold text-blue-900">{aiInsights.marketSentiment}</div>
          <div className="text-xs text-blue-500 mt-1">
            Confidence: {(aiInsights.confidenceScore * 100).toFixed(0)}%
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-success/20">
          <div className="text-sm font-medium text-success mb-1">Deal Environment</div>
          <div className="text-2xl font-bold text-green-900">
            {marketConditionsImpact.recommendation}
          </div>
          <div className="text-xs text-green-500 mt-1">
            Impact: {(marketConditionsImpact.overallImpact * 100).toFixed(1)}%
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
          <div className="text-sm font-medium text-primary mb-1">Industry Growth</div>
          <div className="text-2xl font-bold text-purple-900">
            {(industryAnalysis.growthRate * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-purple-500 mt-1">
            Market Size: ${(industryAnalysis.marketSize / 1e9).toFixed(0)}B
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
          <div className="text-sm font-medium text-warning mb-1">Peer EV/EBITDA</div>
          <div className="text-2xl font-bold text-orange-900">
            {comparableAnalysis.peerMetrics.avgEvEbitda.toFixed(1)}x
          </div>
          <div className="text-xs text-orange-500 mt-1">
            Range: 24x - 36x
          </div>
        </div>
      </div>

      {/* Real-Time Market Data */}
      <div className="bg-white rounded-xl border border-border p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-foreground">Real-Time Market Data</h3>
          <div className="flex items-center space-x-4">
            <div className="text-xs text-muted-foreground">
              Last Update: {lastUpdate.toLocaleTimeString()}
            </div>
            <div className={`w-3 h-3 rounded-full ${marketSettings.realTimeEnabled ? 'bg-green-400' : 'bg-red-400'}`}></div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Indices */}
          <div>
            <h4 className="font-medium text-foreground mb-3">Market Indices</h4>
            <div className="space-y-2">
              {Object.entries(marketData.indices).map(([key, data]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground uppercase">{key}</span>
                  <div className="text-right">
                    <div className="font-medium">{data.value.toLocaleString()}</div>
                    <div className={`text-xs ${data.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interest Rates */}
          <div>
            <h4 className="font-medium text-foreground mb-3">Interest Rates</h4>
            <div className="space-y-2">
              {Object.entries(marketData.rates).map(([key, data]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
                  <div className="text-right">
                    <div className="font-medium">{data.value.toFixed(2)}%</div>
                    <div className={`text-xs ${data.change >= 0 ? 'text-destructive' : 'text-success'}`}>
                      {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}bps
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Commodities */}
          <div>
            <h4 className="font-medium text-foreground mb-3">Commodities</h4>
            <div className="space-y-2">
              {Object.entries(marketData.commodities).map(([key, data]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground capitalize">{key}</span>
                  <div className="text-right">
                    <div className="font-medium">${data.value.toLocaleString()}</div>
                    <div className={`text-xs ${data.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Forex */}
          <div>
            <h4 className="font-medium text-foreground mb-3">Foreign Exchange</h4>
            <div className="space-y-2">
              {Object.entries(marketData.forex).map(([key, data]) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground uppercase">{key}</span>
                  <div className="text-right">
                    <div className="font-medium">{data.value.toFixed(4)}</div>
                    <div className={`text-xs ${data.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI-Powered Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">AI Market Insights</h3>
          
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-foreground mb-2">Key Trends</h4>
              <ul className="space-y-2">
                {aiInsights.keyTrends.map((trend, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-muted-foreground">{trend}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">Risk Factors</h4>
              <ul className="space-y-2">
                {aiInsights.riskFactors.map((risk, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-muted-foreground">{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-2">Opportunities</h4>
              <ul className="space-y-2">
                {aiInsights.opportunities.map((opportunity, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-muted-foreground">{opportunity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Transaction Comparable Analysis */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Transaction Comps</h3>
          
          <div className="space-y-4">
            {industryAnalysis.recentTransactions.map((transaction) => (
              <div key={transaction.id} className="bg-muted/50 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-foreground">{transaction.target}</div>
                    <div className="text-sm text-muted-foreground">{transaction.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-foreground">
                      ${(transaction.value / 1e9).toFixed(1)}B
                    </div>
                    <div className="text-sm text-muted-foreground">{transaction.dealType}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">EV/Revenue:</span>
                    <span className="font-medium ml-2">{transaction.evRevenue.toFixed(1)}x</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">EV/EBITDA:</span>
                    <span className="font-medium ml-2">{transaction.evEbitda.toFixed(1)}x</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Premium:</span>
                    <span className="font-medium ml-2">{(transaction.premiumToClose * 100).toFixed(0)}%</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Synergies:</span>
                    <span className="font-medium ml-2">${(transaction.synergies / 1e6).toFixed(0)}M</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Market Conditions Impact */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Market Conditions Impact Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-primary/5 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Interest Rate Environment</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-primary">Current 10Y:</span>
                <span className="font-medium">{marketConditionsImpact.interestRates.current.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-primary">Impact:</span>
                <span className={`font-medium ${
                  marketConditionsImpact.interestRates.impact === 'Positive' ? 'text-success' : 
                  marketConditionsImpact.interestRates.impact === 'Negative' ? 'text-destructive' : 'text-warning'
                }`}>
                  {marketConditionsImpact.interestRates.impact}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-primary">Valuation Effect:</span>
                <span className="font-medium">
                  {(marketConditionsImpact.interestRates.valuationEffect * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 rounded-lg p-4">
            <h4 className="font-medium text-orange-900 mb-2">Market Volatility</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-orange-700">Current VIX:</span>
                <span className="font-medium">{marketConditionsImpact.marketVolatility.current.toFixed(1)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-orange-700">Risk Level:</span>
                <span className={`font-medium ${
                  marketConditionsImpact.marketVolatility.impact === 'Low Risk' ? 'text-success' : 
                  marketConditionsImpact.marketVolatility.impact === 'Moderate Risk' ? 'text-warning' : 'text-destructive'
                }`}>
                  {marketConditionsImpact.marketVolatility.impact}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-orange-700">Deal Effect:</span>
                <span className="font-medium">
                  {(marketConditionsImpact.marketVolatility.dealEffect * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-success/5 rounded-lg p-4">
            <h4 className="font-medium text-green-900 mb-2">Credit Markets</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-success">Credit Spread:</span>
                <span className="font-medium">{(marketConditionsImpact.creditMarkets.spread * 100).toFixed(0)}bps</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-success">Conditions:</span>
                <span className={`font-medium ${
                  marketConditionsImpact.creditMarkets.impact === 'Wide' ? 'text-success' : 
                  marketConditionsImpact.creditMarkets.impact === 'Normal' ? 'text-warning' : 'text-destructive'
                }`}>
                  {marketConditionsImpact.creditMarkets.impact}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-success">Financing Effect:</span>
                <span className="font-medium">
                  {(marketConditionsImpact.creditMarkets.financingEffect * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Market Intelligence Settings</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Data Provider
            </label>
            <select
              value={dataProvider}
              onChange={(e) => setDataProvider(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm"
            >
              <option value="bloomberg">Bloomberg Terminal</option>
              <option value="factset">FactSet</option>
              <option value="refinitiv">Refinitiv Eikon</option>
              <option value="simulated">Simulated Data</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Update Interval
            </label>
            <select
              value={updateInterval}
              onChange={(e) => setUpdateInterval(Number(e.target.value))}
              className="w-full px-3 py-2 border border-border rounded-lg text-sm"
            >
              <option value={60000}>1 minute</option>
              <option value={300000}>5 minutes</option>
              <option value={900000}>15 minutes</option>
              <option value={3600000}>1 hour</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={marketSettings.realTimeEnabled}
                onChange={(e) => setMarketSettings(prev => ({
                  ...prev,
                  realTimeEnabled: e.target.checked
                }))}
                className="mr-2"
              />
              <span className="text-sm font-medium text-foreground">Real-Time Updates</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={marketSettings.aiInsightsEnabled}
                onChange={(e) => setMarketSettings(prev => ({
                  ...prev,
                  aiInsightsEnabled: e.target.checked
                }))}
                className="mr-2"
              />
              <span className="text-sm font-medium text-foreground">AI Insights</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

MarketIntelligenceHub.propTypes = {
  modelData: PropTypes.object.isRequired,
  onInsightUpdate: PropTypes.func
};

export default MarketIntelligenceHub;
