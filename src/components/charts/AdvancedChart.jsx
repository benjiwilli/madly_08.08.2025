import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  Legend as ReLegend,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart
} from 'recharts';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  TrendingUp,
  Activity,
  Target,
  Settings,
  Download
} from 'lucide-react';

const AdvancedChart = ({
  data = [],
  chartType = 'bar',
  title,
  description,
  config = {},
  className = '',
  height = 400,
  showControls = true,
  onExport,
  onConfigChange
}) => {
  const [currentChartType, setCurrentChartType] = useState(chartType);
  const [showSettings, setShowSettings] = useState(false);
  const [chartConfig, setChartConfig] = useState({
    colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'],
    showGrid: true,
    showLegend: true,
    showTooltip: true,
    showLabels: false,
    animation: true,
    theme: 'light',
    ...config
  });

  // Chart type configurations
  const chartTypes = [
    { key: 'bar', name: 'Bar Chart', icon: BarChart3, description: 'Compare values across categories' },
    { key: 'line', name: 'Line Chart', icon: LineChartIcon, description: 'Show trends over time' },
    { key: 'area', name: 'Area Chart', icon: Activity, description: 'Show cumulative trends' },
    { key: 'pie', name: 'Pie Chart', icon: PieChartIcon, description: 'Show part-to-whole relationships' },
    { key: 'scatter', name: 'Scatter Plot', icon: Target, description: 'Show correlations between variables' },
    { key: 'radar', name: 'Radar Chart', icon: TrendingUp, description: 'Compare multiple metrics' },
    { key: 'composed', name: 'Combo Chart', icon: BarChart3, description: 'Multiple chart types combined' }
  ];

  // Process data based on chart type
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    // Ensure all data points have proper structure
    return data.map((item, index) => ({
      ...item,
      id: item.id || index,
      // Ensure numeric values are properly formatted
      ...Object.keys(item).reduce((acc, key) => {
        const value = item[key];
        if (typeof value === 'number' || (typeof value === 'string' && !isNaN(parseFloat(value)))) {
          acc[key] = parseFloat(value) || 0;
        } else {
          acc[key] = value;
        }
        return acc;
      }, {})
    }));
  }, [data]);

  // Get color for data series
  const getColor = (index) => {
    return chartConfig.colors[index % chartConfig.colors.length];
  };

  // Shared, theme-aware wrappers so other charts can reuse them
  const ThemedTooltip = (props) => {
    const contentStyle = {
      background: 'hsl(var(--color-card))',
      border: '1px solid hsl(var(--color-border))',
      borderRadius: '0.5rem',
      color: 'hsl(var(--color-foreground))',
      boxShadow: 'var(--shadow-sm)',
      ...props?.contentStyle
    };
    const labelStyle = {
      color: 'hsl(var(--color-muted-foreground))',
      fontSize: 12,
      ...props?.labelStyle
    };
    const itemStyle = {
      color: 'hsl(var(--color-foreground))',
      fontSize: 12,
      ...props?.itemStyle
    };
    return <ReTooltip {...props} contentStyle={contentStyle} labelStyle={labelStyle} itemStyle={itemStyle} />;
  };

  const ThemedLegend = (props) => {
    const wrapperStyle = {
      color: 'hsl(var(--color-foreground))',
      fontSize: 12,
      ...props?.wrapperStyle
    };
    return <ReLegend {...props} wrapperStyle={wrapperStyle} />;
  };

  // Backward-compatible custom tooltip used where content is JSX
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-lg shadow-sm"
          style={{
            background: 'hsl(var(--color-card))',
            border: '1px solid hsl(var(--color-border))',
            color: 'hsl(var(--color-foreground))'
          }}
        >
          <p className="font-medium" style={{ color: 'hsl(var(--color-foreground))' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Render chart based on type
  const renderChart = () => {
    if (!processedData || processedData.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No data available</p>
          </div>
        </div>
      );
    }

    const commonProps = {
      width: '100%',
      height,
      data: processedData,
      margin: { top: 20, right: 30, left: 20, bottom: 20 }
    };

    switch (currentChartType) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
            {Object.keys(processedData[0] || {})
              .filter(key => key !== 'name' && key !== 'id' && typeof processedData[0][key] === 'number')
              .map((key, index) => (
                <Bar
                  key={key}
                  dataKey={key}
                  fill={getColor(index)}
                  radius={[4, 4, 0, 0]}
                />
              ))}
          </BarChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
            {Object.keys(processedData[0] || {})
              .filter(key => key !== 'name' && key !== 'id' && typeof processedData[0][key] === 'number')
              .map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={getColor(index)}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
            {Object.keys(processedData[0] || {})
              .filter(key => key !== 'name' && key !== 'id' && typeof processedData[0][key] === 'number')
              .map((key, index) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stackId="1"
                  stroke={getColor(index)}
                  fill={getColor(index)}
                  fillOpacity={0.6}
                />
              ))}
          </AreaChart>
        );

      case 'pie':
        const pieData = processedData.map((item, index) => ({
          name: item.name,
          value: Object.values(item).find(val => typeof val === 'number') || 0,
          fill: getColor(index)
        }));
        
        return (
          <PieChart {...commonProps}>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              outerRadius={Math.min(height * 0.3, 120)}
              dataKey="value"
              labelLine={false}
              label={chartConfig.showLabels}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
          </PieChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis dataKey="x" type="number" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis dataKey="y" type="number" tick={{ fontSize: 12, fill: '#64748b' }} />
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
            <Scatter name="Data Points" data={processedData} fill={getColor(0)} />
          </ScatterChart>
        );

      case 'radar':
        return (
          <RadarChart {...commonProps}>
            <PolarGrid />
            <PolarAngleAxis dataKey="name" />
            <PolarRadiusAxis />
            {Object.keys(processedData[0] || {})
              .filter(key => key !== 'name' && key !== 'id' && typeof processedData[0][key] === 'number')
              .map((key, index) => (
                <Radar
                  key={key}
                  name={key}
                  dataKey={key}
                  stroke={getColor(index)}
                  fill={getColor(index)}
                  fillOpacity={0.3}
                />
              ))}
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
          </RadarChart>
        );

      case 'composed':
        const numericKeys = Object.keys(processedData[0] || {})
          .filter(key => key !== 'name' && key !== 'id' && typeof processedData[0][key] === 'number');
        
        return (
          <ComposedChart {...commonProps}>
            {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {chartConfig.showTooltip && <ThemedTooltip content={<CustomTooltip />} />}
            {chartConfig.showLegend && <ThemedLegend />}
            {numericKeys.slice(0, 2).map((key, index) => (
              <Bar key={key} dataKey={key} fill={getColor(index)} />
            ))}
            {numericKeys.slice(2).map((key, index) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={getColor(index + 2)}
                strokeWidth={2}
              />
            ))}
          </ComposedChart>
        );

      default:
        return renderChart();
    }
  };

  const handleChartTypeChange = (newType) => {
    setCurrentChartType(newType);
    onConfigChange?.({ ...chartConfig, chartType: newType });
  };

  const handleConfigUpdate = (updates) => {
    const newConfig = { ...chartConfig, ...updates };
    setChartConfig(newConfig);
    onConfigChange?.(newConfig);
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            {title && <CardTitle className="text-lg">{title}</CardTitle>}
            {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
          </div>
          
          {showControls && (
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="w-4 h-4" />
              </Button>
              
              {onExport && (
                <Button variant="outline" size="sm" onClick={onExport}>
                  <Download className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}
        </div>

        {showControls && (
          <div className="flex flex-wrap gap-2 mt-4">
            {chartTypes.map((type) => {
              const IconComponent = type.icon;
              return (
                <Button
                  key={type.key}
                  variant={currentChartType === type.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleChartTypeChange(type.key)}
                  className="flex items-center space-x-1"
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="hidden sm:inline">{type.name}</span>
                </Button>
              );
            })}
          </div>
        )}

        {showSettings && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={chartConfig.showGrid}
                  onChange={(e) => handleConfigUpdate({ showGrid: e.target.checked })}
                />
                <span className="text-sm">Show Grid</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={chartConfig.showLegend}
                  onChange={(e) => handleConfigUpdate({ showLegend: e.target.checked })}
                />
                <span className="text-sm">Show Legend</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={chartConfig.showTooltip}
                  onChange={(e) => handleConfigUpdate({ showTooltip: e.target.checked })}
                />
                <span className="text-sm">Show Tooltip</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={chartConfig.showLabels}
                  onChange={(e) => handleConfigUpdate({ showLabels: e.target.checked })}
                />
                <span className="text-sm">Show Labels</span>
              </label>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          {renderChart()}
        </ResponsiveContainer>
        
        {processedData && processedData.length > 0 && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
            <span>{processedData.length} data points</span>
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdvancedChart;
