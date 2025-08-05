import React, { useEffect, useMemo, useState, useCallback } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import ChartConfigPanel from './ChartConfigPanel';
import { getChartData, getKPIData } from '../../../utils/reportingDataService';
import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart as ReLineChart,
  Line,
  PieChart as RePieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart
} from 'recharts';

const ReportCanvas = ({ selectedTemplate, onAddChart, onRemoveChart, activeFilters = {} }) => {
  const [draggedChart, setDraggedChart] = useState(null);
  const [canvasCharts, setCanvasCharts] = useState([]);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [chartConfigs, setChartConfigs] = useState({});
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [selectedChartForConfig, setSelectedChartForConfig] = useState(null);
  const [chartData, setChartData] = useState({});

  // Ensure Recharts components are present
  useEffect(() => {
    const ok =
      ReBarChart && ReLineChart && RePieChart && Bar && Line && Pie && ResponsiveContainer;
    if (!ok) {
      setError('Visualization library failed to load. Please refresh.');
      console.error('Recharts components unavailable', {
        ReBarChart: typeof ReBarChart,
        ReLineChart: typeof ReLineChart,
        RePieChart: typeof RePieChart
      });
    }
  }, []);

  // Load template charts when template is selected
  useEffect(() => {
    if (selectedTemplate && selectedTemplate.charts) {
      setCanvasCharts(selectedTemplate.charts.map((chart, index) => ({
        ...chart,
        id: `${chart.id}-${Date.now()}-${index}`,
        position: { x: 0, y: index * 350 }
      })));
    }
  }, [selectedTemplate]);

  // Load chart data when filters change
  useEffect(() => {
    const loadChartData = () => {
      const dataTypes = ['portfolio', 'deals', 'services', 'performance'];
      const newChartData = {};
      
      dataTypes.forEach(dataType => {
        newChartData[dataType] = getChartData(dataType, activeFilters);
      });
      
      setChartData(newChartData);
    };

    loadChartData();
  }, [activeFilters]);

  const availableCharts = [
    {
      id: 'kpi-cards',
      name: 'KPI Cards',
      icon: 'BarChart3',
      type: 'kpi',
      description: 'Key performance indicators display',
      dataKey: 'portfolio'
    },
    {
      id: 'portfolio-bar',
      name: 'Portfolio Performance',
      icon: 'BarChart',
      type: 'bar',
      description: 'Quarterly performance comparison',
      dataKey: 'portfolio'
    },
    {
      id: 'deal-comparison',
      name: 'Deal Comparison',
      icon: 'GitCompare',
      type: 'line',
      description: 'Multi-deal metrics comparison',
      dataKey: 'deals'
    },
    {
      id: 'service-mix',
      name: 'Service Mix',
      icon: 'PieChart',
      type: 'pie',
      description: 'Revenue breakdown by service type',
      dataKey: 'services'
    },
    {
      id: 'performance-trends',
      name: 'Performance Trends',
      icon: 'TrendingUp',
      type: 'area',
      description: 'Monthly performance trends',
      dataKey: 'performance'
    },
    {
      id: 'composed-chart',
      name: 'Composed Analysis',
      icon: 'Activity',
      type: 'composed',
      description: 'Combined bar and line analysis',
      dataKey: 'performance'
    }
  ];

  const handleDragStart = useCallback((e, chart) => {
    setDraggedChart(chart);
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', JSON.stringify(chart));
  }, []);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDraggedChart(null);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    if (draggedChart) {
      const newChart = {
        ...draggedChart,
        id: `${draggedChart.id}-${Date.now()}`,
        position: { x: 0, y: canvasCharts.length * 350 }
      };
      setCanvasCharts(prev => [...prev, newChart]);
      setDraggedChart(null);
      setIsDragging(false);
    }
  }, [draggedChart, canvasCharts.length]);

  const handleRemoveChart = useCallback((chartId) => {
    setCanvasCharts(prev => prev.filter(chart => chart.id !== chartId));
    setChartConfigs(prev => {
      const newConfigs = { ...prev };
      delete newConfigs[chartId];
      return newConfigs;
    });
  }, []);

  const handleChartConfigChange = useCallback((chartId, config) => {
    setChartConfigs(prev => ({
      ...prev,
      [chartId]: { ...prev[chartId], ...config }
    }));
  }, []);

  const handleOpenConfigPanel = useCallback((chart) => {
    setSelectedChartForConfig(chart);
    setConfigPanelOpen(true);
  }, []);

  const handleCloseConfigPanel = useCallback(() => {
    setConfigPanelOpen(false);
    setSelectedChartForConfig(null);
  }, []);

  const renderKPIChart = useCallback(() => {
    const kpiData = getKPIData(activeFilters);
    const kpiItems = [
      { label: 'Total EBITDA', ...kpiData.totalEbitda },
      { label: 'Portfolio IRR', ...kpiData.portfolioIrr },
      { label: 'Active Deals', ...kpiData.activeDeals },
      { label: 'Avg Multiple', ...kpiData.avgMultiple }
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
        {kpiItems.map((kpi, index) => (
          <div key={index} className="relative overflow-hidden bg-gradient-to-br from-card to-card/80 border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/5 to-accent/5 opacity-60" />
            <div className="flex items-center justify-between mb-2">
              <Icon name={kpi.icon} size={20} className="text-primary" />
              <div className={`text-xs px-2 py-1 rounded-full ${
                kpi.positive ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
              }`}>
                {kpi.change}
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight text-foreground mb-1">{kpi.value}</div>
            <div className="text-sm text-muted-foreground">{kpi.label}</div>
          </div>
        ))}
      </div>
    );
  }, [activeFilters]);

  const renderBarChart = useCallback((data, config = {}) => {
    const chartData2 = chartData[data] || [];
    const colors = config.colors || ['#3B82F6', '#10B981'];
    
    return (
      <div className="h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <ReBarChart data={chartData2} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis 
              dataKey="name" 
              tick={{ fontSize: 12, fill: '#64748b' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {config.showTooltip !== false && (
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(var(--color-card))', 
                  border: '1px solid hsl(var(--color-border))', 
                  borderRadius: '0.5rem',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} 
              />
            )}
            <Bar dataKey="value" fill={colors[0]} name="Actual" radius={[4, 4, 0, 0]} />
            <Bar dataKey="target" fill={colors[1]} name="Target" radius={[4, 4, 0, 0]} />
          </ReBarChart>
        </ResponsiveContainer>
      </div>
    );
  }, [chartData]);

  const renderLineChart = useCallback((data, config = {}) => {
    const chartData2 = chartData[data] || [];
    const colors = config.colors || ['#3B82F6', '#10B981'];
    const lineWidth = config.lineWidth || 3;
    const showDots = config.showDots !== false;
    
    return (
      <div className="h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <ReLineChart data={chartData2} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis 
              dataKey="name" 
              tick={{ fontSize: 12, fill: '#64748b' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {config.showTooltip !== false && (
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(var(--color-card))', 
                  border: '1px solid hsl(var(--color-border))', 
                  borderRadius: '0.5rem',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} 
              />
            )}
            <Line 
              type="monotone" 
              dataKey="ebitda" 
              stroke={colors[0]} 
              strokeWidth={lineWidth} 
              dot={showDots ? { fill: colors[0], strokeWidth: 2, r: 4 } : false}
              name="EBITDA ($M)" 
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke={colors[1]} 
              strokeWidth={lineWidth} 
              dot={showDots ? { fill: colors[1], strokeWidth: 2, r: 4 } : false}
              name="Revenue ($M)" 
            />
          </ReLineChart>
        </ResponsiveContainer>
      </div>
    );
  }, [chartData]);

  const renderPieChart = useCallback((data, config = {}) => {
    const chartData2 = chartData[data] || [];
    const colors = config.colors || ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
    const innerRadius = config.innerRadius || 0;
    const showLabels = config.showLabels !== false;
    
    return (
      <div className="h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <RePieChart>
            <Pie
              data={chartData2}
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={innerRadius}
              dataKey="value"
              labelLine={showLabels}
              label={showLabels ? ({ name, value }) => `${name}: ${value.toFixed(1)}%` : undefined}
            >
              {chartData2.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            {config.showTooltip !== false && (
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(var(--color-card))', 
                  border: '1px solid hsl(var(--color-border))', 
                  borderRadius: '0.5rem',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} 
              />
            )}
          </RePieChart>
        </ResponsiveContainer>
      </div>
    );
  }, [chartData]);

  const renderAreaChart = useCallback((data, config = {}) => {
    const chartData2 = chartData[data] || [];
    const colors = config.colors || ['#3B82F6', '#10B981'];
    
    return (
      <div className="h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData2} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12, fill: '#64748b' }}
            />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {config.showTooltip !== false && (
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(var(--color-card))', 
                  border: '1px solid hsl(var(--color-border))', 
                  borderRadius: '0.5rem',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} 
              />
            )}
            <Area 
              type="monotone" 
              dataKey="deals" 
              stackId="1"
              stroke={colors[0]} 
              fill={colors[0]} 
              fillOpacity={0.6}
              name="Deals" 
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stackId="2"
              stroke={colors[1]} 
              fill={colors[1]} 
              fillOpacity={0.6}
              name="Value ($M)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }, [chartData]);

  const renderComposedChart = useCallback((data, config = {}) => {
    const chartData2 = chartData[data] || [];
    const colors = config.colors || ['#3B82F6', '#EF4444'];
    
    return (
      <div className="h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData2} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />}
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12, fill: '#64748b' }}
            />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            {config.showTooltip !== false && (
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(var(--color-card))', 
                  border: '1px solid hsl(var(--color-border))', 
                  borderRadius: '0.5rem',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} 
              />
            )}
            <Bar dataKey="deals" fill={colors[0]} name="Deals" radius={[4, 4, 0, 0]} />
            <Line 
              type="monotone" 
              dataKey="irr" 
              stroke={colors[1]} 
              strokeWidth={3} 
              dot={{ fill: colors[1], strokeWidth: 2, r: 4 }}
              name="IRR (%)" 
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  }, [chartData]);

  const renderChart = useCallback((chart) => {
    const config = chartConfigs[chart.id] || {};
    
    switch (chart.type) {
      case 'kpi':
        return renderKPIChart();
      case 'bar':
        return renderBarChart(chart.dataKey, config);
      case 'line':
        return renderLineChart(chart.dataKey, config);
      case 'pie':
        return renderPieChart(chart.dataKey, config);
      case 'area':
        return renderAreaChart(chart.dataKey, config);
      case 'composed':
        return renderComposedChart(chart.dataKey, config);
      default:
        return (
          <div className="h-64 p-4 flex items-center justify-center bg-muted/20 border-2 border-dashed border-muted-foreground/20 rounded-lg">
            <div className="text-center">
              <Icon name="BarChart3" size={48} className="text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">Chart type not supported</p>
            </div>
          </div>
        );
    }
  }, [renderKPIChart, renderBarChart, renderLineChart, renderPieChart, renderAreaChart, renderComposedChart, chartConfigs]);

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Canvas Header */}
      <div className="px-6 py-4 border-b border-border bg-card/95 backdrop-blur sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="h2">
              {selectedTemplate ? selectedTemplate.name : 'Report Canvas'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedTemplate ? selectedTemplate.description : 'Select a template or drag charts to build your report'}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" iconName="Eye" iconPosition="left" iconSize={16}>
              Preview
            </Button>
            <Button variant="default" size="sm" iconName="Save" iconPosition="left" iconSize={16}>
              Save Report
            </Button>
          </div>
        </div>
      </div>

      {/* Chart Library */}
      <div className="px-6 py-4 border-b border-border bg-muted/30">
        <h3 className="section-label mb-3">Available Charts</h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {availableCharts.map(chart => (
            <div
              key={chart.id}
              draggable
              onDragStart={(e) => handleDragStart(e, chart)}
              onDragEnd={handleDragEnd}
              className={`flex-shrink-0 p-3 bg-card border border-border rounded-xl cursor-grab hover:border-primary/50 hover:shadow-sm transition-all ${
                isDragging ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-center space-x-2">
                <Icon name={chart.icon} size={16} className="text-primary" />
                <div>
                  <div className="text-sm font-medium text-foreground">{chart.name}</div>
                  <div className="text-xs text-muted-foreground">{chart.description}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        className={`flex-1 p-6 overflow-y-auto transition-all ${
          isDragging ? 'bg-primary/5 border-2 border-dashed border-primary/30' : ''
        }`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {error && (
          <div className="mb-4 p-3 rounded border border-destructive/30 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        
        {canvasCharts.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <Icon name="BarChart3" size={64} className="text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold tracking-tight text-foreground mb-2">Start Building Your Report</h3>
              <p className="text-muted-foreground mb-4">
                Drag charts from the library above or select a template to get started with your report.
              </p>
              <Button 
                variant="outline" 
                iconName="Plus" 
                iconPosition="left" 
                iconSize={16}
                onClick={() => {
                  if (availableCharts.length > 0) {
                    const firstChart = availableCharts[0];
                    const newChart = {
                      ...firstChart,
                      id: `${firstChart.id}-${Date.now()}`,
                      position: { x: 0, y: 0 }
                    };
                    setCanvasCharts([newChart]);
                  }
                }}
              >
                Add Sample Chart
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {canvasCharts.map((chart, index) => (
              <div key={chart.id} className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <div className="flex items-center space-x-2">
                    <Icon name={chart.icon} size={16} className="text-primary" />
                    <h4 className="font-semibold tracking-tight text-foreground">{chart.name}</h4>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                      {chart.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      iconName="Settings" 
                      iconSize={16}
                      onClick={() => handleOpenConfigPanel(chart)}
                    />
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      iconName="X" 
                      iconSize={16}
                      onClick={() => handleRemoveChart(chart.id)}
                    />
                  </div>
                </div>
                <div className="relative">
                  {renderChart(chart)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chart Configuration Panel */}
      <ChartConfigPanel
        chart={selectedChartForConfig}
        onConfigChange={handleChartConfigChange}
        onClose={handleCloseConfigPanel}
        isOpen={configPanelOpen}
      />
    </div>
  );
};

export default ReportCanvas;
