/**
 * Waterfall Calculator
 * Sophisticated distribution waterfall modeling for LP distributions
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  Users,
  DollarSign,
  TrendingDown,
  ArrowDown,
  ArrowRight,
  PieChart,
  BarChart3,
  Settings,
  Play,
  Download,
  FileText,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';

const WaterfallCalculator = () => {
  const [activeView, setActiveView] = useState('model');
  const [distributionAmount, setDistributionAmount] = useState(25000000);
  const [calculationResults, setCalculationResults] = useState(null);

  const [fundTerms] = useState({
    managementFee: 0.02,
    carriedInterest: 0.20,
    hurdleRate: 0.08,
    catchUpPercentage: 1.0,
    totalCommitments: 500000000,
    totalCalled: 325000000,
    totalDistributed: 180000000,
    managementFeesPaid: 15000000,
    organizationalExpenses: 2500000
  });

  const [lpBreakdown] = useState([
    {
      id: 1,
      lpName: 'Pension Fund Alpha',
      commitment: 100000000,
      called: 65000000,
      distributed: 36000000,
      percentage: 20.0,
      type: 'Institutional'
    },
    {
      id: 2,
      lpName: 'Insurance Co Beta',
      commitment: 75000000,
      called: 48750000,
      distributed: 27000000,
      percentage: 15.0,
      type: 'Institutional'
    },
    {
      id: 3,
      lpName: 'Sovereign Wealth Gamma',
      commitment: 125000000,
      called: 81250000,
      distributed: 45000000,
      percentage: 25.0,
      type: 'Institutional'
    },
    {
      id: 4,
      lpName: 'Endowment Delta',
      commitment: 50000000,
      called: 32500000,
      distributed: 18000000,
      percentage: 10.0,
      type: 'Institutional'
    },
    {
      id: 5,
      lpName: 'Family Office Epsilon',
      commitment: 40000000,
      called: 26000000,
      distributed: 14400000,
      percentage: 8.0,
      type: 'Private'
    },
    {
      id: 6,
      lpName: 'Other LPs (Aggregated)',
      commitment: 110000000,
      called: 71500000,
      distributed: 39600000,
      percentage: 22.0,
      type: 'Mixed'
    }
  ]);

  const views = [
    { id: 'model', label: 'Waterfall Model', icon: Calculator },
    { id: 'calculation', label: 'Distribution Calc', icon: DollarSign },
    { id: 'lp-breakdown', label: 'LP Breakdown', icon: Users },
    { id: 'scenarios', label: 'Scenarios', icon: BarChart3 }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const calculateWaterfall = () => {
    const distribution = distributionAmount;
    let remaining = distribution;
    
    // Step 1: Return of Called Capital to LPs
    const calledCapital = fundTerms.totalCalled;
    const previousDistributions = fundTerms.totalDistributed;
    const capitalToReturn = Math.max(0, calledCapital - previousDistributions);
    const capitalReturn = Math.min(remaining, capitalToReturn);
    remaining -= capitalReturn;

    // Step 2: Preferred Return to LPs (8% hurdle)
    const preferredReturn = Math.min(remaining, capitalReturn * fundTerms.hurdleRate);
    remaining -= preferredReturn;

    // Step 3: Catch-up to GP (until GP gets 20% of total distributions)
    const totalAfterPreferred = distribution - capitalReturn;
    const gpCatchUp = Math.min(remaining, totalAfterPreferred * (fundTerms.carriedInterest / (1 - fundTerms.carriedInterest)));
    remaining -= gpCatchUp;

    // Step 4: Remaining split between LP (80%) and GP (20%)
    const lpRemaining = remaining * (1 - fundTerms.carriedInterest);
    const gpRemaining = remaining * fundTerms.carriedInterest;

    // Calculate LP allocations
    const lpAllocations = lpBreakdown.map(lp => ({
      ...lp,
      capitalReturn: capitalReturn * (lp.percentage / 100),
      preferredReturn: preferredReturn * (lp.percentage / 100),
      additionalDistribution: lpRemaining * (lp.percentage / 100),
      totalDistribution: (capitalReturn + preferredReturn + lpRemaining) * (lp.percentage / 100)
    }));

    const results = {
      totalDistribution: distribution,
      capitalReturn,
      preferredReturn,
      gpCatchUp,
      lpAdditionalDistribution: lpRemaining,
      gpAdditionalDistribution: gpRemaining,
      lpAllocations,
      summary: {
        totalToLPs: capitalReturn + preferredReturn + lpRemaining,
        totalToGP: gpCatchUp + gpRemaining,
        lpPercentage: ((capitalReturn + preferredReturn + lpRemaining) / distribution) * 100,
        gpPercentage: ((gpCatchUp + gpRemaining) / distribution) * 100
      }
    };

    setCalculationResults(results);
  };

  const renderWaterfallModel = () => (
    <div className="space-y-6">
      {/* Fund Terms */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Fund Terms & Structure</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-1">Management Fee</div>
            <div className="text-2xl font-bold text-foreground">{formatPercent(fundTerms.managementFee)}</div>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-1">Carried Interest</div>
            <div className="text-2xl font-bold text-foreground">{formatPercent(fundTerms.carriedInterest)}</div>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-1">Hurdle Rate</div>
            <div className="text-2xl font-bold text-foreground">{formatPercent(fundTerms.hurdleRate)}</div>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-1">Catch-up</div>
            <div className="text-2xl font-bold text-foreground">{formatPercent(fundTerms.catchUpPercentage)}</div>
          </div>
        </div>
      </div>

      {/* Waterfall Structure */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-6">Distribution Waterfall Structure</h3>
        <div className="space-y-6">
          {/* Step 1 */}
          <div className="flex items-start space-x-4">
            <div className="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-full text-sm font-medium">
              1
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-medium text-foreground mb-2">Return of Capital to LPs</h4>
              <p className="text-muted-foreground mb-3">100% of distributions go to LPs until they receive return of their called capital</p>
              <div className="bg-primary/5 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Called Capital</span>
                  <span className="font-medium">{formatCurrency(fundTerms.totalCalled)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Previously Distributed</span>
                  <span className="font-medium">{formatCurrency(fundTerms.totalDistributed)}</span>
                </div>
                <div className="flex items-center justify-between border-t pt-2 mt-2">
                  <span className="text-sm font-medium text-foreground">Remaining to Return</span>
                  <span className="font-bold">{formatCurrency(fundTerms.totalCalled - fundTerms.totalDistributed)}</span>
                </div>
              </div>
            </div>
            <ArrowDown className="w-6 h-6 text-gray-400 mt-6" />
          </div>

          {/* Step 2 */}
          <div className="flex items-start space-x-4">
            <div className="flex items-center justify-center w-8 h-8 bg-success/10 text-success rounded-full text-sm font-medium">
              2
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-medium text-foreground mb-2">Preferred Return to LPs</h4>
              <p className="text-muted-foreground mb-3">100% to LPs until they achieve {formatPercent(fundTerms.hurdleRate)} annual preferred return</p>
              <div className="bg-success/5 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Hurdle Rate</span>
                  <span className="font-medium">{formatPercent(fundTerms.hurdleRate)} per annum</span>
                </div>
              </div>
            </div>
            <ArrowDown className="w-6 h-6 text-gray-400 mt-6" />
          </div>

          {/* Step 3 */}
          <div className="flex items-start space-x-4">
            <div className="flex items-center justify-center w-8 h-8 bg-warning/10 text-warning rounded-full text-sm font-medium">
              3
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-medium text-foreground mb-2">GP Catch-up</h4>
              <p className="text-muted-foreground mb-3">100% to GP until GP receives {formatPercent(fundTerms.carriedInterest)} of total distributions to date</p>
              <div className="bg-warning/5 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">GP Target Share</span>
                  <span className="font-medium">{formatPercent(fundTerms.carriedInterest)} of total</span>
                </div>
              </div>
            </div>
            <ArrowDown className="w-6 h-6 text-gray-400 mt-6" />
          </div>

          {/* Step 4 */}
          <div className="flex items-start space-x-4">
            <div className="flex items-center justify-center w-8 h-8 bg-purple-100 text-primary rounded-full text-sm font-medium">
              4
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-medium text-foreground mb-2">Pro Rata Split</h4>
              <p className="text-muted-foreground mb-3">Remaining distributions split {formatPercent(1 - fundTerms.carriedInterest)} to LPs and {formatPercent(fundTerms.carriedInterest)} to GP</p>
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">LP Share</div>
                    <div className="font-medium">{formatPercent(1 - fundTerms.carriedInterest)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">GP Share</div>
                    <div className="font-medium">{formatPercent(fundTerms.carriedInterest)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCalculation = () => (
    <div className="space-y-6">
      {/* Distribution Input */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Distribution Calculation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Distribution Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                value={distributionAmount}
                onChange={(e) => setDistributionAmount(Number(e.target.value))}
                className="block w-full pl-10 pr-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter distribution amount"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button
              onClick={calculateWaterfall}
              className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <Play size={16} className="mr-2" />
              Calculate Distribution
            </button>
          </div>
        </div>
      </div>

      {/* Calculation Results */}
      {calculationResults && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Distribution Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg">
                  <span className="font-medium text-foreground">Total to LPs</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(calculationResults.summary.totalToLPs)}
                  </span>
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  {calculationResults.summary.lpPercentage.toFixed(1)}% of total distribution
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-success/5 rounded-lg">
                  <span className="font-medium text-foreground">Total to GP</span>
                  <span className="text-xl font-bold text-success">
                    {formatCurrency(calculationResults.summary.totalToGP)}
                  </span>
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  {calculationResults.summary.gpPercentage.toFixed(1)}% of total distribution
                </div>
              </div>
            </div>
          </div>

          {/* Waterfall Breakdown */}
          <div className="bg-white rounded-xl shadow-sm border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Waterfall Breakdown</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-medium">1</div>
                  <span className="font-medium text-foreground">Capital Return to LPs</span>
                </div>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(calculationResults.capitalReturn)}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-success/10 text-success rounded-full flex items-center justify-center text-sm font-medium">2</div>
                  <span className="font-medium text-foreground">Preferred Return to LPs</span>
                </div>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(calculationResults.preferredReturn)}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-warning/10 text-warning rounded-full flex items-center justify-center text-sm font-medium">3</div>
                  <span className="font-medium text-foreground">GP Catch-up</span>
                </div>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(calculationResults.gpCatchUp)}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 text-primary rounded-full flex items-center justify-center text-sm font-medium">4</div>
                  <span className="font-medium text-foreground">Pro Rata to LPs (80%)</span>
                </div>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(calculationResults.lpAdditionalDistribution)}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 text-primary rounded-full flex items-center justify-center text-sm font-medium">4</div>
                  <span className="font-medium text-foreground">Pro Rata to GP (20%)</span>
                </div>
                <span className="text-lg font-bold text-foreground">
                  {formatCurrency(calculationResults.gpAdditionalDistribution)}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderLPBreakdown = () => (
    <div className="space-y-6">
      {/* LP Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm font-medium text-muted-foreground mb-1">Total LPs</div>
          <div className="text-2xl font-bold text-foreground">{lpBreakdown.length}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm font-medium text-muted-foreground mb-1">Total Commitments</div>
          <div className="text-2xl font-bold text-foreground">{formatCurrency(fundTerms.totalCommitments)}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm font-medium text-muted-foreground mb-1">Total Called</div>
          <div className="text-2xl font-bold text-foreground">{formatCurrency(fundTerms.totalCalled)}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="text-sm font-medium text-muted-foreground mb-1">Total Distributed</div>
          <div className="text-2xl font-bold text-foreground">{formatCurrency(fundTerms.totalDistributed)}</div>
        </div>
      </div>

      {/* LP Details */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">LP Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">LP Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Commitment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Called</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Distributed</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Percentage</th>
                {calculationResults && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">New Distribution</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lpBreakdown.map((lp, index) => {
                const lpResult = calculationResults?.lpAllocations.find(allocation => allocation.id === lp.id);
                return (
                  <tr key={lp.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-foreground">{lp.lpName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        lp.type === 'Institutional' ? 'bg-primary/10 text-blue-800' :
                        lp.type === 'Private' ? 'bg-success/10 text-green-800' :
                        'bg-muted text-foreground'
                      }`}>
                        {lp.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {formatCurrency(lp.commitment)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {formatCurrency(lp.called)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {formatCurrency(lp.distributed)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                      {lp.percentage.toFixed(1)}%
                    </td>
                    {calculationResults && lpResult && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-success">
                        {formatCurrency(lpResult.totalDistribution)}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderScenarios = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Distribution Scenarios</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Conservative', amount: 15000000, description: 'Lower distribution maintaining cash reserves' },
            { name: 'Target', amount: 25000000, description: 'Planned quarterly distribution amount' },
            { name: 'Aggressive', amount: 40000000, description: 'Maximum distribution from current liquidity' }
          ].map((scenario, index) => (
            <motion.div
              key={scenario.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                distributionAmount === scenario.amount 
                  ? 'border-blue-500 bg-primary/5' 
                  : 'border-border hover:border-gray-400'
              }`}
              onClick={() => setDistributionAmount(scenario.amount)}
            >
              <h4 className="text-lg font-semibold text-foreground mb-2">{scenario.name}</h4>
              <div className="text-2xl font-bold text-primary mb-2">
                {formatCurrency(scenario.amount)}
              </div>
              <p className="text-sm text-muted-foreground">{scenario.description}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDistributionAmount(scenario.amount);
                  calculateWaterfall();
                }}
                className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Calculate
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Scenario Comparison Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Scenario Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Scenario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Distribution</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">LP Share</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">GP Share</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">GP %</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { name: 'Conservative', amount: 15000000, lpShare: 15000000, gpShare: 0, gpPercent: 0 },
                { name: 'Target', amount: 25000000, lpShare: 25000000, gpShare: 0, gpPercent: 0 },
                { name: 'Aggressive', amount: 40000000, lpShare: 35500000, gpShare: 4500000, gpPercent: 11.25 }
              ].map((scenario) => (
                <tr key={scenario.name} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-foreground">{scenario.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{formatCurrency(scenario.amount)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{formatCurrency(scenario.lpShare)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{formatCurrency(scenario.gpShare)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{scenario.gpPercent.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'model': return renderWaterfallModel();
      case 'calculation': return renderCalculation();
      case 'lp-breakdown': return renderLPBreakdown();
      case 'scenarios': return renderScenarios();
      default: return renderWaterfallModel();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-purple-100 text-primary">
              <TrendingDown size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Waterfall Calculator</h2>
              <p className="text-muted-foreground">Sophisticated distribution waterfall modeling</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition-colors flex items-center">
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center">
              <FileText size={16} className="mr-2" />
              Generate Report
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-2">
        <div className="flex space-x-1">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === view.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <view.icon size={16} className="mr-2" />
              {view.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

export default WaterfallCalculator;