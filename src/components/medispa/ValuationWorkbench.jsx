/**
 * MadLab Medispa Valuation Workbench
 * Phase 4: Advanced medispa valuation analysis and modeling
 * Created: 2025-08-05
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { Progress } from '../ui/Progress';
import MedispaValuationEngine from '../../utils/medispa/valuationModels';

const ValuationWorkbench = ({ companyId = null, medispaData = null }) => {
  const [valuationEngine] = useState(() => new MedispaValuationEngine());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeMethod, setActiveMethod] = useState('summary');
  
  // Valuation data state
  const [valuationResults, setValuationResults] = useState(null);
  const [assumptions, setAssumptions] = useState({
    projectionYears: 5,
    baseGrowthRate: 0.12,
    terminalGrowthRate: 0.025,
    marginImprovement: 0.01,
    riskFreeRate: 0.045,
    marketRiskPremium: 0.065,
    taxRate: 0.25
  });
  
  // Sample medispa data for demonstration
  const [sampleMedispaData] = useState({
    id: 'sample-medispa-001',
    name: 'Beverly Hills Aesthetics Group',
    medispaType: 'independent',
    locationsCount: 2,
    ttmRevenue: 6100000,
    ttmEbitda: 2440000,
    ebitdaMargin: 0.40,
    revenueGrowthRate: 0.17,
    uniquePatients: 2800,
    averageTicketSize: 2178,
    treatmentRooms: 16,
    netDebt: 1500000,
    totalDebt: 2000000,
    cash: 500000,
    workingCapital: 150000,
    equipmentValue: 800000,
    averageEquipmentAge: 2,
    marketQuality: 'premium',
    marketData: {
      medianIncome: 125000,
      competitionDensity: 8,
      marketSaturation: 0.75
    }
  });

  // Load valuation on component mount or data change
  useEffect(() => {
    if (medispaData || sampleMedispaData) {
      performValuation();
    }
  }, [medispaData, companyId]);

  const performValuation = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const dataToValue = medispaData || sampleMedispaData;
      const results = await valuationEngine.performComprehensiveValuation(dataToValue, assumptions);
      setValuationResults(results);
    } catch (err) {
      setError(err.message);
      console.error('Valuation failed:', err);
    } finally {
      setLoading(false);
    }
  }, [medispaData, sampleMedispaData, assumptions, valuationEngine]);

  const updateAssumption = (key, value) => {
    setAssumptions(prev => ({ ...prev, [key]: parseFloat(value) || 0 }));
  };

  const handleRunValuation = () => {
    performValuation();
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatMultiple = (value) => {
    if (!value) return 'N/A';
    return `${value.toFixed(1)}x`;
  };

  const formatPercentage = (value, decimals = 1) => {
    if (value === null || value === undefined) return 'N/A';
    return `${(value * 100).toFixed(decimals)}%`;
  };

  const getValueColor = (method, avgValue) => {
    if (!avgValue) return 'text-gray-900 dark:text-white';
    const value = valuationResults?.methodologies[method]?.equityValue || 0;
    const variance = (value - avgValue) / avgValue;
    
    if (variance > 0.15) return 'text-success';
    if (variance < -0.15) return 'text-destructive';
    return 'text-gray-900 dark:text-white';
  };

  const getRecommendationIcon = (type) => {
    switch (type) {
      case 'strength': return '💪';
      case 'opportunity': return '🎯';
      case 'caution': return '⚠️';
      case 'insight': return '💡';
      default: return 'ℹ️';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner />
        <span className="ml-2">Running valuation analysis...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Medispa Valuation Workbench
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Comprehensive medispa-specific valuation analysis
          </p>
        </div>
        <Button onClick={handleRunValuation} disabled={loading}>
          Run Valuation
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Valuation Assumptions Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Valuation Assumptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Base Growth Rate
              </label>
              <Input
                type="number"
                step="0.01"
                value={assumptions.baseGrowthRate}
                onChange={(e) => updateAssumption('baseGrowthRate', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Terminal Growth
              </label>
              <Input
                type="number"
                step="0.001"
                value={assumptions.terminalGrowthRate}
                onChange={(e) => updateAssumption('terminalGrowthRate', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Margin Improvement
              </label>
              <Input
                type="number"
                step="0.001"
                value={assumptions.marginImprovement}
                onChange={(e) => updateAssumption('marginImprovement', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Risk-Free Rate
              </label>
              <Input
                type="number"
                step="0.001"
                value={assumptions.riskFreeRate}
                onChange={(e) => updateAssumption('riskFreeRate', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Market Risk Premium
              </label>
              <Input
                type="number"
                step="0.001"
                value={assumptions.marketRiskPremium}
                onChange={(e) => updateAssumption('marketRiskPremium', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tax Rate
              </label>
              <Input
                type="number"
                step="0.01"
                value={assumptions.taxRate}
                onChange={(e) => updateAssumption('taxRate', e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Valuation Results */}
      {valuationResults && (
        <>
          {/* Valuation Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {formatCurrency(valuationResults.summary.weightedAverage)}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Weighted Average</p>
                  <div className="text-xs text-gray-500 mt-1">
                    Primary Valuation
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success">
                    {formatCurrency(valuationResults.summary.minimum)}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Minimum Value</p>
                  <div className="text-xs text-gray-500 mt-1">
                    Conservative Estimate
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {formatCurrency(valuationResults.summary.maximum)}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Maximum Value</p>
                  <div className="text-xs text-gray-500 mt-1">
                    Optimistic Estimate
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {formatCurrency(valuationResults.summary.range)}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Valuation Range</p>
                  <div className="text-xs text-gray-500 mt-1">
                    {formatPercentage(valuationResults.summary.range / valuationResults.summary.weightedAverage)} spread
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Valuation Tabs */}
          <Tabs defaultValue="summary" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="dcf">DCF Analysis</TabsTrigger>
              <TabsTrigger value="multiples">Multiples</TabsTrigger>
              <TabsTrigger value="sensitivity">Sensitivity</TabsTrigger>
              <TabsTrigger value="recommendations">Insights</TabsTrigger>
            </TabsList>

            {/* Summary Tab */}
            <TabsContent value="summary" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Valuation Methodology Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(valuationResults.methodologies).map(([method, data]) => (
                      <div key={method} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-semibold text-primary">
                              {method.toUpperCase().substr(0, 3)}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold">{data.method}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Weight: {formatPercentage(valuationResults.summary.weights[method] || 0.25)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-xl font-bold ${getValueColor(method, valuationResults.summary.weightedAverage)}`}>
                            {formatCurrency(data.equityValue)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatPercentage((data.equityValue - valuationResults.summary.weightedAverage) / valuationResults.summary.weightedAverage)} vs avg
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Company Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">TTM Revenue:</span>
                      <span className="font-semibold">{formatCurrency(sampleMedispaData.ttmRevenue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">TTM EBITDA:</span>
                      <span className="font-semibold">{formatCurrency(sampleMedispaData.ttmEbitda)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">EBITDA Margin:</span>
                      <span className="font-semibold">{formatPercentage(sampleMedispaData.ebitdaMargin)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Revenue Growth:</span>
                      <span className="font-semibold text-success">{formatPercentage(sampleMedispaData.revenueGrowthRate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Unique Patients:</span>
                      <span className="font-semibold">{sampleMedispaData.uniquePatients.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Avg Ticket Size:</span>
                      <span className="font-semibold">{formatCurrency(sampleMedispaData.averageTicketSize)}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Implied Multiples</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">EV/Revenue:</span>
                      <span className="font-semibold">
                        {formatMultiple((valuationResults.summary.weightedAverage + sampleMedispaData.netDebt) / sampleMedispaData.ttmRevenue)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">EV/EBITDA:</span>
                      <span className="font-semibold">
                        {formatMultiple((valuationResults.summary.weightedAverage + sampleMedispaData.netDebt) / sampleMedispaData.ttmEbitda)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Value/Patient:</span>
                      <span className="font-semibold">
                        {formatCurrency(valuationResults.summary.weightedAverage / sampleMedispaData.uniquePatients)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Value/Treatment Room:</span>
                      <span className="font-semibold">
                        {formatCurrency(valuationResults.summary.weightedAverage / sampleMedispaData.treatmentRooms)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Value/Location:</span>
                      <span className="font-semibold">
                        {formatCurrency(valuationResults.summary.weightedAverage / sampleMedispaData.locationsCount)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* DCF Analysis Tab */}
            <TabsContent value="dcf" className="space-y-6">
              {valuationResults.methodologies.dcf && (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>DCF Summary</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Enterprise Value:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.dcf.enterpriseValue)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Equity Value:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.dcf.equityValue)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">WACC:</span>
                          <span className="font-semibold">{formatPercentage(valuationResults.methodologies.dcf.wacc)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Terminal Growth:</span>
                          <span className="font-semibold">{formatPercentage(valuationResults.methodologies.dcf.terminalGrowthRate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Terminal Value:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.dcf.terminalValue)}</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Cash Flow Summary</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Year 1 FCF:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.dcf.freeCashFlows[0])}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Year 5 FCF:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.dcf.freeCashFlows[4])}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">PV of FCFs:</span>
                          <span className="font-semibold">
                            {formatCurrency(valuationResults.methodologies.dcf.presentValues.reduce((sum, pv) => sum + pv, 0))}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">PV of Terminal:</span>
                          <span className="font-semibold">
                            {formatCurrency(valuationResults.methodologies.dcf.terminalValue / Math.pow(1 + valuationResults.methodologies.dcf.wacc, 5))}
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Growth Assumptions</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {valuationResults.methodologies.dcf.assumptions.revenueGrowthRates.map((rate, index) => (
                          <div key={index} className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-400">Year {index + 1} Growth:</span>
                            <span className="font-semibold">{formatPercentage(rate)}</span>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Financial Projections Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Financial Projections</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-2">Metric</th>
                              {valuationResults.methodologies.dcf.projections.map((_, index) => (
                                <th key={index} className="text-center py-2">Year {index + 1}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="space-y-1">
                            <tr className="border-b">
                              <td className="py-2 font-medium">Revenue</td>
                              {valuationResults.methodologies.dcf.projections.map((proj, index) => (
                                <td key={index} className="text-center py-2">{formatCurrency(proj.revenue)}</td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="py-2 font-medium">Growth Rate</td>
                              {valuationResults.methodologies.dcf.projections.map((proj, index) => (
                                <td key={index} className="text-center py-2">{formatPercentage(proj.revenueGrowthRate)}</td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="py-2 font-medium">EBITDA</td>
                              {valuationResults.methodologies.dcf.projections.map((proj, index) => (
                                <td key={index} className="text-center py-2">{formatCurrency(proj.ebitda)}</td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="py-2 font-medium">EBITDA Margin</td>
                              {valuationResults.methodologies.dcf.projections.map((proj, index) => (
                                <td key={index} className="text-center py-2">{formatPercentage(proj.ebitdaMargin)}</td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="py-2 font-medium">Free Cash Flow</td>
                              {valuationResults.methodologies.dcf.freeCashFlows.map((fcf, index) => (
                                <td key={index} className="text-center py-2 font-semibold">{formatCurrency(fcf)}</td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Multiples Tab */}
            <TabsContent value="multiples" className="space-y-6">
              {valuationResults.methodologies.multiples && (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Revenue Multiples</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Low:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.revenue.low)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Mid:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.revenue.mid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">High:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.revenue.high)}</span>
                        </div>
                        <div className="pt-2 border-t">
                          <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-400">Multiple Range:</span>
                            <span className="font-semibold">
                              {formatMultiple(valuationResults.methodologies.multiples.multiples.revenue.low)} - {formatMultiple(valuationResults.methodologies.multiples.multiples.revenue.high)}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>EBITDA Multiples</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Low:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.ebitda.low)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Mid:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.ebitda.mid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">High:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.ebitda.high)}</span>
                        </div>
                        <div className="pt-2 border-t">
                          <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-400">Multiple Range:</span>
                            <span className="font-semibold">
                              {formatMultiple(valuationResults.methodologies.multiples.multiples.ebitda.low)} - {formatMultiple(valuationResults.methodologies.multiples.multiples.ebitda.high)}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Per-Patient Multiples</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Low:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.patient.low)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Mid:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.patient.mid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">High:</span>
                          <span className="font-semibold">{formatCurrency(valuationResults.methodologies.multiples.impliedValues.patient.high)}</span>
                        </div>
                        <div className="pt-2 border-t">
                          <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-400">Multiple Range:</span>
                            <span className="font-semibold">
                              {formatCurrency(valuationResults.methodologies.multiples.multiples.perPatient.low)} - {formatCurrency(valuationResults.methodologies.multiples.multiples.perPatient.high)}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Weighted Valuation Calculation</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className="text-lg font-semibold">EBITDA Multiple</div>
                            <div className="text-2xl font-bold text-primary">
                              {formatCurrency(valuationResults.methodologies.multiples.impliedValues.ebitda.mid)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Weight: {formatPercentage(valuationResults.methodologies.multiples.weights.ebitda)}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">Revenue Multiple</div>
                            <div className="text-2xl font-bold text-success">
                              {formatCurrency(valuationResults.methodologies.multiples.impliedValues.revenue.mid)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Weight: {formatPercentage(valuationResults.methodologies.multiples.weights.revenue)}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">Patient Multiple</div>
                            <div className="text-2xl font-bold text-purple-600">
                              {formatCurrency(valuationResults.methodologies.multiples.impliedValues.patient.mid)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Weight: {formatPercentage(valuationResults.methodologies.multiples.weights.patient)}
                            </div>
                          </div>
                        </div>
                        <div className="text-center pt-4 border-t">
                          <div className="text-lg font-semibold mb-2">Weighted Average Valuation</div>
                          <div className="text-3xl font-bold text-gray-900 dark:text-white">
                            {formatCurrency(valuationResults.methodologies.multiples.equityValue)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Sensitivity Analysis Tab */}
            <TabsContent value="sensitivity" className="space-y-6">
              {valuationResults.sensitivity && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle>Sensitivity Analysis Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary">
                            {formatCurrency(valuationResults.sensitivity.baseEquityValue)}
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">Base Case Valuation</p>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {valuationResults.sensitivity.mostSensitiveFactors.length}
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">Key Risk Factors</p>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-success">
                            {formatPercentage(valuationResults.sensitivity.mostSensitiveFactors[0]?.sensitivity || 0)}
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">Max Sensitivity</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-semibold">Most Sensitive Factors:</h4>
                        {valuationResults.sensitivity.mostSensitiveFactors.map((factor, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                            <span className="font-medium capitalize">
                              {factor.factor.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <div className="flex items-center space-x-2">
                              <Progress value={factor.sensitivity * 100} className="w-20" />
                              <span className="font-semibold">{formatPercentage(factor.sensitivity)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Detailed Sensitivity Tables */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {Object.entries(valuationResults.sensitivity.sensitivities).map(([factor, scenarios]) => (
                      <Card key={factor}>
                        <CardHeader>
                          <CardTitle className="capitalize">
                            {factor.replace(/([A-Z])/g, ' $1').trim()} Sensitivity
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {Object.entries(scenarios).map(([adjustment, result]) => (
                              <div key={adjustment} className="flex items-center justify-between">
                                <span className="text-sm">
                                  {parseFloat(adjustment) > 0 ? '+' : ''}{formatPercentage(parseFloat(adjustment))}
                                </span>
                                <div className="text-right">
                                  <div className="font-semibold">
                                    {formatCurrency(result.equityValue)}
                                  </div>
                                  <div className={`text-xs ${result.changePercent > 0 ? 'text-success' : 'text-destructive'}`}>
                                    {result.changePercent > 0 ? '+' : ''}{formatPercentage(result.changePercent)}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            {/* Recommendations Tab */}
            <TabsContent value="recommendations" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Investment Insights & Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {valuationResults.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start space-x-3 p-4 border rounded-lg">
                        <span className="text-2xl">{getRecommendationIcon(rec.type)}</span>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-semibold">{rec.message}</h4>
                            <Badge variant="outline" className="capitalize">
                              {rec.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {rec.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Investment Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Investment Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Key Strengths</h4>
                      <ul className="space-y-2">
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          <span>Strong revenue growth ({formatPercentage(sampleMedispaData.revenueGrowthRate)})</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          <span>Premium market positioning</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          <span>High EBITDA margins ({formatPercentage(sampleMedispaData.ebitdaMargin)})</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          <span>Multiple location diversification</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">Key Risks</h4>
                      <ul className="space-y-2">
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          <span>Regulatory compliance complexity</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          <span>Market competition intensity</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          <span>Economic sensitivity</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          <span>Key personnel dependency</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default ValuationWorkbench;