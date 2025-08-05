import React, { useState, useMemo, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine, ComposedChart
} from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ChartBuilder = ({
  isOpen,
  onClose,
  gridData,
  selectedRange,
  onSaveChart
}) => {
  const [chartConfig, setChartConfig] = useState({
    type: 'line',
    title: '',
    xAxisColumn: '',
    yAxisColumns: [],
    dataRange: selectedRange || '',
    colors: ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'],
    showGrid: true,
    showLegend: true,
    showValues: false,
    width: 600,
    height: 400
  });

  const [chartData, setChartData] = useState([]);
  const [availableColumns, setAvailableColumns] = useState([]);

  // Financial chart templates
  const chartTemplates = {
    dcfWaterfall: {
      name: 'DCF Waterfall',
      type: 'bar',
      description: 'Cash flow waterfall analysis',
      icon: 'BarChart3'
    },
    revenueGrowth: {
      name: 'Revenue Growth',
      type: 'line',
      description: 'Revenue trend over time',
      icon: 'TrendingUp'
    },
    marginAnalysis: {
      name: 'Margin Analysis',
      type: 'area',
      description: 'Margin evolution over time',
      icon: 'AreaChart'
    },
    multiplesComparison: {
      name: 'Multiples Comparison',
      type: 'bar',
      description: 'Valuation multiples comparison',
      icon: 'BarChart'
    },
    scenarioComparison: {
      name: 'Scenario Analysis',
      type: 'composed',
      description: 'Compare multiple scenarios',
      icon: 'LineChart'
    },
    sensitivityTornado: {
      name: 'Sensitivity Tornado',
      type: 'tornado',
      description: 'Variable impact analysis',
      icon: 'RotateCcw'
    }
  };

  const chartTypes = [
    { key: 'line', name: 'Line Chart', icon: 'TrendingUp', component: LineChart },
    { key: 'bar', name: 'Bar Chart', icon: 'BarChart3', component: BarChart },
    { key: 'area', name: 'Area Chart', icon: 'AreaChart', component: AreaChart },
    { key: 'pie', name: 'Pie Chart', icon: 'PieChart', component: PieChart },
    { key: 'composed', name: 'Combo Chart', icon: 'LineChart', component: ComposedChart }
  ];

  // Parse range and extract data
  useEffect(() => {
    if (chartConfig.dataRange && gridData) {
      const data = parseRangeData(chartConfig.dataRange, gridData);
      setChartData(data.chartData);
      setAvailableColumns(data.columns);
      
      // Auto-select first column as X-axis if not set
      if (!chartConfig.xAxisColumn && data.columns.length > 0) {
        setChartConfig(prev => ({
          ...prev,
          xAxisColumn: data.columns[0]
        }));
      }
    }
  }, [chartConfig.dataRange, gridData]);

  const parseRangeData = (range, data) => {
    if (!range || !data) return { chartData: [], columns: [] };

    // Parse range like "A1:D10"
    const rangeMatch = range.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/);
    if (!rangeMatch) return { chartData: [], columns: [] };

    const [, startCol, startRow, endCol, endRow] = rangeMatch;
    const startColIndex = columnToIndex(startCol);
    const endColIndex = columnToIndex(endCol);
    const startRowIndex = parseInt(startRow);
    const endRowIndex = parseInt(endRow);

    const columns = [];
    const chartData = [];

    // Extract headers (first row)
    for (let col = startColIndex; col <= endColIndex; col++) {
      const cellKey = `${indexToColumn(col)}${startRowIndex}`;
      const cellValue = data[cellKey]?.value || `Column ${col - startColIndex + 1}`;
      columns.push(cellValue);
    }

    // Extract data rows
    for (let row = startRowIndex + 1; row <= endRowIndex; row++) {
      const rowData = {};
      for (let col = startColIndex; col <= endColIndex; col++) {
        const cellKey = `${indexToColumn(col)}${row}`;
        const cellValue = data[cellKey]?.value || '';
        const columnName = columns[col - startColIndex];
        
        // Try to parse as number, otherwise keep as string
        const numericValue = parseFloat(cellValue);
        rowData[columnName] = isNaN(numericValue) ? cellValue : numericValue;
      }
      chartData.push(rowData);
    }

    return { chartData, columns };
  };

  const columnToIndex = (column) => {
    let result = 0;
    for (let i = 0; i < column.length; i++) {
      result = result * 26 + (column.charCodeAt(i) - 64);
    }
    return result - 1;
  };

  const indexToColumn = (index) => {
    let result = '';
    while (index >= 0) {
      result = String.fromCharCode(65 + (index % 26)) + result;
      index = Math.floor(index / 26) - 1;
    }
    return result;
  };

  const handleTemplateSelect = (templateKey) => {
    const template = chartTemplates[templateKey];
    setChartConfig(prev => ({
      ...prev,
      type: template.type,
      title: template.name
    }));
  };

  const handleYAxisToggle = (column) => {
    setChartConfig(prev => ({
      ...prev,
      yAxisColumns: prev.yAxisColumns.includes(column)
        ? prev.yAxisColumns.filter(col => col !== column)
        : [...prev.yAxisColumns, column]
    }));
  };

  const renderChart = () => {
    if (!chartData.length || !chartConfig.xAxisColumn) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <div className="text-center">
            <Icon name="BarChart3" size={48} className="mx-auto mb-4 opacity-50" />
            <p>Select data range and configure axes to preview chart</p>
          </div>
        </div>
      );
    }

    const ChartComponent = chartTypes.find(t => t.key === chartConfig.type)?.component || LineChart;

    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    return (
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent {...commonProps}>
          {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" />}
          <XAxis 
            dataKey={chartConfig.xAxisColumn} 
            tick={{ fontSize: 12 }}
          />
          <YAxis tick={{ fontSize: 12 }} />
          {chartConfig.showLegend && <Tooltip />}
          {chartConfig.showLegend && <Legend />}
          
          {chartConfig.type === 'line' && chartConfig.yAxisColumns.map((column, index) => (
            <Line
              key={column}
              type="monotone"
              dataKey={column}
              stroke={chartConfig.colors[index % chartConfig.colors.length]}
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          ))}
          
          {chartConfig.type === 'bar' && chartConfig.yAxisColumns.map((column, index) => (
            <Bar
              key={column}
              dataKey={column}
              fill={chartConfig.colors[index % chartConfig.colors.length]}
            />
          ))}
          
          {chartConfig.type === 'area' && chartConfig.yAxisColumns.map((column, index) => (
            <Area
              key={column}
              type="monotone"
              dataKey={column}
              stackId="1"
              stroke={chartConfig.colors[index % chartConfig.colors.length]}
              fill={chartConfig.colors[index % chartConfig.colors.length]}
              fillOpacity={0.6}
            />
          ))}
          
          {chartConfig.type === 'composed' && chartConfig.yAxisColumns.map((column, index) => {
            if (index % 2 === 0) {
              return (
                <Bar
                  key={column}
                  dataKey={column}
                  fill={chartConfig.colors[index % chartConfig.colors.length]}
                />
              );
            } else {
              return (
                <Line
                  key={column}
                  type="monotone"
                  dataKey={column}
                  stroke={chartConfig.colors[index % chartConfig.colors.length]}
                  strokeWidth={2}
                />
              );
            }
          })}
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  const handleSave = () => {
    const chartDefinition = {
      ...chartConfig,
      data: chartData,
      createdAt: new Date().toISOString()
    };
    onSaveChart(chartDefinition);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-elevated max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Chart Builder</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Create interactive charts from your financial data
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            iconName="X"
            iconSize={16}
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        <div className="flex h-[70vh]">
          {/* Configuration Panel */}
          <div className="w-80 border-r border-border p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Chart Templates */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Quick Templates</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(chartTemplates).map(([key, template]) => (
                    <button
                      key={key}
                      onClick={() => handleTemplateSelect(key)}
                      className="p-2 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-smooth text-left"
                    >
                      <Icon name={template.icon} size={16} className="text-primary mb-1" />
                      <div className="text-xs font-medium text-foreground">{template.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart Type */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Chart Type</h3>
                <div className="grid grid-cols-2 gap-2">
                  {chartTypes.map((type) => (
                    <button
                      key={type.key}
                      onClick={() => setChartConfig(prev => ({ ...prev, type: type.key }))}
                      className={`p-2 rounded-lg border transition-smooth text-left ${
                        chartConfig.type === type.key
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground'
                      }`}
                    >
                      <Icon name={type.icon} size={16} className="text-primary mb-1" />
                      <div className="text-xs font-medium text-foreground">{type.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Range */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Data Range</h3>
                <input
                  type="text"
                  value={chartConfig.dataRange}
                  onChange={(e) => setChartConfig(prev => ({ ...prev, dataRange: e.target.value }))}
                  placeholder="e.g., A1:D10"
                  className="w-full px-3 py-2 border border-border rounded text-sm bg-background"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Enter range like A1:D10 or use current selection
                </p>
              </div>

              {/* Chart Title */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Chart Title</h3>
                <input
                  type="text"
                  value={chartConfig.title}
                  onChange={(e) => setChartConfig(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter chart title"
                  className="w-full px-3 py-2 border border-border rounded text-sm bg-background"
                />
              </div>

              {/* Axis Configuration */}
              {availableColumns.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3">Axis Configuration</h3>
                  
                  {/* X-Axis */}
                  <div className="mb-4">
                    <label className="text-xs text-muted-foreground mb-1 block">X-Axis</label>
                    <select
                      value={chartConfig.xAxisColumn}
                      onChange={(e) => setChartConfig(prev => ({ ...prev, xAxisColumn: e.target.value }))}
                      className="w-full px-3 py-2 border border-border rounded text-sm bg-background"
                    >
                      {availableColumns.map((column) => (
                        <option key={column} value={column}>{column}</option>
                      ))}
                    </select>
                  </div>

                  {/* Y-Axis */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Y-Axis (select multiple)</label>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {availableColumns.filter(col => col !== chartConfig.xAxisColumn).map((column) => (
                        <label key={column} className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={chartConfig.yAxisColumns.includes(column)}
                            onChange={() => handleYAxisToggle(column)}
                            className="rounded border-border"
                          />
                          <span>{column}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Chart Options */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Options</h3>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm">
                    <input
                      type="checkbox"
                      checked={chartConfig.showGrid}
                      onChange={(e) => setChartConfig(prev => ({ ...prev, showGrid: e.target.checked }))}
                      className="rounded border-border"
                    />
                    <span>Show grid</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input
                      type="checkbox"
                      checked={chartConfig.showLegend}
                      onChange={(e) => setChartConfig(prev => ({ ...prev, showLegend: e.target.checked }))}
                      className="rounded border-border"
                    />
                    <span>Show legend</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input
                      type="checkbox"
                      checked={chartConfig.showValues}
                      onChange={(e) => setChartConfig(prev => ({ ...prev, showValues: e.target.checked }))}
                      className="rounded border-border"
                    />
                    <span>Show values</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Preview */}
          <div className="flex-1 p-6">
            <div className="h-full bg-background rounded-lg border border-border">
              {chartConfig.title && (
                <div className="p-4 border-b border-border">
                  <h3 className="text-lg font-semibold text-foreground text-center">
                    {chartConfig.title}
                  </h3>
                </div>
              )}
              <div className="p-4" style={{ height: chartConfig.title ? 'calc(100% - 60px)' : '100%' }}>
                {renderChart()}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {chartData.length} data points • {chartConfig.yAxisColumns.length} series
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!chartData.length || !chartConfig.yAxisColumns.length}
              iconName="Save"
              iconPosition="left"
            >
              Save Chart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartBuilder;