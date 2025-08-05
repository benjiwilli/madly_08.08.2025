import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart,
  BarChart,
  AreaChart,
  ScatterChart,
  Line,
  Bar,
  Area,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ReferenceArea,
  Cell,
  Treemap,
  Sankey
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3,
  PieChart,
  Activity,
  Target,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

// Waterfall Chart Component
const WaterfallChart = ({ 
  data, 
  width = '100%', 
  height = 400,
  colors = {
    positive: '#10B981',
    negative: '#EF4444',
    total: '#3B82F6',
    neutral: '#6B7280'
  }
}) => {
  const processedData = useMemo(() => {
    let cumulative = 0;
    let cumulativeBase = 0;
    
    return data.map((item, index) => {
      const value = Number(item.value) || 0;
      const isTotal = item.isTotal || false;
      const isPositive = value > 0;
      
      if (isTotal) {
        const result = {
          ...item,
          value: cumulative,
          base: 0,
          height: cumulative,
          color: colors.total,
          cumulative
        };
        return result;
      } else {
        const result = {
          ...item,
          value: Math.abs(value),
          base: isPositive ? cumulative : cumulative + value,
          height: Math.abs(value),
          color: isPositive ? colors.positive : colors.negative,
          cumulative: cumulative + value,
          originalValue: value
        };
        cumulative += value;
        return result;
      }
    });
  }, [data, colors]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{label}</p>
          <p className="text-sm">
            <span className="text-muted-foreground">Change: </span>
            <span style={{ color: data.color }}>
              {data.isTotal ? 
                `$${data.cumulative.toLocaleString()}` : 
                `${data.originalValue >= 0 ? '+' : ''}$${data.originalValue.toLocaleString()}`
              }
            </span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">Total: </span>
            <span className="text-foreground">${data.cumulative.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomBar = (props) => {
    const { payload, x, y, width, height } = props;
    const { color, isTotal } = payload;
    
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={color}
        stroke={color}
        strokeWidth={isTotal ? 2 : 0}
        strokeDasharray={isTotal ? '5,5' : '0'}
        opacity={0.8}
      />
    );
  };

  return (
    <ResponsiveContainer width={width} height={height}>
      <ComposedChart data={processedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Bar 
          dataKey="height" 
          stackId="stack"
          shape={<CustomBar />}
        />
        <Bar 
          dataKey="base" 
          stackId="stack"
          fill="transparent"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

// Bridge Chart Component (showing transitions between periods)
const BridgeChart = ({ 
  data, 
  width = '100%', 
  height = 400,
  startValue = 0,
  endValue = 0 
}) => {
  const processedData = useMemo(() => {
    let runningTotal = startValue;
    
    return data.map((item, index) => {
      const value = Number(item.value) || 0;
      const start = runningTotal;
      runningTotal += value;
      
      return {
        ...item,
        start,
        end: runningTotal,
        value: Math.abs(value),
        change: value,
        isPositive: value >= 0,
        x: index + 1
      };
    });
  }, [data, startValue]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{data.name}</p>
          <p className="text-sm">
            <span className="text-muted-foreground">Impact: </span>
            <span className={data.isPositive ? 'text-emerald-600' : 'text-rose-600'}>
              {data.isPositive ? '+' : ''}${data.change.toLocaleString()}
            </span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">From: </span>
            <span className="text-foreground">${data.start.toLocaleString()}</span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">To: </span>
            <span className="text-foreground">${data.end.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width={width} height={height}>
      <ComposedChart data={processedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        
        {/* Connection lines */}
        {processedData.map((item, index) => (
          <ReferenceLine
            key={`line-${index}`}
            segment={[
              { x: index + 0.8, y: index > 0 ? processedData[index - 1].end : startValue },
              { x: index + 1.2, y: item.start }
            ]}
            stroke="#94A3B8"
            strokeDasharray="2,2"
          />
        ))}
        
        <Bar 
          dataKey="value" 
          fill={(entry) => entry.isPositive ? '#10B981' : '#EF4444'}
        >
          {processedData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.isPositive ? '#10B981' : '#EF4444'} />
          ))}
        </Bar>
      </ComposedChart>
    </ResponsiveContainer>
  );
};

// Tornado Chart (Sensitivity Analysis)
const TornadoChart = ({ 
  data, 
  width = '100%', 
  height = 400,
  baseValue = 0 
}) => {
  const processedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      low: baseValue + (Number(item.low) || 0),
      high: baseValue + (Number(item.high) || 0),
      range: Math.abs((Number(item.high) || 0) - (Number(item.low) || 0))
    })).sort((a, b) => b.range - a.range);
  }, [data, baseValue]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{data.name}</p>
          <p className="text-sm">
            <span className="text-muted-foreground">Low: </span>
            <span className="text-rose-600">${data.low.toLocaleString()}</span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">High: </span>
            <span className="text-emerald-600">${data.high.toLocaleString()}</span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">Range: </span>
            <span className="text-foreground">${data.range.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width={width} height={height}>
      <ComposedChart
        data={processedData}
        layout="horizontal"
        margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis type="number" />
        <YAxis type="category" dataKey="name" width={80} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine x={baseValue} stroke="#374151" strokeWidth={2} />
        
        <Bar 
          dataKey="low" 
          fill="#EF4444" 
          opacity={0.8}
          name="Downside"
        />
        <Bar 
          dataKey="high" 
          fill="#10B981" 
          opacity={0.8}
          name="Upside"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

// Risk-Return Scatter Plot
const RiskReturnChart = ({ 
  data, 
  width = '100%', 
  height = 400,
  xAxisLabel = 'Risk (Volatility %)',
  yAxisLabel = 'Return (%)'
}) => {
  const [selectedDeal, setSelectedDeal] = useState(null);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{data.name}</p>
          <p className="text-sm">
            <span className="text-muted-foreground">Return: </span>
            <span className="text-foreground">{data.return}%</span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">Risk: </span>
            <span className="text-foreground">{data.risk}%</span>
          </p>
          {data.size && (
            <p className="text-sm">
              <span className="text-muted-foreground">Size: </span>
              <span className="text-foreground">${data.size.toLocaleString()}</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomDot = (props) => {
    const { cx, cy, payload } = props;
    const size = payload.size ? Math.sqrt(payload.size / 1000000) * 2 + 4 : 8;
    const isSelected = selectedDeal?.name === payload.name;
    
    return (
      <circle
        cx={cx}
        cy={cy}
        r={size}
        fill={payload.color || '#3B82F6'}
        stroke={isSelected ? '#1D4ED8' : 'white'}
        strokeWidth={isSelected ? 3 : 1}
        opacity={0.8}
        className="cursor-pointer"
        onClick={() => setSelectedDeal(payload)}
      />
    );
  };

  return (
    <div>
      <ResponsiveContainer width={width} height={height}>
        <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis 
            type="number" 
            dataKey="risk" 
            name={xAxisLabel}
            label={{ value: xAxisLabel, position: 'insideBottom', offset: -10 }}
          />
          <YAxis 
            type="number" 
            dataKey="return" 
            name={yAxisLabel}
            label={{ value: yAxisLabel, angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Scatter 
            data={data} 
            shape={<CustomDot />}
          />
        </ScatterChart>
      </ResponsiveContainer>
      
      {selectedDeal && (
        <div className="mt-4 p-3 bg-muted/20 rounded-lg">
          <h4 className="font-medium text-foreground mb-2">Selected Deal: {selectedDeal.name}</h4>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Return: </span>
              <span className="text-foreground font-medium">{selectedDeal.return}%</span>
            </div>
            <div>
              <span className="text-muted-foreground">Risk: </span>
              <span className="text-foreground font-medium">{selectedDeal.risk}%</span>
            </div>
            {selectedDeal.size && (
              <div>
                <span className="text-muted-foreground">Size: </span>
                <span className="text-foreground font-medium">${selectedDeal.size.toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Value Creation Chart (showing sources of value creation)
const ValueCreationChart = ({ 
  data, 
  width = '100%', 
  height = 400,
  showCumulative = true 
}) => {
  const processedData = useMemo(() => {
    let cumulative = 0;
    return data.map(item => {
      const value = Number(item.value) || 0;
      cumulative += value;
      return {
        ...item,
        value,
        cumulative,
        isPositive: value >= 0
      };
    });
  }, [data]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{label}</p>
          <p className="text-sm">
            <span className="text-muted-foreground">Value Created: </span>
            <span className={data.isPositive ? 'text-emerald-600' : 'text-rose-600'}>
              {data.isPositive ? '+' : ''}${data.value.toLocaleString()}
            </span>
          </p>
          {showCumulative && (
            <p className="text-sm">
              <span className="text-muted-foreground">Cumulative: </span>
              <span className="text-foreground">${data.cumulative.toLocaleString()}</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width={width} height={height}>
      <ComposedChart data={processedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="name" />
        <YAxis yAxisId="bar" />
        {showCumulative && <YAxis yAxisId="line" orientation="right" />}
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        <Bar 
          yAxisId="bar"
          dataKey="value" 
          name="Value Created"
        >
          {processedData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.isPositive ? '#10B981' : '#EF4444'} />
          ))}
        </Bar>
        
        {showCumulative && (
          <Line 
            yAxisId="line"
            type="monotone" 
            dataKey="cumulative" 
            stroke="#3B82F6" 
            strokeWidth={3}
            name="Cumulative Value"
            dot={{ r: 4 }}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
};

// Financial Performance Dashboard
const FinancialPerformanceDashboard = ({ 
  kpiData, 
  performanceData, 
  portfolioData 
}) => {
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  const kpiCards = [
    {
      title: 'Portfolio Value',
      value: '$124.5M',
      change: '+12.3%',
      trend: 'up',
      icon: DollarSign,
      color: 'emerald'
    },
    {
      title: 'Average IRR',
      value: '24.8%',
      change: '+2.1%',
      trend: 'up',
      icon: TrendingUp,
      color: 'blue'
    },
    {
      title: 'Active Deals',
      value: '18',
      change: '+3',
      trend: 'up',
      icon: Target,
      color: 'purple'
    },
    {
      title: 'EBITDA Multiple',
      value: '8.2x',
      change: '-0.3x',
      trend: 'down',
      icon: BarChart3,
      color: 'amber'
    }
  ];

  const KPICard = ({ kpi }) => {
    const IconComponent = kpi.icon;
    const TrendIcon = kpi.trend === 'up' ? ArrowUpRight : ArrowDownRight;
    
    return (
      <Card className="relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br from-${kpi.color}-50 to-${kpi.color}-100 opacity-50`} />
        <CardContent className="p-6 relative">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 bg-${kpi.color}-100 rounded-full`}>
              <IconComponent className={`w-6 h-6 text-${kpi.color}-600`} />
            </div>
            <Badge 
              variant={kpi.trend === 'up' ? 'default' : 'destructive'}
              className="flex items-center space-x-1"
            >
              <TrendIcon className="w-3 h-3" />
              <span>{kpi.change}</span>
            </Badge>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">{kpi.title}</h3>
            <p className="text-3xl font-bold text-foreground">{kpi.value}</p>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => (
          <KPICard key={index} kpi={kpi} />
        ))}
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deal Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={portfolioData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="stage" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10B981" />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Export all components
export {
  WaterfallChart as default,
  WaterfallChart,
  BridgeChart,
  TornadoChart,
  RiskReturnChart,
  ValueCreationChart,
  FinancialPerformanceDashboard
};