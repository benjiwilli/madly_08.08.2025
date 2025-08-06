import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  LineChart as LineChartIcon, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  Settings, 
  Download,
  Eye
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Scatter,
  ScatterChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LabelList
} from 'recharts';

/**
 * Advanced Charting Component for Financial Model Builder
 * Provides comprehensive charting capabilities with real-time updates
 */
const AdvancedCharting = ({ 
  data = {}, 
  selectedRange = null, 
  onChartCreate, 
  onChartUpdate,
  modelName = 'Financial Model'
}) => {
  const [charts, setCharts] = useState([]);
  const [activeChart, setActiveChart] = useState(null);
  const [chartConfig, setChartConfig] = useState({
    type: 'line',
    title: '',
    xAxis: '',
    yAxis: [],
    dataSource: 'current_model',
    colorScheme: 'default',
    showLegend: true,
    showGrid: true,
    animations: true,
    responsive: true
  });
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Chart type options
  const chartTypes = [
    { id: 'line', name: 'Line Chart', icon: LineChartIcon, description: 'Perfect for time series and trends' },
    { id: 'area', name: 'Area Chart', icon: LineChartIcon, description: 'Emphasize magnitude over time' },
    { id: 'bar', name: 'Bar Chart', icon: BarChart3, description: 'Compare discrete categories' },
    { id: 'column', name: 'Column Chart', icon: BarChart3, description: 'Vertical bar comparison' },
    { id: 'pie', name: 'Pie Chart', icon: PieChartIcon, description: 'Show composition and percentages' },
    { id: 'scatter', name: 'Scatter Plot', icon: TrendingUp, description: 'Explore correlations' },
    { id: 'combo', name: 'Combo Chart', icon: BarChart3, description: 'Multiple chart types combined' },
    { id: 'waterfall', name: 'Waterfall Chart', icon: BarChart3, description: 'Show cumulative effects' },
    { id: 'radar', name: 'Radar Chart', icon: TrendingUp, description: 'Multi-dimensional comparisons' },
    { id: 'treemap', name: 'Treemap', icon: PieChartIcon, description: 'Hierarchical data visualization' },
    { id: 'funnel', name: 'Funnel Chart', icon: TrendingUp, description: 'Process flow visualization' }
  ];

  // Color schemes
  const colorSchemes = {
    default: ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4', '#F97316'],
    professional: ['#1E40AF', '#DC2626', '#059669', '#D97706', '#7C3AED', '#0891B2', '#EA580C'],
    muted: ['#6B7280', '#9CA3AF', '#D1D5DB', '#E5E7EB', '#F3F4F6', '#F9FAFB', '#374151'],
    vibrant: ['#EC4899', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#3B82F6'],
    monochrome: ['#000000', '#374151', '#6B7280', '#9CA3AF', '#D1D5DB', '#E5E7EB', '#F3F4F6']
  };

  // Sample financial data for demonstration
  const sampleData = useMemo(() => ({
    revenue_forecast: [
      { period: '2024', actual: 12500, projected: 12500, budget: 12000 },
      { period: '2025', actual: null, projected: 15600, budget: 15000 },
      { period: '2026', actual: null, projected: 19500, budget: 18500 },
      { period: '2027', actual: null, projected: 24400, budget: 23000 },
      { period: '2028', actual: null, projected: 30500, budget: 28500 }
    ],
    profitability_metrics: [
      { metric: 'Gross Margin', value: 68, target: 70, industry: 65 },
      { metric: 'EBITDA Margin', value: 22, target: 25, industry: 20 },
      { metric: 'Net Margin', value: 15, target: 18, industry: 12 },
      { metric: 'ROE', value: 18, target: 20, industry: 15 },
      { metric: 'ROIC', value: 14, target: 16, industry: 12 }
    ],
    cash_flow_waterfall: [
      { category: 'Starting Cash', value: 5200, cumulative: 5200 },
      { category: 'Operating CF', value: 8500, cumulative: 13700 },
      { category: 'Investing CF', value: -3200, cumulative: 10500 },
      { category: 'Financing CF', value: -1800, cumulative: 8700 },
      { category: 'Ending Cash', value: 0, cumulative: 8700 }
    ],
    valuation_components: [
      { name: 'DCF Value', value: 85000, percentage: 45 },
      { name: 'Asset Value', value: 35000, percentage: 18 },
      { name: 'Market Premium', value: 25000, percentage: 13 },
      { name: 'Synergies', value: 20000, percentage: 11 },
      { name: 'Other', value: 25000, percentage: 13 }
    ],
    sensitivity_analysis: [
      { growth: 0.10, multiple: 8, value: 75000 },
      { growth: 0.10, multiple: 9, value: 84000 },
      { growth: 0.10, multiple: 10, value: 93000 },
      { growth: 0.15, multiple: 8, value: 82000 },
      { growth: 0.15, multiple: 9, value: 92000 },
      { growth: 0.15, multiple: 10, value: 102000 },
      { growth: 0.20, multiple: 8, value: 89000 },
      { growth: 0.20, multiple: 9, value: 100000 },
      { growth: 0.20, multiple: 10, value: 111000 }
    ]
  }), []);

  // Process selected range data for charting
  const processSelectedRangeData = useMemo(() => {
    if (!selectedRange || !data) return null;
    
    // Extract data from selected range
    const rangeData = [];
    const { startRow, endRow, startCol, endCol } = selectedRange;
    
    // Get headers from first row
    const headers = [];
    for (let col = startCol; col <= endCol; col++) {
      const cellKey = `${String.fromCharCode(65 + col)}${startRow}`;
      headers.push(data[cellKey]?.value || `Column ${col + 1}`);
    }
    
    // Get data rows
    for (let row = startRow + 1; row <= endRow; row++) {
      const rowData = {};
      for (let col = startCol; col <= endCol; col++) {
        const cellKey = `${String.fromCharCode(65 + col)}${row}`;
        const value = data[cellKey]?.value;
        const header = headers[col - startCol];
        
        if (col === startCol) {
          rowData.label = value || `Row ${row}`;
        } else {
          rowData[header] = typeof value === 'number' ? value : parseFloat(value) || 0;
        }
      }
      rangeData.push(rowData);
    }
    
    return {
      data: rangeData,
      headers: headers.slice(1), // Exclude label column
      title: `Chart from ${String.fromCharCode(65 + startCol)}${startRow}:${String.fromCharCode(65 + endCol)}${endRow}`
    };
  }, [selectedRange, data]);

  // Chart rendering functions
  const renderChart = (chartData, config) => {
    const colors = colorSchemes[config.colorScheme] || colorSchemes.default;
    const chartProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (config.type) {
      case 'line':
        return (
          <LineChart {...chartProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={config.xAxis || 'label'} />
            <YAxis />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.yAxis.map((yKey, index) => (
              <Line
                key={yKey}
                type="monotone"
                dataKey={yKey}
                stroke={colors[index % colors.length]}
                strokeWidth={2}
                dot={{ r: 4 }}
                animationDuration={config.animations ? 1000 : 0}
              />
            ))}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...chartProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={config.xAxis || 'label'} />
            <YAxis />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.yAxis.map((yKey, index) => (
              <Area
                key={yKey}
                type="monotone"
                dataKey={yKey}
                stackId="1"
                stroke={colors[index % colors.length]}
                fill={colors[index % colors.length]}
                fillOpacity={0.7}
                animationDuration={config.animations ? 1000 : 0}
              />
            ))}
          </AreaChart>
        );

      case 'bar':
        return (
          <BarChart {...chartProps} layout="horizontal">
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis type="number" />
            <YAxis dataKey={config.xAxis || 'label'} type="category" />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.yAxis.map((yKey, index) => (
              <Bar
                key={yKey}
                dataKey={yKey}
                fill={colors[index % colors.length]}
                animationDuration={config.animations ? 1000 : 0}
              />
            ))}
          </BarChart>
        );

      case 'column':
        return (
          <BarChart {...chartProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={config.xAxis || 'label'} />
            <YAxis />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.yAxis.map((yKey, index) => (
              <Bar
                key={yKey}
                dataKey={yKey}
                fill={colors[index % colors.length]}
                animationDuration={config.animations ? 1000 : 0}
              />
            ))}
          </BarChart>
        );

      case 'pie': {
        const pieData = chartData.map((item, index) => ({
          name: item[config.xAxis || 'label'],
          value: item[config.yAxis[0]] || 0,
          fill: colors[index % colors.length]
        }));
        
        return (
          <PieChart {...chartProps}>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="value"
              animationDuration={config.animations ? 1000 : 0}
            >
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
              <LabelList dataKey="name" position="outside" />
            </Pie>
            <Tooltip />
            {config.showLegend && <Legend />}
          </PieChart>
        );
      }

      case 'scatter':
        return (
          <ScatterChart {...chartProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={config.yAxis[0]} type="number" />
            <YAxis dataKey={config.yAxis[1]} type="number" />
            <Tooltip />
            <Scatter
              data={chartData}
              fill={colors[0]}
              animationDuration={config.animations ? 1000 : 0}
            />
          </ScatterChart>
        );

      case 'combo':
        return (
          <ComposedChart {...chartProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={config.xAxis || 'label'} />
            <YAxis />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.yAxis.slice(0, -1).map((yKey, index) => (
              <Bar
                key={yKey}
                dataKey={yKey}
                fill={colors[index % colors.length]}
                animationDuration={config.animations ? 1000 : 0}
              />
            ))}
            {config.yAxis.length > 0 && (
              <Line
                type="monotone"
                dataKey={config.yAxis[config.yAxis.length - 1]}
                stroke={colors[(config.yAxis.length - 1) % colors.length]}
                strokeWidth={2}
                animationDuration={config.animations ? 1000 : 0}
              />
            )}
          </ComposedChart>
        );

      case 'radar':
        return (
          <RadarChart {...chartProps} cx="50%" cy="50%" outerRadius="80%">
            <PolarGrid />
            <PolarAngleAxis dataKey={config.xAxis || 'label'} />
            <PolarRadiusAxis />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.yAxis.map((yKey, index) => (
              <Radar
                key={yKey}
                name={yKey}
                dataKey={yKey}
                stroke={colors[index % colors.length]}
                fill={colors[index % colors.length]}
                fillOpacity={0.3}
                animationDuration={config.animations ? 1000 : 0}
              />
            ))}
          </RadarChart>
        );

      default:
        return (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            Select a chart type to begin
          </div>
        );
    }
  };

  // Pre-built chart templates
  const chartTemplates = [
    {
      id: 'revenue-forecast',
      name: 'Revenue Forecast',
      type: 'line',
      data: sampleData.revenue_forecast,
      config: {
        type: 'line',
        title: 'Revenue Forecast vs Budget',
        xAxis: 'period',
        yAxis: ['projected', 'budget'],
        colorScheme: 'professional'
      }
    },
    {
      id: 'profitability-radar',
      name: 'Profitability Metrics',
      type: 'radar',
      data: sampleData.profitability_metrics,
      config: {
        type: 'radar',
        title: 'Profitability vs Industry Benchmarks',
        xAxis: 'metric',
        yAxis: ['value', 'target', 'industry'],
        colorScheme: 'vibrant'
      }
    },
    {
      id: 'cash-flow-waterfall',
      name: 'Cash Flow Waterfall',
      type: 'column',
      data: sampleData.cash_flow_waterfall,
      config: {
        type: 'column',
        title: 'Cash Flow Movement',
        xAxis: 'category',
        yAxis: ['value'],
        colorScheme: 'default'
      }
    },
    {
      id: 'valuation-breakdown',
      name: 'Valuation Components',
      type: 'pie',
      data: sampleData.valuation_components,
      config: {
        type: 'pie',
        title: 'Enterprise Value Breakdown',
        xAxis: 'name',
        yAxis: ['value'],
        colorScheme: 'muted'
      }
    }
  ];

  const createChart = (template = null) => {
    const newChart = {
      id: Date.now().toString(),
      name: template ? template.name : 'New Chart',
      type: template ? template.type : chartConfig.type,
      data: template ? template.data : (processSelectedRangeData?.data || []),
      config: template ? template.config : { ...chartConfig },
      createdAt: new Date().toISOString()
    };

    setCharts(prev => [...prev, newChart]);
    setActiveChart(newChart);
    onChartCreate?.(newChart);
  };

  const deleteChart = (chartId) => {
    setCharts(prev => prev.filter(chart => chart.id !== chartId));
    if (activeChart?.id === chartId) {
      setActiveChart(null);
    }
  };

  const exportChart = (chart) => {
    // Create a canvas element for export
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 600;
    
    // Simple export - in a real implementation, you'd render the chart to canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000000';
    ctx.font = '20px Arial';
    ctx.fillText(chart.name, 50, 50);
    ctx.fillText('Chart Export - ' + new Date().toLocaleDateString(), 50, 80);
    
    // Download as image
    const link = document.createElement('a');
    link.download = `${chart.name.replace(/\s+/g, '_').toLowerCase()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Chart Library Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground dark:text-white flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Advanced Charts
          </h3>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsConfigOpen(!isConfigOpen)}
              className="flex items-center px-3 py-1 text-sm border border-border dark:border-gray-600 rounded hover:bg-muted/50 dark:hover:bg-gray-800"
            >
              <Settings className="w-4 h-4 mr-1" />
              Configure
            </button>
            <button
              onClick={() => createChart()}
              className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              <BarChart3 className="w-4 h-4 mr-1" />
              New Chart
            </button>
          </div>
        </div>

        {/* Quick Chart Templates */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {chartTemplates.map(template => (
            <button
              key={template.id}
              onClick={() => createChart(template)}
              className="p-3 border border-border dark:border-gray-600 rounded-lg hover:bg-muted/50 dark:hover:bg-gray-800 text-left"
            >
              <div className="font-medium text-sm text-foreground dark:text-white">
                {template.name}
              </div>
              <div className="text-xs text-muted-foreground dark:text-gray-400 mt-1">
                {template.type.charAt(0).toUpperCase() + template.type.slice(1)} Chart
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chart Configuration Panel */}
      {isConfigOpen && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
          <h4 className="text-lg font-semibold text-foreground dark:text-white mb-4">
            Chart Configuration
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Chart Type */}
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                Chart Type
              </label>
              <select
                value={chartConfig.type}
                onChange={(e) => setChartConfig(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                {chartTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Color Scheme */}
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                Color Scheme
              </label>
              <select
                value={chartConfig.colorScheme}
                onChange={(e) => setChartConfig(prev => ({ ...prev, colorScheme: e.target.value }))}
                className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
              >
                {Object.keys(colorSchemes).map(scheme => (
                  <option key={scheme} value={scheme}>
                    {scheme.charAt(0).toUpperCase() + scheme.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Chart Title */}
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                Chart Title
              </label>
              <input
                type="text"
                value={chartConfig.title}
                onChange={(e) => setChartConfig(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
                placeholder="Enter chart title"
              />
            </div>
          </div>

          {/* Chart Options */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={chartConfig.showLegend}
                onChange={(e) => setChartConfig(prev => ({ ...prev, showLegend: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-foreground dark:text-gray-300">Show Legend</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={chartConfig.showGrid}
                onChange={(e) => setChartConfig(prev => ({ ...prev, showGrid: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-foreground dark:text-gray-300">Show Grid</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={chartConfig.animations}
                onChange={(e) => setChartConfig(prev => ({ ...prev, animations: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-foreground dark:text-gray-300">Animations</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={chartConfig.responsive}
                onChange={(e) => setChartConfig(prev => ({ ...prev, responsive: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm text-foreground dark:text-gray-300">Responsive</span>
            </label>
          </div>
        </div>
      )}

      {/* Chart Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {charts.map(chart => (
          <div
            key={chart.id}
            className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-foreground dark:text-white">
                {chart.name}
              </h4>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveChart(chart)}
                  className="p-1 text-gray-400 hover:text-muted-foreground dark:hover:text-gray-300"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => exportChart(chart)}
                  className="p-1 text-gray-400 hover:text-muted-foreground dark:hover:text-gray-300"
                  title="Export Chart"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteChart(chart.id)}
                  className="p-1 text-red-400 hover:text-destructive"
                  title="Delete Chart"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                {renderChart(chart.data, chart.config)}
              </ResponsiveContainer>
            </div>
            
            <div className="mt-4 text-xs text-muted-foreground dark:text-gray-400">
              Created: {new Date(chart.createdAt).toLocaleDateString()} • 
              Type: {chart.type.charAt(0).toUpperCase() + chart.type.slice(1)}
            </div>
          </div>
        ))}
      </div>

      {charts.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-12 text-center">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground dark:text-white mb-2">
            No Charts Created
          </h3>
          <p className="text-muted-foreground dark:text-gray-400 mb-4">
            Select data from your model and create beautiful charts to visualize your financial data
          </p>
          <button
            onClick={() => createChart()}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 mx-auto"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Create Your First Chart
          </button>
        </div>
      )}
    </div>
  );
};

export default AdvancedCharting;
