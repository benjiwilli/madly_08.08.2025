/**
 * Enterprise LBO Suite
 * Institutional-grade leveraged buyout modeling with advanced debt structuring,
 * covenant analysis, and sponsor return optimization
 */

import React, { useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine
} from 'recharts';

// Enterprise LBO modeling engine
const EnterpriseLBOSuite = ({ modelData, onLBOUpdate }) => {
  const [lboSettings, setLboSettings] = useState({
    holdingPeriod: 5,
    entryValuation: modelData?.enterpriseValue || 2500,
    exitMethod: 'multiple', // multiple, strategic, ipo
    managementRollover: 0.15,
    sponsorFees: {
      transactionFee: 0.01,
      managementFee: 0.02,
      monitoringFee: 0.005
    },
    dividendPolicy: 'sweep', // none, fixed, sweep
    taxOptimization: true
  });

  const [debtStructure, setDebtStructure] = useState({
    seniorDebt: {
      amount: 1200,
      rate: 0.06,
      term: 7,
      amortization: 'bullet', // straight, bullet, custom
      covenant: {
        maxLeverage: [6.0, 5.5, 5.0, 4.5, 4.0],
        minInterestCoverage: [2.0, 2.2, 2.5, 2.8, 3.0]
      }
    },
    subordinatedDebt: {
      amount: 300,
      rate: 0.09,
      term: 8,
      pik: 0.02, // PIK component
      amortization: 'bullet'
    },
    mezzanineDebt: {
      amount: 200,
      rate: 0.12,
      term: 8,
      pik: 0.04,
      equityKicker: 0.02 // warrants/equity participation
    },
    revolver: {
      commitment: 150,
      rate: 0.055,
      commitmentFee: 0.003,
      utilization: 0.5
    }
  });

  const [operationalProjections, setOperationalProjections] = useState({
    revenue: [1000, 1150, 1320, 1480, 1650],
    ebitdaMargin: [0.20, 0.21, 0.22, 0.23, 0.24],
    capexAsRevenue: [0.04, 0.035, 0.03, 0.03, 0.03],
    nwcAsRevenue: [0.02, 0.02, 0.02, 0.02, 0.02],
    taxRate: 0.25,
    valueCreationPlan: {
      operationalImprovements: 150, // $M value creation
      strategicInitiatives: 200,
      marketExpansion: 100,
      costSynergies: 50
    }
  });

  const [exitAssumptions, setExitAssumptions] = useState({
    exitMultiple: 8.5,
    strategicPremium: 0.25,
    ipoDiscount: 0.15,
    marketConditionsAdjustment: 0.10,
    exitTiming: 'optimal', // year3, year5, optimal, market
    exitProbability: {
      strategic: 0.60,
      financial: 0.30,
      ipo: 0.10
    }
  });

  // Comprehensive LBO modeling calculation
  const lboModel = useMemo(() => {
    const periods = lboSettings.holdingPeriod;
    const entryEV = lboSettings.entryValuation;
    
    // Sources and Uses calculation
    const sourcesUses = {
      uses: {
        enterpriseValue: entryEV,
        transactionFees: entryEV * lboSettings.sponsorFees.transactionFee,
        financingFees: 25,
        workingCapital: 50,
        total: 0
      },
      sources: {
        seniorDebt: debtStructure.seniorDebt.amount,
        subordinatedDebt: debtStructure.subordinatedDebt.amount,
        mezzanineDebt: debtStructure.mezzanineDebt.amount,
        equity: 0,
        managementEquity: 0,
        total: 0
      }
    };

    sourcesUses.uses.total = Object.values(sourcesUses.uses).reduce((sum, val) => sum + val, 0);
    const totalDebt = sourcesUses.sources.seniorDebt + sourcesUses.sources.subordinatedDebt + sourcesUses.sources.mezzanineDebt;
    const equityRequired = sourcesUses.uses.total - totalDebt;
    
    sourcesUses.sources.managementEquity = equityRequired * lboSettings.managementRollover;
    sourcesUses.sources.equity = equityRequired * (1 - lboSettings.managementRollover);
    sourcesUses.sources.total = Object.values(sourcesUses.sources).reduce((sum, val) => sum + val, 0);

    // Annual projections
    const projections = [];
    let cumulativeEquityDistributions = 0;
    
    for (let year = 0; year < periods; year++) {
      const revenue = operationalProjections.revenue[year] || operationalProjections.revenue[periods - 1];
      const ebitdaMargin = operationalProjections.ebitdaMargin[year] || operationalProjections.ebitdaMargin[periods - 1];
      const ebitda = revenue * ebitdaMargin;
      
      // Income Statement
      const depreciation = revenue * 0.03; // 3% of revenue
      const ebit = ebitda - depreciation;
      
      // Interest calculation (simplified)
      const seniorInterest = debtStructure.seniorDebt.amount * debtStructure.seniorDebt.rate;
      const subInterest = debtStructure.subordinatedDebt.amount * debtStructure.subordinatedDebt.rate;
      const mezzInterest = debtStructure.mezzanineDebt.amount * debtStructure.mezzanineDebt.rate;
      const totalInterest = seniorInterest + subInterest + mezzInterest;
      
      const ebt = ebit - totalInterest;
      const taxes = Math.max(0, ebt * operationalProjections.taxRate);
      const netIncome = ebt - taxes;
      
      // Cash Flow Statement
      const capex = revenue * (operationalProjections.capexAsRevenue[year] || 0.03);
      const nwcChange = revenue * (operationalProjections.nwcAsRevenue[year] || 0.02);
      const freeCashFlow = netIncome + depreciation - capex - nwcChange;
      
      // Debt service and cash management
      const debtRepayment = Math.min(freeCashFlow * 0.5, debtStructure.seniorDebt.amount * 0.1); // 50% sweep or 10% mandatory
      const excessCash = freeCashFlow - debtRepayment;
      
      // Dividend distributions (if sweep policy)
      let dividendDistribution = 0;
      if (lboSettings.dividendPolicy === 'sweep' && excessCash > 25) { // Keep $25M minimum cash
        dividendDistribution = excessCash - 25;
        cumulativeEquityDistributions += dividendDistribution;
      }
      
      // Covenant calculations
      const leverage = totalDebt / ebitda;
      const interestCoverage = ebitda / totalInterest;
      const maxLeverageLimit = debtStructure.seniorDebt.covenant.maxLeverage[year] || 4.0;
      const minCoverageLimit = debtStructure.seniorDebt.covenant.minInterestCoverage[year] || 2.5;
      
      const covenantBreach = leverage > maxLeverageLimit || interestCoverage < minCoverageLimit;
      const leverageHeadroom = maxLeverageLimit - leverage;
      const coverageHeadroom = interestCoverage - minCoverageLimit;

      projections.push({
        year: year + 1,
        revenue,
        ebitda,
        ebit,
        netIncome,
        freeCashFlow,
        capex,
        debtRepayment,
        dividendDistribution,
        leverage,
        interestCoverage,
        covenantBreach,
        leverageHeadroom,
        coverageHeadroom,
        totalDebt: totalDebt - (debtRepayment * (year + 1))
      });
    }

    // Exit valuation scenarios
    const finalYear = projections[periods - 1];
    const exitEBITDA = finalYear.ebitda;
    
    const exitScenarios = {
      multiple: {
        name: 'Exit Multiple',
        value: exitEBITDA * exitAssumptions.exitMultiple,
        probability: 0.7
      },
      strategic: {
        name: 'Strategic Sale',
        value: exitEBITDA * exitAssumptions.exitMultiple * (1 + exitAssumptions.strategicPremium),
        probability: exitAssumptions.exitProbability.strategic
      },
      ipo: {
        name: 'IPO',
        value: exitEBITDA * exitAssumptions.exitMultiple * (1 - exitAssumptions.ipoDiscount),
        probability: exitAssumptions.exitProbability.ipo
      }
    };

    // Returns calculation
    const finalDebt = finalYear.totalDebt;
    const averageExitValue = Object.values(exitScenarios).reduce((sum, scenario) => 
      sum + (scenario.value * scenario.probability), 0
    );
    
    const exitEquityValue = averageExitValue - finalDebt;
    const totalEquityInvested = sourcesUses.sources.equity + sourcesUses.sources.managementEquity;
    const totalEquityReturned = exitEquityValue + cumulativeEquityDistributions;
    
    const moic = totalEquityReturned / totalEquityInvested;
    const irr = Math.pow(moic, 1 / periods) - 1;

    // Value creation attribution
    const valueCreation = {
      multiple: (exitAssumptions.exitMultiple / (entryEV / (operationalProjections.revenue[0] * operationalProjections.ebitdaMargin[0])) - 1) * exitEquityValue,
      operational: operationalProjections.valueCreationPlan.operationalImprovements,
      leverage: totalDebt * 0.1, // Simplified leverage benefit
      total: exitEquityValue - totalEquityInvested
    };

    return {
      sourcesUses,
      projections,
      exitScenarios,
      returns: { moic, irr, exitEquityValue, totalEquityReturned, cumulativeEquityDistributions },
      valueCreation,
      covenantAnalysis: {
        breaches: projections.filter(p => p.covenantBreach),
        minHeadroom: {
          leverage: Math.min(...projections.map(p => p.leverageHeadroom)),
          coverage: Math.min(...projections.map(p => p.coverageHeadroom))
        }
      }
    };
  }, [lboSettings, debtStructure, operationalProjections, exitAssumptions]);

  // Sensitivity analysis
  const sensitivityAnalysis = useMemo(() => {
    const baseIRR = lboModel.returns.irr;
    const scenarios = [];
    
    // Revenue sensitivity
    [-0.2, -0.1, 0, 0.1, 0.2].forEach(revenueShock => {
      [-2, -1, 0, 1, 2].forEach(multipleShock => {
        const adjustedRevenue = operationalProjections.revenue.map(r => r * (1 + revenueShock));
        const adjustedMultiple = exitAssumptions.exitMultiple + multipleShock;
        
        // Simplified calculation for sensitivity
        const adjustedEBITDA = adjustedRevenue[adjustedRevenue.length - 1] * operationalProjections.ebitdaMargin[operationalProjections.ebitdaMargin.length - 1];
        const adjustedExitValue = adjustedEBITDA * adjustedMultiple;
        const adjustedEquityValue = adjustedExitValue - lboModel.projections[lboModel.projections.length - 1].totalDebt;
        const adjustedMOIC = adjustedEquityValue / (lboModel.sourcesUses.sources.equity + lboModel.sourcesUses.sources.managementEquity);
        const adjustedIRR = Math.pow(adjustedMOIC, 1 / lboSettings.holdingPeriod) - 1;
        
        scenarios.push({
          revenueShock,
          multipleShock,
          irr: adjustedIRR,
          delta: adjustedIRR - baseIRR
        });
      });
    });
    
    return scenarios;
  }, [lboModel, operationalProjections, exitAssumptions, lboSettings.holdingPeriod]);

  // Waterfall chart data for value creation
  const waterfallData = useMemo(() => {
    const data = [
      { name: 'Initial Investment', value: lboModel.sourcesUses.sources.equity + lboModel.sourcesUses.sources.managementEquity, cumulative: 0 },
      { name: 'Multiple Expansion', value: lboModel.valueCreation.multiple, cumulative: 0 },
      { name: 'Operational Improvements', value: lboModel.valueCreation.operational, cumulative: 0 },
      { name: 'Leverage Benefits', value: lboModel.valueCreation.leverage, cumulative: 0 },
      { name: 'Final Equity Value', value: lboModel.returns.exitEquityValue, cumulative: 0 }
    ];
    
    let cumulative = data[0].value;
    for (let i = 1; i < data.length - 1; i++) {
      data[i].cumulative = cumulative;
      cumulative += data[i].value;
    }
    data[data.length - 1].cumulative = cumulative;
    
    return data;
  }, [lboModel]);

  const handleDebtStructureChange = useCallback((tranche, field, value) => {
    setDebtStructure(prev => ({
      ...prev,
      [tranche]: {
        ...prev[tranche],
        [field]: Number(value) || 0
      }
    }));
  }, []);

  const handleOperationalChange = useCallback((field, index, value) => {
    setOperationalProjections(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? Number(value) : item)
    }));
  }, []);

  return (
    <div className="space-y-8">
      {/* LBO Summary Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-success/20">
          <div className="text-sm font-medium text-success mb-1">Target IRR</div>
          <div className="text-2xl font-bold text-green-900">
            {(lboModel.returns.irr * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-green-500 mt-1">
            {lboSettings.holdingPeriod}-year hold
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-primary/20">
          <div className="text-sm font-medium text-primary mb-1">MOIC</div>
          <div className="text-2xl font-bold text-blue-900">
            {lboModel.returns.moic.toFixed(1)}x
          </div>
          <div className="text-xs text-blue-500 mt-1">
            Money Multiple
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
          <div className="text-sm font-medium text-primary mb-1">Entry Multiple</div>
          <div className="text-2xl font-bold text-purple-900">
            {(lboSettings.entryValuation / (operationalProjections.revenue[0] * operationalProjections.ebitdaMargin[0])).toFixed(1)}x
          </div>
          <div className="text-xs text-purple-500 mt-1">
            EV/EBITDA at entry
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
          <div className="text-sm font-medium text-warning mb-1">Exit Multiple</div>
          <div className="text-2xl font-bold text-orange-900">
            {exitAssumptions.exitMultiple.toFixed(1)}x
          </div>
          <div className="text-xs text-orange-500 mt-1">
            EV/EBITDA at exit
          </div>
        </div>
      </div>

      {/* Sources and Uses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Sources & Uses</h3>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-foreground mb-3">Uses of Funds</h4>
              <div className="space-y-2">
                {Object.entries(lboModel.sourcesUses.uses).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-sm text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span className="font-medium">${value.toFixed(0)}M</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-3">Sources of Funds</h4>
              <div className="space-y-2">
                {Object.entries(lboModel.sourcesUses.sources).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-sm text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span className="font-medium">${value.toFixed(0)}M</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Value Creation Waterfall */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Value Creation Analysis</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterfallData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  stroke="#666"
                  tick={{ fontSize: 11 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  stroke="#666"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(1)}B`}
                />
                <Tooltip 
                  formatter={(value) => [`$${(value / 1000).toFixed(1)}B`, 'Value']}
                />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Financial Projections */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Financial Projections</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 font-medium text-foreground">Metric</th>
                {lboModel.projections.map((proj, index) => (
                  <th key={index} className="text-center py-2 font-medium text-foreground">
                    Year {proj.year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b border-gray-100">
                <td className="py-2 font-medium">Revenue ($M)</td>
                {lboModel.projections.map((proj, index) => (
                  <td key={index} className="text-center py-2">{proj.revenue.toFixed(0)}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-medium">EBITDA ($M)</td>
                {lboModel.projections.map((proj, index) => (
                  <td key={index} className="text-center py-2">{proj.ebitda.toFixed(0)}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-medium">Free Cash Flow ($M)</td>
                {lboModel.projections.map((proj, index) => (
                  <td key={index} className="text-center py-2">{proj.freeCashFlow.toFixed(0)}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-medium">Net Leverage (x)</td>
                {lboModel.projections.map((proj, index) => (
                  <td key={index} className="text-center py-2">{proj.leverage.toFixed(1)}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 font-medium">Interest Coverage (x)</td>
                {lboModel.projections.map((proj, index) => (
                  <td key={index} className="text-center py-2">{proj.interestCoverage.toFixed(1)}</td>
                ))}
              </tr>
              <tr>
                <td className="py-2 font-medium">Dividend Distribution ($M)</td>
                {lboModel.projections.map((proj, index) => (
                  <td key={index} className="text-center py-2">{proj.dividendDistribution.toFixed(0)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Debt Structure Configuration */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Debt Structure</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(debtStructure).map(([tranche, details]) => (
            <div key={tranche} className="space-y-4">
              <h4 className="font-medium text-foreground capitalize">
                {tranche.replace(/([A-Z])/g, ' $1')}
              </h4>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Amount ($M)
                  </label>
                  <input
                    type="number"
                    value={details.amount || details.commitment || 0}
                    onChange={(e) => handleDebtStructureChange(tranche, 'amount', e.target.value)}
                    className="w-full px-2 py-1 border border-border rounded text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={(details.rate * 100).toFixed(2)}
                    onChange={(e) => handleDebtStructureChange(tranche, 'rate', Number(e.target.value) / 100)}
                    className="w-full px-2 py-1 border border-border rounded text-sm"
                  />
                </div>
                
                {details.term && (
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Term (years)
                    </label>
                    <input
                      type="number"
                      value={details.term}
                      onChange={(e) => handleDebtStructureChange(tranche, 'term', e.target.value)}
                      className="w-full px-2 py-1 border border-border rounded text-sm"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Covenant Analysis */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Covenant Analysis</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-foreground mb-3">Leverage Covenant</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lboModel.projections}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" stroke="#666" />
                  <YAxis stroke="#666" tickFormatter={(value) => `${value.toFixed(1)}x`} />
                  <Tooltip formatter={(value) => [`${value.toFixed(1)}x`, '']} />
                  <Line 
                    type="monotone" 
                    dataKey="leverage" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    name="Actual Leverage"
                  />
                  {debtStructure.seniorDebt.covenant.maxLeverage.map((limit, index) => (
                    <ReferenceLine 
                      key={index}
                      segment={[
                        { x: index + 1, y: limit },
                        { x: index + 2, y: debtStructure.seniorDebt.covenant.maxLeverage[index + 1] || limit }
                      ]}
                      stroke="#94a3b8" 
                      strokeDasharray="5 5"
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-foreground mb-3">Interest Coverage</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lboModel.projections}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" stroke="#666" />
                  <YAxis stroke="#666" tickFormatter={(value) => `${value.toFixed(1)}x`} />
                  <Tooltip formatter={(value) => [`${value.toFixed(1)}x`, '']} />
                  <Line 
                    type="monotone" 
                    dataKey="interestCoverage" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Coverage Ratio"
                  />
                  {debtStructure.seniorDebt.covenant.minInterestCoverage.map((limit, index) => (
                    <ReferenceLine 
                      key={index}
                      segment={[
                        { x: index + 1, y: limit },
                        { x: index + 2, y: debtStructure.seniorDebt.covenant.minInterestCoverage[index + 1] || limit }
                      ]}
                      stroke="#94a3b8" 
                      strokeDasharray="5 5"
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Covenant breach alerts */}
        {lboModel.covenantAnalysis.breaches.length > 0 && (
          <div className="mt-4 p-4 bg-destructive/5 border border-destructive/20 rounded-lg">
            <h5 className="font-medium text-red-800 mb-2">Covenant Breach Alert</h5>
            <div className="text-sm text-destructive">
              Potential breaches detected in year(s): {lboModel.covenantAnalysis.breaches.map(b => b.year).join(', ')}
            </div>
          </div>
        )}
      </div>

      {/* Exit Scenarios */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Exit Scenarios</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(lboModel.exitScenarios).map(([key, scenario]) => (
            <div key={key} className="bg-muted/50 rounded-lg p-4">
              <div className="text-center">
                <h4 className="font-medium text-foreground mb-2">{scenario.name}</h4>
                <div className="text-2xl font-bold text-foreground mb-1">
                  ${(scenario.value / 1000).toFixed(1)}B
                </div>
                <div className="text-sm text-muted-foreground">
                  Probability: {(scenario.probability * 100).toFixed(0)}%
                </div>
                
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="text-xs text-muted-foreground">
                    Equity Value: ${((scenario.value - lboModel.projections[lboModel.projections.length - 1].totalDebt) / 1000).toFixed(1)}B
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sensitivity Analysis Grid */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">IRR Sensitivity Analysis</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="text-left p-2 border border-border">Revenue Growth →<br />Exit Multiple ↓</th>
                <th className="text-center p-2 border border-border">-20%</th>
                <th className="text-center p-2 border border-border">-10%</th>
                <th className="text-center p-2 border border-border bg-primary/5">Base</th>
                <th className="text-center p-2 border border-border">+10%</th>
                <th className="text-center p-2 border border-border">+20%</th>
              </tr>
            </thead>
            <tbody>
              {[-2, -1, 0, 1, 2].map(multipleShock => (
                <tr key={multipleShock}>
                  <td className="p-2 border border-border font-medium">
                    {exitAssumptions.exitMultiple + multipleShock}x
                  </td>
                  {[-0.2, -0.1, 0, 0.1, 0.2].map(revenueShock => {
                    const scenario = sensitivityAnalysis.find(s => 
                      s.revenueShock === revenueShock && s.multipleShock === multipleShock
                    );
                    const isBase = revenueShock === 0 && multipleShock === 0;
                    return (
                      <td 
                        key={revenueShock} 
                        className={`p-2 border border-border text-center ${
                          isBase ? 'bg-primary/5 font-bold' : 
                          scenario?.irr > lboModel.returns.irr ? 'bg-success/5' : 'bg-destructive/5'
                        }`}
                      >
                        {((scenario?.irr || 0) * 100).toFixed(1)}%
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

EnterpriseLBOSuite.propTypes = {
  modelData: PropTypes.object.isRequired,
  onLBOUpdate: PropTypes.func
};

export default EnterpriseLBOSuite;
