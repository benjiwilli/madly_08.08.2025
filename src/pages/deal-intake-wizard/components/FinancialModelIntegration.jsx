import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { 
  Calculator, 
  TrendingUp, 
  BarChart3, 
  DollarSign,
  Target,
  AlertTriangle,
  CheckCircle,
  Info,
  Download,
  Settings,
  Eye,
  RefreshCw
} from 'lucide-react';

const FinancialModelIntegration = ({ dealData, extractedData, marketData, valuation }) => {
  const [dcfModel, setDcfModel] = useState(null);
  const [sensitivityAnalysis, setSensitivityAnalysis] = useState(null);
  const [projections, setProjections] = useState(null);
  const [modelAssumptions, setModelAssumptions] = useState({
    growthRate: 0.08,
    terminalGrowth: 0.03,
    wacc: 0.12,
    taxRate: 0.25,
    projectionYears: 5
  });
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (extractedData?.financial_metrics && dealData) {
      calculateDCFModel();
      performSensitivityAnalysis();
      generateProjections();
    }
  }, [extractedData, dealData, modelAssumptions]);

  const calculateDCFModel = () => {
    setIsCalculating(true);
    
    try {
      const revenue = extractedData.financial_metrics.revenue?.value || 0;
      const ebitda = extractedData.financial_metrics.ebitda?.value || 0;
      const ebitdaMargin = ebitda / revenue;
      
      // Project future cash flows
      const cashFlows = [];
      let projectedRevenue = revenue;
      let projectedEbitda = ebitda;
      
      for (let year = 1; year <= modelAssumptions.projectionYears; year++) {
        projectedRevenue *= (1 + modelAssumptions.growthRate);
        projectedEbitda = projectedRevenue * ebitdaMargin;
        
        // Calculate free cash flow
        const capex = projectedRevenue * 0.05; // Assume 5% of revenue
        const workingCapital = projectedRevenue * 0.15; // Assume 15% of revenue
        const taxes = projectedEbitda * modelAssumptions.taxRate;
        
        const freeCashFlow = projectedEbitda - taxes - capex - workingCapital;
        
        cashFlows.push({
          year,
          revenue: projectedRevenue,
          ebitda: projectedEbitda,
          freeCashFlow,
          presentValue: freeCashFlow / Math.pow(1 + modelAssumptions.wacc, year)
        });
      }
      
      // Calculate terminal value
      const terminalCashFlow = cashFlows[cashFlows.length - 1].freeCashFlow * (1 + modelAssumptions.terminalGrowth);
      const terminalValue = terminalCashFlow / (modelAssumptions.wacc - modelAssumptions.terminalGrowth);
      const presentTerminalValue = terminalValue / Math.pow(1 + modelAssumptions.wacc, modelAssumptions.projectionYears);
      
      // Calculate enterprise value
      const presentValueCashFlows = cashFlows.reduce((sum, cf) => sum + cf.presentValue, 0);
      const enterpriseValue = presentValueCashFlows + presentTerminalValue;
      
      // Calculate equity value (assuming no debt for simplicity)
      const equityValue = enterpriseValue;
      
      setDcfModel({
        cashFlows,
        terminalValue,
        presentTerminalValue,
        enterpriseValue,
        equityValue,
        assumptions: modelAssumptions,
        metrics: {
          irr: calculateIRR(cashFlows, equityValue),
          paybackPeriod: calculatePaybackPeriod(cashFlows),
          npv: presentValueCashFlows
        }
      });
    } catch (error) {
      console.error('Error calculating DCF model:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const performSensitivityAnalysis = () => {
    if (!dcfModel) return;
    
    const scenarios = [];
    const growthRates = [0.05, 0.08, 0.12, 0.15];
    const waccRates = [0.10, 0.12, 0.14, 0.16];
    
    growthRates.forEach(growth => {
      waccRates.forEach(wacc => {
        const scenario = calculateScenario(growth, wacc);
        scenarios.push(scenario);
      });
    });
    
    setSensitivityAnalysis({
      scenarios,
      matrix: createSensitivityMatrix(scenarios, growthRates, waccRates)
    });
  };

  const calculateScenario = (growthRate, wacc) => {
    const revenue = extractedData.financial_metrics.revenue?.value || 0;
    const ebitda = extractedData.financial_metrics.ebitda?.value || 0;
    const ebitdaMargin = ebitda / revenue;
    
    let projectedRevenue = revenue;
    let projectedEbitda = ebitda;
    let presentValue = 0;
    
    for (let year = 1; year <= modelAssumptions.projectionYears; year++) {
      projectedRevenue *= (1 + growthRate);
      projectedEbitda = projectedRevenue * ebitdaMargin;
      
      const capex = projectedRevenue * 0.05;
      const workingCapital = projectedRevenue * 0.15;
      const taxes = projectedEbitda * modelAssumptions.taxRate;
      
      const freeCashFlow = projectedEbitda - taxes - capex - workingCapital;
      presentValue += freeCashFlow / Math.pow(1 + wacc, year);
    }
    
    const terminalCashFlow = projectedEbitda * (1 + modelAssumptions.terminalGrowth);
    const terminalValue = terminalCashFlow / (wacc - modelAssumptions.terminalGrowth);
    const presentTerminalValue = terminalValue / Math.pow(1 + wacc, modelAssumptions.projectionYears);
    
    return {
      growthRate,
      wacc,
      enterpriseValue: presentValue + presentTerminalValue,
      sensitivity: (presentValue + presentTerminalValue) / dcfModel.enterpriseValue
    };
  };

  const createSensitivityMatrix = (scenarios, growthRates, waccRates) => {
    const matrix = [];
    
    waccRates.forEach(wacc => {
      const row = [];
      growthRates.forEach(growth => {
        const scenario = scenarios.find(s => s.growthRate === growth && s.wacc === wacc);
        row.push(scenario?.enterpriseValue || 0);
      });
      matrix.push(row);
    });
    
    return matrix;
  };

  const generateProjections = () => {
    if (!extractedData?.financial_metrics) return;
    
    const revenue = extractedData.financial_metrics.revenue?.value || 0;
    const ebitda = extractedData.financial_metrics.ebitda?.value || 0;
    const ebitdaMargin = ebitda / revenue;
    
    const projectionData = [];
    let projectedRevenue = revenue;
    let projectedEbitda = ebitda;
    
    for (let year = 0; year <= modelAssumptions.projectionYears; year++) {
      projectionData.push({
        year,
        revenue: projectedRevenue,
        ebitda: projectedEbitda,
        ebitdaMargin: (projectedEbitda / projectedRevenue) * 100,
        growthRate: year === 0 ? 0 : ((projectedRevenue / (projectedRevenue / (1 + modelAssumptions.growthRate))) - 1) * 100
      });
      
      projectedRevenue *= (1 + modelAssumptions.growthRate);
      projectedEbitda = projectedRevenue * ebitdaMargin;
    }
    
    setProjections(projectionData);
  };

  const calculateIRR = (cashFlows, initialInvestment) => {
    // Simplified IRR calculation
    const totalCashFlow = cashFlows.reduce((sum, cf) => sum + cf.freeCashFlow, 0);
    const averageCashFlow = totalCashFlow / cashFlows.length;
    return (averageCashFlow / initialInvestment) * 100;
  };

  const calculatePaybackPeriod = (cashFlows) => {
    let cumulativeCashFlow = 0;
    let paybackYear = 0;
    
    for (let i = 0; i < cashFlows.length; i++) {
      cumulativeCashFlow += cashFlows[i].freeCashFlow;
      if (cumulativeCashFlow >= 0) {
        paybackYear = i + 1;
        break;
      }
    }
    
    return paybackYear;
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const getValuationColor = (value, baseValue) => {
    const ratio = value / baseValue;
    if (ratio > 1.1) return 'text-green-600';
    if (ratio < 0.9) return 'text-red-600';
    return 'text-yellow-600';
  };

  return (
    <div className="space-y-6">
      {/* Model Assumptions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Model Assumptions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Growth Rate
              </label>
              <Input
                type="number"
                step="0.01"
                value={modelAssumptions.growthRate}
                onChange={(e) => setModelAssumptions(prev => ({
                  ...prev,
                  growthRate: parseFloat(e.target.value) || 0
                }))}
                className="text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Terminal Growth
              </label>
              <Input
                type="number"
                step="0.01"
                value={modelAssumptions.terminalGrowth}
                onChange={(e) => setModelAssumptions(prev => ({
                  ...prev,
                  terminalGrowth: parseFloat(e.target.value) || 0
                }))}
                className="text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                WACC
              </label>
              <Input
                type="number"
                step="0.01"
                value={modelAssumptions.wacc}
                onChange={(e) => setModelAssumptions(prev => ({
                  ...prev,
                  wacc: parseFloat(e.target.value) || 0
                }))}
                className="text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Tax Rate
              </label>
              <Input
                type="number"
                step="0.01"
                value={modelAssumptions.taxRate}
                onChange={(e) => setModelAssumptions(prev => ({
                  ...prev,
                  taxRate: parseFloat(e.target.value) || 0
                }))}
                className="text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* DCF Results */}
      {dcfModel && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5" />
              DCF Valuation Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary mb-2">
                  {formatCurrency(dcfModel.equityValue)}
                </div>
                <p className="text-sm text-muted-foreground">Enterprise Value</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 mb-2">
                  {formatPercentage(dcfModel.metrics.irr)}
                </div>
                <p className="text-sm text-muted-foreground">Projected IRR</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 mb-2">
                  {dcfModel.metrics.paybackPeriod}
                </div>
                <p className="text-sm text-muted-foreground">Payback Period (Years)</p>
              </div>
            </div>

            {/* Cash Flow Projections */}
            <div className="mt-6">
              <h4 className="font-medium text-foreground mb-3">Cash Flow Projections</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Year</th>
                      <th className="text-right py-2">Revenue</th>
                      <th className="text-right py-2">EBITDA</th>
                      <th className="text-right py-2">FCF</th>
                      <th className="text-right py-2">PV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dcfModel.cashFlows.map((cf, index) => (
                      <tr key={index} className="border-b">
                        <td className="py-2">{cf.year}</td>
                        <td className="text-right py-2">{formatCurrency(cf.revenue)}</td>
                        <td className="text-right py-2">{formatCurrency(cf.ebitda)}</td>
                        <td className="text-right py-2">{formatCurrency(cf.freeCashFlow)}</td>
                        <td className="text-right py-2">{formatCurrency(cf.presentValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sensitivity Analysis */}
      {sensitivityAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Sensitivity Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">WACC / Growth</th>
                    <th className="text-right py-2">5%</th>
                    <th className="text-right py-2">8%</th>
                    <th className="text-right py-2">12%</th>
                    <th className="text-right py-2">15%</th>
                  </tr>
                </thead>
                <tbody>
                  {[0.10, 0.12, 0.14, 0.16].map((wacc, index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2 font-medium">{formatPercentage(wacc)}</td>
                  {[0.05, 0.08, 0.12, 0.15].map((growth) => {
                    const scenario = sensitivityAnalysis.scenarios.find(
                      s => s.growthRate === growth && s.wacc === wacc
                    );
                    return (
                      <td key={growth} className={`text-right py-2 ${getValuationColor(scenario?.enterpriseValue || 0, dcfModel?.enterpriseValue || 1)}`}>
                        {formatCurrency(scenario?.enterpriseValue || 0)}
                      </td>
                    );
                  })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Financial Projections */}
      {projections && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Financial Projections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Year</th>
                    <th className="text-right py-2">Revenue</th>
                    <th className="text-right py-2">EBITDA</th>
                    <th className="text-right py-2">EBITDA Margin</th>
                    <th className="text-right py-2">Growth Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {projections.map((proj, index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">{proj.year}</td>
                      <td className="text-right py-2">{formatCurrency(proj.revenue)}</td>
                      <td className="text-right py-2">{formatCurrency(proj.ebitda)}</td>
                      <td className="text-right py-2">{proj.ebitdaMargin.toFixed(1)}%</td>
                      <td className="text-right py-2">{proj.growthRate.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Market Comparison */}
      {marketData?.benchmarks && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Market Comparison
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-foreground mb-3">Industry Benchmarks</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Avg Multiple:</span>
                    <span className="text-sm font-medium">{marketData.benchmarks.avgMultiple?.toFixed(1)}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Growth Rate:</span>
                    <span className="text-sm font-medium">{formatPercentage(marketData.benchmarks.growthRate || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Risk Score:</span>
                    <span className="text-sm font-medium">{formatPercentage(marketData.benchmarks.riskScore || 0)}</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-3">Deal vs Market</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Growth vs Market:</span>
                    <span className={`text-sm font-medium ${modelAssumptions.growthRate > (marketData.benchmarks.growthRate || 0) ? 'text-green-600' : 'text-red-600'}`}>
                      {modelAssumptions.growthRate > (marketData.benchmarks.growthRate || 0) ? 'Above' : 'Below'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Multiple vs Market:</span>
                    <span className={`text-sm font-medium ${dcfModel?.equityValue / (extractedData?.financial_metrics?.ebitda?.value || 1) > (marketData.benchmarks.avgMultiple || 0) ? 'text-green-600' : 'text-red-600'}`}>
                      {dcfModel?.equityValue / (extractedData?.financial_metrics?.ebitda?.value || 1) > (marketData.benchmarks.avgMultiple || 0) ? 'Above' : 'Below'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <Button variant="outline" onClick={calculateDCFModel} disabled={isCalculating}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isCalculating ? 'animate-spin' : ''}`} />
          Recalculate
        </Button>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export Model
        </Button>
        <Button>
          <Eye className="w-4 h-4 mr-2" />
          View Full Model
        </Button>
      </div>
    </div>
  );
};

export default FinancialModelIntegration; 