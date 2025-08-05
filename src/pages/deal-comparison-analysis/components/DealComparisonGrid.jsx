import React from 'react';
import Icon from '../../../components/AppIcon';

const DealComparisonGrid = ({ deals, viewMode }) => {
  const getMetricColor = (value, benchmark) => {
    if (value > benchmark * 1.1) return 'text-success';
    if (value < benchmark * 0.9) return 'text-destructive';
    return 'text-foreground';
  };

  const fmt = {
    currency: (value) => new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })?.format(Number(value || 0)),
    percent: (value) => `${(Number(value || 0) * 100)?.toFixed(1)}%`,
    multiple: (value) => `${Number(value || 0)?.toFixed(1)}x`,
    integer: (value) => Number(value || 0).toLocaleString()
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })?.format(value);
  };

  const formatPercentage = (value) => {
    return `${(value * 100)?.toFixed(1)}%`;
  };

  const formatMultiple = (value) => {
    return `${value?.toFixed(1)}x`;
  };

  // Prefer KPI values if present (scenario-adjusted), otherwise fall back to raw fields
  const getDealField = (deal, kpiKey, rawKey) => {
    if (deal?.[kpiKey] !== undefined && deal?.[kpiKey] !== null) return deal[kpiKey];
    return deal?.[rawKey];
  };

  const renderExecutiveSummary = () => (
    <div className="grid grid-cols-1 gap-6">
      {/* Key Metrics Row */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="bg-muted px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Key Investment Metrics</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 font-medium text-muted-foreground w-48">Metric</th>
                {deals?.map((deal) => (
                  <th key={deal?.id} className="text-center p-4 font-medium text-foreground min-w-48">
                    {deal?.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Enterprise Value</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center text-foreground font-semibold">
                    {fmt.currency(getDealField(deal, 'kpiEnterpriseValue', 'enterpriseValue'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">TTM EBITDA</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center text-foreground">
                    {fmt.currency(getDealField(deal, 'kpiTtmEbitda', 'ttmEbitda'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">EV/EBITDA Multiple</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className={`p-4 text-center font-semibold ${getMetricColor(deal?.evEbitdaMultiple, 8.5)}`}>
                    {fmt.multiple(getDealField(deal, 'kpiEvEbitda', 'evEbitdaMultiple'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Projected IRR</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className={`p-4 text-center font-semibold ${getMetricColor(deal?.projectedIrr, 0.25)}`}>
                    {fmt.percent(getDealField(deal, 'kpiProjectedIrr', 'projectedIrr'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Revenue Growth</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className={`p-4 text-center ${getMetricColor(deal?.revenueGrowth, 0.15)}`}>
                    {fmt.percent(getDealField(deal, 'kpiRevenueGrowth', 'revenueGrowth'))}
                  </td>
                ))}
              </tr>
              
              <tr className="hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Risk Score</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        deal?.riskScore <= 3 ? 'bg-success' : 
                        deal?.riskScore <= 6 ? 'bg-warning' : 'bg-destructive'
                      }`} />
                      <span className="text-foreground">{deal?.riskScore}/10</span>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Investment Thesis */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="bg-muted px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Investment Thesis Summary</h3>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-1 gap-4">
            {deals?.map((deal) => (
              <div key={deal?.id} className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-foreground">{deal?.name}</h4>
                  <div className="flex items-center space-x-2">
                    <Icon 
                      name={deal?.recommendation === 'strong_buy' ? 'TrendingUp' : 
                            deal?.recommendation === 'buy' ? 'ArrowUp' : 
                            deal?.recommendation === 'hold' ? 'Minus' : 'ArrowDown'} 
                      size={16} 
                      className={
                        deal?.recommendation === 'strong_buy' ? 'text-success' :
                        deal?.recommendation === 'buy' ? 'text-accent' :
                        deal?.recommendation === 'hold' ? 'text-warning' : 'text-destructive'
                      }
                    />
                    <span className={`text-sm font-medium ${
                      deal?.recommendation === 'strong_buy' ? 'text-success' :
                      deal?.recommendation === 'buy' ? 'text-accent' :
                      deal?.recommendation === 'hold' ? 'text-warning' : 'text-destructive'
                    }`}>
                      {deal?.recommendation?.replace('_', ' ')?.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">{deal?.investmentThesis}</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h5 className="text-xs font-medium text-foreground mb-2">Key Strengths</h5>
                    <ul className="space-y-1">
                      {deal?.keyStrengths?.map((strength, index) => (
                        <li key={index} className="text-xs text-muted-foreground flex items-start space-x-2">
                          <Icon name="Check" size={12} className="text-success mt-0.5 flex-shrink-0" />
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h5 className="text-xs font-medium text-foreground mb-2">Key Risks</h5>
                    <ul className="space-y-1">
                      {deal?.keyRisks?.map((risk, index) => (
                        <li key={index} className="text-xs text-muted-foreground flex items-start space-x-2">
                          <Icon name="AlertTriangle" size={12} className="text-warning mt-0.5 flex-shrink-0" />
                          <span>{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDetailedAnalysis = () => (
    <div className="grid grid-cols-1 gap-6">
      {/* Financial Performance */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="bg-muted px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Financial Performance Analysis</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 font-medium text-muted-foreground w-48">Metric</th>
                {deals?.map((deal) => (
                  <th key={deal?.id} className="text-center p-4 font-medium text-foreground min-w-48">
                    {deal?.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">TTM Revenue</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center text-foreground">
                    {fmt.currency(getDealField(deal, 'kpiTtmRevenue', 'ttmRevenue'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">EBITDA Margin</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className={`p-4 text-center ${getMetricColor(deal?.ebitdaMargin, 0.20)}`}>
                    {fmt.percent(getDealField(deal, 'kpiEbitdaMargin', 'ebitdaMargin'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Patient Volume (Annual)</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center text-foreground">
                    {fmt.integer(getDealField(deal, 'patientVolume', 'patientVolume'))}
                  </td>
                ))}
              </tr>
              
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Avg. Revenue per Patient</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center text-foreground">
                    {fmt.currency(getDealField(deal, 'kpiAvgRevPerPatient', 'avgRevenuePerPatient'))}
                  </td>
                ))}
              </tr>
              
              <tr className="hover:bg-muted/50">
                <td className="p-4 font-medium text-foreground">Location Count</td>
                {deals?.map((deal) => (
                  <td key={deal?.id} className="p-4 text-center text-foreground">
                    {deal?.locationCount}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Service Mix Analysis */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="bg-muted px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Service Mix & Revenue Breakdown</h3>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-1 gap-4">
            {deals?.map((deal) => (
              <div key={deal?.id} className="border border-border rounded-lg p-4">
                <h4 className="font-semibold text-foreground mb-4">{deal?.name}</h4>
                
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Icon name="Syringe" size={24} className="text-primary" />
                    </div>
                    <div className="text-sm font-medium text-foreground">Injectables</div>
                    <div className="text-lg font-semibold text-foreground">{formatPercentage(deal?.serviceMix?.injectables)}</div>
                    <div className="text-xs text-muted-foreground">{formatCurrency(deal?.ttmRevenue * deal?.serviceMix?.injectables)}</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Icon name="Zap" size={24} className="text-accent" />
                    </div>
                    <div className="text-sm font-medium text-foreground">Devices</div>
                    <div className="text-lg font-semibold text-foreground">{formatPercentage(deal?.serviceMix?.devices)}</div>
                    <div className="text-xs text-muted-foreground">{formatCurrency(deal?.ttmRevenue * deal?.serviceMix?.devices)}</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Icon name="Heart" size={24} className="text-success" />
                    </div>
                    <div className="text-sm font-medium text-foreground">Wellness</div>
                    <div className="text-lg font-semibold text-foreground">{formatPercentage(deal?.serviceMix?.wellness)}</div>
                    <div className="text-xs text-muted-foreground">{formatCurrency(deal?.ttmRevenue * deal?.serviceMix?.wellness)}</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Icon name="ShoppingBag" size={24} className="text-warning" />
                    </div>
                    <div className="text-sm font-medium text-foreground">Retail</div>
                    <div className="text-lg font-semibold text-foreground">{formatPercentage(deal?.serviceMix?.retail)}</div>
                    <div className="text-xs text-muted-foreground">{formatCurrency(deal?.ttmRevenue * deal?.serviceMix?.retail)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-background min-h-screen">
      {viewMode === 'executive' && renderExecutiveSummary()}
      {viewMode === 'detailed' && renderDetailedAnalysis()}
      {(viewMode === 'financial' || viewMode === 'metrics') && renderExecutiveSummary()}
    </div>
  );
};

export default DealComparisonGrid;
