import React, { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ComposedChart
} from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ChartPanel = ({ 
  isOpen, 
  onToggle, 
  charts = [], 
  onDeleteChart,
  onEditChart,
  onExportChart 
}) => {
  const [selectedChart, setSelectedChart] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'detail'

  const chartTypeIcons = {
    line: 'TrendingUp',
    bar: 'BarChart3',
    area: 'AreaChart',
    pie: 'PieChart',
    composed: 'LineChart'
  };

  const renderMiniChart = (chart) => {
    const ChartComponent = getChartComponent(chart.type);
    if (!ChartComponent || !chart.data?.length) return null;

    return (
      <ResponsiveContainer width="100%" height={150}>
        <ChartComponent data={chart.data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <XAxis dataKey={chart.xAxisColumn} hide />
          <YAxis hide />
          {chart.type === 'line' && chart.yAxisColumns.map((column, index) => (
            <Line
              key={column}
              type="monotone"
              dataKey={column}
              stroke={chart.colors[index % chart.colors.length]}
              strokeWidth={1}
              dot={false}
            />
          ))}
          {chart.type === 'bar' && chart.yAxisColumns.map((column, index) => (
            <Bar
              key={column}
              dataKey={column}
              fill={chart.colors[index % chart.colors.length]}
            />
          ))}
          {chart.type === 'area' && chart.yAxisColumns.map((column, index) => (
            <Area
              key={column}
              type="monotone"
              dataKey={column}
              stackId="1"
              stroke={chart.colors[index % chart.colors.length]}
              fill={chart.colors[index % chart.colors.length]}
              fillOpacity={0.6}
            />
          ))}
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  const renderFullChart = (chart) => {
    const ChartComponent = getChartComponent(chart.type);
    if (!ChartComponent || !chart.data?.length) return null;

    return (
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent data={chart.data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          {chart.showGrid && <CartesianGrid strokeDasharray="3 3" />}
          <XAxis dataKey={chart.xAxisColumn} />
          <YAxis />
          {chart.showLegend && <Tooltip />}
          {chart.showLegend && <Legend />}
          
          {chart.type === 'line' && chart.yAxisColumns.map((column, index) => (
            <Line
              key={column}
              type="monotone"
              dataKey={column}
              stroke={chart.colors[index % chart.colors.length]}
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          ))}
          
          {chart.type === 'bar' && chart.yAxisColumns.map((column, index) => (
            <Bar
              key={column}
              dataKey={column}
              fill={chart.colors[index % chart.colors.length]}
            />
          ))}
          
          {chart.type === 'area' && chart.yAxisColumns.map((column, index) => (
            <Area
              key={column}
              type="monotone"
              dataKey={column}
              stackId="1"
              stroke={chart.colors[index % chart.colors.length]}
              fill={chart.colors[index % chart.colors.length]}
              fillOpacity={0.6}
            />
          ))}
          
          {chart.type === 'composed' && chart.yAxisColumns.map((column, index) => {
            if (index % 2 === 0) {
              return (
                <Bar
                  key={column}
                  dataKey={column}
                  fill={chart.colors[index % chart.colors.length]}
                />
              );
            } else {
              return (
                <Line
                  key={column}
                  type="monotone"
                  dataKey={column}
                  stroke={chart.colors[index % chart.colors.length]}
                  strokeWidth={2}
                />
              );
            }
          })}
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  const getChartComponent = (type) => {
    switch (type) {
      case 'line': return LineChart;
      case 'bar': return BarChart;
      case 'area': return AreaChart;
      case 'pie': return PieChart;
      case 'composed': return ComposedChart;
      default: return LineChart;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (!isOpen) {
    return (
      <div className="fixed right-4 bottom-20 z-30">
        <Button
          variant="default"
          size="icon"
          onClick={onToggle}
          iconName="BarChart3"
          iconSize={16}
          className="shadow-elevated"
          title="Charts"
        />
        {charts.length > 0 && (
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
            {charts.length}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-elevated z-30 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <Icon name="BarChart3" size={20} />
          <h3 className="text-lg font-semibold text-foreground">Charts</h3>
          <span className="text-sm text-muted-foreground">({charts.length})</span>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode(viewMode === 'grid' ? 'detail' : 'grid')}
            iconName={viewMode === 'grid' ? 'Maximize' : 'Grid3x3'}
            iconSize={14}
            title={viewMode === 'grid' ? 'Detail View' : 'Grid View'}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            iconName="X"
            iconSize={16}
            className="text-muted-foreground hover:text-foreground"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {charts.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Icon name="BarChart3" size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-sm">No charts created yet</p>
              <p className="text-xs mt-1">Use Chart Builder to create visualizations</p>
            </div>
          </div>
        ) : (
          <div className="p-4">
            {viewMode === 'grid' ? (
              <div className="space-y-4">
                {charts.map((chart, index) => (
                  <div
                    key={index}
                    className={`border border-border rounded-lg p-3 cursor-pointer transition-smooth hover:border-primary ${
                      selectedChart === index ? 'border-primary bg-primary/5' : ''
                    }`}
                    onClick={() => setSelectedChart(selectedChart === index ? null : index)}
                  >
                    {/* Chart Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Icon 
                          name={chartTypeIcons[chart.type] || 'BarChart3'} 
                          size={16} 
                          className="text-primary" 
                        />
                        <span className="font-medium text-sm text-foreground">
                          {chart.title || `Chart ${index + 1}`}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditChart?.(chart, index);
                          }}
                          iconName="Edit"
                          iconSize={12}
                          className="h-6 w-6"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            onExportChart?.(chart);
                          }}
                          iconName="Download"
                          iconSize={12}
                          className="h-6 w-6"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteChart?.(index);
                          }}
                          iconName="Trash2"
                          iconSize={12}
                          className="h-6 w-6 text-destructive hover:text-destructive"
                        />
                      </div>
                    </div>

                    {/* Mini Chart */}
                    <div className="bg-background rounded border">
                      {renderMiniChart(chart)}
                    </div>

                    {/* Chart Info */}
                    <div className="mt-2 text-xs text-muted-foreground">
                      <div className="flex justify-between">
                        <span>{chart.data?.length || 0} data points</span>
                        <span>{formatDate(chart.createdAt)}</span>
                      </div>
                      <div className="mt-1">
                        Range: {chart.dataRange}
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {selectedChart === index && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">X-Axis: </span>
                            <span className="text-foreground">{chart.xAxisColumn}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Y-Axis: </span>
                            <span className="text-foreground">
                              {chart.yAxisColumns.join(', ')}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Type: </span>
                            <span className="text-foreground capitalize">{chart.type}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              // Detail view - show one chart at a time
              selectedChart !== null && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">
                      {charts[selectedChart]?.title || `Chart ${selectedChart + 1}`}
                    </h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedChart(Math.max(0, selectedChart - 1))}
                        disabled={selectedChart === 0}
                        iconName="ChevronLeft"
                        iconSize={14}
                      />
                      <span className="text-sm text-muted-foreground px-2">
                        {selectedChart + 1} of {charts.length}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedChart(Math.min(charts.length - 1, selectedChart + 1))}
                        disabled={selectedChart === charts.length - 1}
                        iconName="ChevronRight"
                        iconSize={14}
                      />
                    </div>
                  </div>
                  
                  <div className="bg-background rounded-lg border" style={{ height: '300px' }}>
                    {renderFullChart(charts[selectedChart])}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Data Range:</span>
                      <span className="text-foreground">{charts[selectedChart]?.dataRange}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">X-Axis:</span>
                      <span className="text-foreground">{charts[selectedChart]?.xAxisColumn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Series:</span>
                      <span className="text-foreground">
                        {charts[selectedChart]?.yAxisColumns.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="text-foreground">
                        {formatDate(charts[selectedChart]?.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEditChart?.(charts[selectedChart], selectedChart)}
                      iconName="Edit"
                      iconPosition="left"
                      iconSize={14}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onExportChart?.(charts[selectedChart])}
                      iconName="Download"
                      iconPosition="left"
                      iconSize={14}
                    >
                      Export
                    </Button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {charts.length > 0 && (
        <div className="p-4 border-t border-border">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Export all charts
                charts.forEach((chart, index) => {
                  onExportChart?.(chart, `chart-${index + 1}`);
                });
              }}
              iconName="Download"
              iconPosition="left"
              iconSize={14}
              className="flex-1"
            >
              Export All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (window.confirm('Delete all charts?')) {
                  charts.forEach((_, index) => onDeleteChart?.(index));
                }
              }}
              iconName="Trash2"
              iconPosition="left"
              iconSize={14}
              className="flex-1 text-destructive hover:text-destructive"
            >
              Clear All
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartPanel;