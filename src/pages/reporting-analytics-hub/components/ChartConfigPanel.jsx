import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const ChartConfigPanel = ({ 
  chart, 
  onConfigChange, 
  onClose, 
  isOpen = false 
}) => {
  const [config, setConfig] = useState({
    title: chart?.name || '',
    description: chart?.description || '',
    dataSource: chart?.dataKey || 'portfolio',
    height: 400,
    showGrid: true,
    showLegend: true,
    showTooltip: true,
    colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
    ...chart?.config
  });

  const dataSources = [
    { value: 'portfolio', label: 'Portfolio Data' },
    { value: 'deals', label: 'Deal Data' },
    { value: 'services', label: 'Service Data' },
    { value: 'performance', label: 'Performance Data' }
  ];

  const colorPalettes = [
    { name: 'Blue', colors: ['#3B82F6', '#1D4ED8', '#1E40AF', '#1E3A8A'] },
    { name: 'Green', colors: ['#10B981', '#059669', '#047857', '#065F46'] },
    { name: 'Purple', colors: ['#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6'] },
    { name: 'Orange', colors: ['#F59E0B', '#D97706', '#B45309', '#92400E'] },
    { name: 'Red', colors: ['#EF4444', '#DC2626', '#B91C1C', '#991B1B'] }
  ];

  useEffect(() => {
    if (chart) {
      setConfig({
        title: chart.name || '',
        description: chart.description || '',
        dataSource: chart.dataKey || 'portfolio',
        height: 400,
        showGrid: true,
        showLegend: true,
        showTooltip: true,
        colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
        ...chart.config
      });
    }
  }, [chart]);

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onConfigChange(chart.id, newConfig);
  };

  const handleColorChange = (index, color) => {
    const newColors = [...config.colors];
    newColors[index] = color;
    handleConfigChange('colors', newColors);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Chart Configuration</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Customize {chart?.name} settings and appearance
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconName="X"
            iconSize={16}
            onClick={onClose}
          />
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-6">
            {/* Basic Settings */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Basic Settings</h4>
              <div className="space-y-3">
                <Input
                  label="Chart Title"
                  value={config.title}
                  onChange={(e) => handleConfigChange('title', e.target.value)}
                  placeholder="Enter chart title"
                />
                <Input
                  label="Description"
                  value={config.description}
                  onChange={(e) => handleConfigChange('description', e.target.value)}
                  placeholder="Enter chart description"
                />
                <Select
                  label="Data Source"
                  options={dataSources}
                  value={config.dataSource}
                  onChange={(value) => handleConfigChange('dataSource', value)}
                />
                <Input
                  label="Height (px)"
                  type="number"
                  value={config.height}
                  onChange={(e) => handleConfigChange('height', parseInt(e.target.value))}
                  min={200}
                  max={800}
                />
              </div>
            </div>

            {/* Display Options */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Display Options</h4>
              <div className="space-y-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.showGrid}
                    onChange={(e) => handleConfigChange('showGrid', e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Show Grid</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.showLegend}
                    onChange={(e) => handleConfigChange('showLegend', e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Show Legend</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.showTooltip}
                    onChange={(e) => handleConfigChange('showTooltip', e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Show Tooltip</span>
                </label>
              </div>
            </div>

            {/* Color Palette */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Color Palette</h4>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {colorPalettes.map((palette) => (
                    <button
                      key={palette.name}
                      onClick={() => handleConfigChange('colors', palette.colors)}
                      className={`p-2 rounded border ${
                        JSON.stringify(config.colors) === JSON.stringify(palette.colors)
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="flex space-x-1">
                        {palette.colors.map((color, index) => (
                          <div
                            key={index}
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        {palette.name}
                      </span>
                    </button>
                  ))}
                </div>
                
                <div>
                  <label className="text-sm text-foreground mb-2 block">Custom Colors</label>
                  <div className="flex space-x-2">
                    {config.colors.map((color, index) => (
                      <input
                        key={index}
                        type="color"
                        value={color}
                        onChange={(e) => handleColorChange(index, e.target.value)}
                        className="w-10 h-10 rounded border border-border cursor-pointer"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Chart Type Specific Options */}
            {chart?.type === 'bar' && (
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Bar Chart Options</h4>
                <div className="space-y-3">
                  <Input
                    label="Bar Width (%)"
                    type="number"
                    value={config.barWidth || 60}
                    onChange={(e) => handleConfigChange('barWidth', parseInt(e.target.value))}
                    min={20}
                    max={100}
                  />
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showValueLabels || false}
                      onChange={(e) => handleConfigChange('showValueLabels', e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-foreground">Show Value Labels</span>
                  </label>
                </div>
              </div>
            )}

            {chart?.type === 'line' && (
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Line Chart Options</h4>
                <div className="space-y-3">
                  <Input
                    label="Line Width"
                    type="number"
                    value={config.lineWidth || 3}
                    onChange={(e) => handleConfigChange('lineWidth', parseInt(e.target.value))}
                    min={1}
                    max={10}
                  />
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showDots || true}
                      onChange={(e) => handleConfigChange('showDots', e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-foreground">Show Data Points</span>
                  </label>
                </div>
              </div>
            )}

            {chart?.type === 'pie' && (
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Pie Chart Options</h4>
                <div className="space-y-3">
                  <Input
                    label="Inner Radius (%)"
                    type="number"
                    value={config.innerRadius || 0}
                    onChange={(e) => handleConfigChange('innerRadius', parseInt(e.target.value))}
                    min={0}
                    max={80}
                  />
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showLabels || true}
                      onChange={(e) => handleConfigChange('showLabels', e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-foreground">Show Labels</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-2 p-6 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              onConfigChange(chart.id, config);
              onClose();
            }}
          >
            Apply Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChartConfigPanel; 