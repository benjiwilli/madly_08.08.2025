import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SensitivityAnalysisPanel = ({ selectedDeals }) => {
  const [activeVariable, setActiveVariable] = useState('revenue_growth');
  const [selectedDeal, setSelectedDeal] = useState(selectedDeals?.[0]?.id);

  const sensitivityVariables = [
    { id: 'revenue_growth', label: 'Revenue Growth', icon: 'TrendingUp', unit: '%' },
    { id: 'ebitda_margin', label: 'EBITDA Margin', icon: 'BarChart3', unit: '%' },
    { id: 'exit_multiple', label: 'Exit Multiple', icon: 'Target', unit: 'x' },
    { id: 'wacc', label: 'WACC', icon: 'Percent', unit: '%' },
    { id: 'patient_volume', label: 'Patient Volume', icon: 'Users', unit: '%' },
    { id: 'avg_ticket', label: 'Avg Ticket Size', icon: 'DollarSign', unit: '%' }
  ];

  // Mock sensitivity data
  const generateSensitivityData = (dealId, variable) => {
    const baseIRR = selectedDeals?.find(d => d?.id === dealId)?.projectedIrr || 0.25;
    const scenarios = [
      { scenario: '-20%', value: baseIRR - 0.08, impact: -0.08 },
      { scenario: '-10%', value: baseIRR - 0.04, impact: -0.04 },
      { scenario: 'Base', value: baseIRR, impact: 0 },
      { scenario: '+10%', value: baseIRR + 0.04, impact: 0.04 },
      { scenario: '+20%', value: baseIRR + 0.08, impact: 0.08 }
    ];
    
    return scenarios;
  };

  const tornadoData = sensitivityVariables?.map(variable => {
    const baseIRR = selectedDeals?.find(d => d?.id === selectedDeal)?.projectedIrr || 0.25;
    const impact = Math.random() * 0.1 - 0.05; // Random impact for demo
    
    return {
      variable: variable?.label,
      downside: baseIRR - Math.abs(impact),
      upside: baseIRR + Math.abs(impact),
      impact: Math.abs(impact)
    };
  })?.sort((a, b) => b?.impact - a?.impact);

  const currentDeal = selectedDeals?.find(d => d?.id === selectedDeal);
  const sensitivityData = generateSensitivityData(selectedDeal, activeVariable);

  const formatPercentage = (value) => `${(value * 100)?.toFixed(1)}%`;

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Sensitivity Analysis</h3>
          
          <div className="flex items-center space-x-3">
            <select
              value={selectedDeal}
              onChange={(e) => setSelectedDeal(e?.target?.value)}
              className="px-3 py-2 border border-border rounded-md text-sm bg-input text-foreground"
            >
              {selectedDeals?.map(deal => (
                <option key={deal?.id} value={deal?.id}>{deal?.name}</option>
              ))}
            </select>
            
            <Button
              variant="outline"
              size="sm"
              iconName="Download"
              iconPosition="left"
              iconSize={16}
            >
              Export
            </Button>
          </div>
        </div>

        {/* Variable Selector */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {sensitivityVariables?.map(variable => (
            <button
              key={variable?.id}
              onClick={() => setActiveVariable(variable?.id)}
              className={`p-3 rounded-lg border text-center transition-smooth ${
                activeVariable === variable?.id
                  ? 'border-primary bg-primary/5 text-primary' :'border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon name={variable?.icon} size={20} className="mx-auto mb-1" />
              <div className="text-xs font-medium">{variable?.label}</div>
            </button>
          ))}
        </div>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tornado Chart */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Impact Analysis (Tornado Chart)</h4>
            
            <div className="space-y-3">
              {tornadoData?.map((item, index) => (
                <div key={index} className="relative">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-foreground font-medium">{item?.variable}</span>
                    <span className="text-muted-foreground">
                      {formatPercentage(item?.impact)} impact
                    </span>
                  </div>
                  
                  <div className="relative h-8 bg-muted rounded">
                    {/* Base line */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-foreground opacity-30" />
                    
                    {/* Downside bar */}
                    <div
                      className="absolute top-1 bottom-1 bg-destructive/70 rounded-l"
                      style={{
                        right: '50%',
                        width: `${(item?.impact / 0.1) * 50}%`
                      }}
                    />
                    
                    {/* Upside bar */}
                    <div
                      className="absolute top-1 bottom-1 bg-success/70 rounded-r"
                      style={{
                        left: '50%',
                        width: `${(item?.impact / 0.1) * 50}%`
                      }}
                    />
                    
                    {/* Values */}
                    <div className="absolute inset-0 flex items-center justify-between px-2 text-xs font-medium">
                      <span className="text-destructive">{formatPercentage(item?.downside)}</span>
                      <span className="text-success">{formatPercentage(item?.upside)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scenario Analysis */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {sensitivityVariables?.find(v => v?.id === activeVariable)?.label} Scenarios
            </h4>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sensitivityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis 
                    dataKey="scenario" 
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                    tickFormatter={formatPercentage}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-popover)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '6px'
                    }}
                    formatter={(value) => [formatPercentage(value), 'IRR']}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="var(--color-primary)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Scenario Summary */}
            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-destructive/10 rounded-lg">
                <div className="text-sm text-muted-foreground">Downside (-20%)</div>
                <div className="text-lg font-semibold text-destructive">
                  {formatPercentage(sensitivityData?.[0]?.value)}
                </div>
              </div>
              
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Base Case</div>
                <div className="text-lg font-semibold text-foreground">
                  {formatPercentage(sensitivityData?.[2]?.value)}
                </div>
              </div>
              
              <div className="p-3 bg-success/10 rounded-lg">
                <div className="text-sm text-muted-foreground">Upside (+20%)</div>
                <div className="text-lg font-semibold text-success">
                  {formatPercentage(sensitivityData?.[4]?.value)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Insights */}
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h5 className="font-semibold text-foreground mb-2">Key Insights</h5>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li className="flex items-start space-x-2">
              <Icon name="ArrowRight" size={14} className="mt-0.5 flex-shrink-0" />
              <span>Revenue growth has the highest impact on deal returns with ±8% IRR sensitivity</span>
            </li>
            <li className="flex items-start space-x-2">
              <Icon name="ArrowRight" size={14} className="mt-0.5 flex-shrink-0" />
              <span>EBITDA margin improvements show strong correlation with value creation</span>
            </li>
            <li className="flex items-start space-x-2">
              <Icon name="ArrowRight" size={14} className="mt-0.5 flex-shrink-0" />
              <span>Exit multiple assumptions require careful market analysis and timing consideration</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SensitivityAnalysisPanel;