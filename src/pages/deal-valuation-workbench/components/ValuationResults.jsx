import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Icon from '../../../components/AppIcon';
import { AdvancedDCFModel, WACCCalculator } from '../../../utils/advancedValuationModels';

const ValuationResults = ({ modelData, scenarios = [] }) => {
  const calculateValuation = (data) => {
    const { adjustedEBITDA, ebitdaMultiple } = data;
    return (adjustedEBITDA || 0) * (ebitdaMultiple || 0);
  };

  const calculateIRR = (data) => {
    const valuation = calculateValuation(data);
    const equity = valuation * 0.4; // Assume 40% equity contribution
    const exitValue = valuation * (1 + (data?.revenueGrowth || 15) / 100) * (data?.exitMultiple || 8.5) / (data?.ebitdaMultiple || 7);
    return Math.pow(exitValue / equity, 1/5) - 1;
  };

  const calculateCashOnCash = (data) => {
    const valuation = calculateValuation(data);
    const equity = valuation * 0.4;
    const exitValue = valuation * (1 + (data?.revenueGrowth || 15) / 100) * (data?.exitMultiple || 8.5) / (data?.ebitdaMultiple || 7);
    return exitValue / equity;
  };

  const calculatePaybackPeriod = (data) => {
    const irr = calculateIRR(data);
    return irr > 0 ? Math.log(2) / Math.log(1 + irr) : 0;
  };

  const formatCurrency = (value) => {
    if (isNaN(value) || value === 0) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value) => {
    if (isNaN(value) || value === 0) return '0.0%';
    return `${(value * 100).toFixed(1)}%`;
  };

  const baseValuation = calculateValuation(modelData);
  const baseIRR = calculateIRR(modelData);
  const baseCashOnCash = calculateCashOnCash(modelData);
  const basePaybackPeriod = calculatePaybackPeriod(modelData);

  // Rigorous DCF using AdvancedDCFModel + WACCCalculator
  const calculateAdvancedDCFValue = (data) => {
    // Compute WACC via CAPM + cost of debt (decimal)
    const waccEngine = new WACCCalculator();
    const enterpriseValue = (data?.adjustedEBITDA || 0) * (data?.ebitdaMultiple || 0);
    const netDebt = data?.netDebt ?? (enterpriseValue * 0.4);
    const equity = Math.max(enterpriseValue - netDebt, 0);
    const waccParams = {
      marketValueOfEquity: equity,
      marketValueOfDebt: Math.max(netDebt, 0),
      interestExpense: data?.interestExpense ?? ((data?.blendedRate ?? 0.12) * Math.max(netDebt, 0)),
      taxRate: data?.taxRate ?? 0.25,
      beta: data?.beta ?? 1.15,
      companySpecificRisk: data?.companySpecificRisk ?? 0.02
    };
    const { wacc } = waccEngine.calculateWACC(waccParams); // decimal, e.g. 0.12

    // Build projections inputs for AdvancedDCFModel
    const dcfInputs = {
      revenue: data?.revenue || 0,
      adjustedEBITDA: data?.adjustedEBITDA || 0,
      revenueGrowth: data?.revenueGrowth || 15, // percentage
      ebitdaMargin: data?.ebitdaMargin || ((data?.adjustedEBITDA || 0) && (data?.revenue || 0) ? (data.adjustedEBITDA / data.revenue) * 100 : 25),
      capexAsPercentOfRevenue: data?.capexAsPercentOfRevenue ?? 0.04,
      depreciationAsPercentOfRevenue: data?.depreciationAsPercentOfRevenue ?? 0.035,
      workingCapitalAsPercentOfRevenue: data?.workingCapitalAsPercentOfRevenue ?? 0.15,
      taxRate: data?.taxRate ?? 0.25
    };

    // Configure model (terminal growth as decimal)
    const dcfModel = new AdvancedDCFModel({
      projectionYears: 10,
      taxRate: dcfInputs.taxRate,
      terminalGrowthRate: (data?.terminalGrowth ?? 3) / 100,
      exitMultiple: data?.exitMultiple ?? 8.5
    });

    const result = dcfModel.calculateDCFValuation(dcfInputs, wacc);
    return result.enterpriseValue || 0;
  };

  // Legacy DCF calculation for backward compatibility
  const calculateDCFValue = (data) => {
    return calculateAdvancedDCFValue(data);
  };

  // Calculate LBO value
  const calculateLBOValue = (data) => {
    const enterpriseValue = (data?.adjustedEBITDA || 0) * (data?.ebitdaMultiple || 0);
    const equityContribution = enterpriseValue * 0.4;
    const debtFinancing = enterpriseValue * 0.6;
    const blendedRate = data?.blendedRate || 0.12;
    const exitMultiple = data?.exitMultiple || 8.5;
    const revenueGrowth = data?.revenueGrowth || 15;
    const ebitdaMargin = data?.ebitdaMargin || 25;
    
    // Project exit EBITDA
    let currentEBITDA = data?.adjustedEBITDA || 0;
    for (let year = 1; year <= 5; year++) {
      currentEBITDA = currentEBITDA * (1 + revenueGrowth / 100) * (ebitdaMargin / 100) / (data?.ebitdaMargin || 25) * 100;
    }
    
    const exitEnterpriseValue = currentEBITDA * exitMultiple;
    const exitEquityValue = exitEnterpriseValue - debtFinancing;
    
    return exitEquityValue;
  };

  // Calculate EPV value
  const calculateEPVValue = (data) => {
    const baseRevenue = data?.revenue || 0;
    const baseEBITDA = data?.adjustedEBITDA || 0;
    const wacc = data?.wacc || 12;
    
    const normalizedEBITDA = baseEBITDA * 1.1;
    const normalizedEBIT = normalizedEBITDA * 0.8;
    const maintenanceCapex = baseRevenue * 0.04;
    const earningsPower = normalizedEBIT - maintenanceCapex;
    const epv = earningsPower / (wacc / 100);
    
    const tangibleAssets = baseRevenue * 0.3;
    const excessAssets = tangibleAssets * 0.1;
    
    return epv + excessAssets;
  };

  const dcfValue = calculateDCFValue(modelData);
  const lboValue = calculateLBOValue(modelData);
  const epvValue = calculateEPVValue(modelData);

  const valuationMethods = [
    {
      method: 'EV/EBITDA Multiple',
      value: baseValuation,
      confidence: 'High',
      description: 'Based on comparable transactions'
    },
    {
      method: 'DCF Analysis',
      value: dcfValue,
      confidence: 'Medium',
      description: 'Discounted cash flow model'
    },
    {
      method: 'LBO Analysis',
      value: lboValue,
      confidence: 'Medium',
      description: 'Leveraged buyout model'
    },
    {
      method: 'EPV Model',
      value: epvValue,
      confidence: 'Low',
      description: 'Earnings power value'
    }
  ];

  const keyMetrics = [
    {
      label: 'Enterprise Value',
      value: formatCurrency(baseValuation),
      icon: 'DollarSign',
      trend: 'up',
      change: '+12.5%'
    },
    {
      label: 'Projected IRR',
      value: formatPercentage(baseIRR),
      icon: 'TrendingUp',
      trend: 'up',
      change: '+2.1%'
    },
    {
      label: 'Cash-on-Cash',
      value: `${baseCashOnCash.toFixed(1)}x`,
      icon: 'Target',
      trend: 'up',
      change: '+0.3x'
    },
    {
      label: 'Payback Period',
      value: `${basePaybackPeriod.toFixed(1)} yrs`,
      icon: 'Clock',
      trend: 'down',
      change: '-0.5 yrs'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {keyMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Icon name={metric.icon} size={20} className="text-primary" />
                <span className={`text-xs px-2 py-1 rounded-full ${
                  metric.trend === 'up' ? 'text-success bg-success/10' : 
                  metric.trend === 'down' ? 'text-destructive bg-destructive/10' : 
                  'text-muted-foreground bg-muted'
                }`}>
                  {metric.change}
                </span>
              </div>
              <div className="text-2xl font-bold text-foreground">{metric.value}</div>
              <div className="text-sm text-muted-foreground">{metric.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Valuation Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Valuation Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {valuationMethods.map((method, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div>
                  <div className="font-medium text-foreground">{method.method}</div>
                  <div className="text-sm text-muted-foreground">{method.description}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-foreground">
                    {formatCurrency(method.value)}
                  </div>
                  <div className={`text-xs px-2 py-1 rounded-full ${
                    method.confidence === 'High' ? 'text-success bg-success/10' :
                    method.confidence === 'Medium' ? 'text-warning bg-warning/10' :
                    'text-muted-foreground bg-muted'
                  }`}>
                    {method.confidence} Confidence
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scenario Comparison */}
      {scenarios.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Scenario Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-medium text-foreground">Scenario</th>
                    <th className="text-right p-3 font-medium text-foreground">Enterprise Value</th>
                    <th className="text-right p-3 font-medium text-foreground">IRR</th>
                    <th className="text-right p-3 font-medium text-foreground">Multiple</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border bg-primary/5">
                    <td className="p-3 font-medium text-foreground">Base Case</td>
                    <td className="p-3 text-right text-foreground">{formatCurrency(baseValuation)}</td>
                    <td className="p-3 text-right text-foreground">{formatPercentage(baseIRR)}</td>
                    <td className="p-3 text-right text-foreground">{modelData.exitMultiple}x</td>
                  </tr>
                  {scenarios.map((scenario, index) => (
                    <tr key={index} className="border-b border-border hover:bg-muted/30">
                      <td className="p-3 text-foreground">{scenario.name}</td>
                      <td className="p-3 text-right text-foreground">{formatCurrency(scenario.enterpriseValue)}</td>
                      <td className="p-3 text-right text-foreground">{formatPercentage(scenario.irr)}</td>
                      <td className="p-3 text-right text-foreground">{scenario.multiple}x</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ValuationResults;
