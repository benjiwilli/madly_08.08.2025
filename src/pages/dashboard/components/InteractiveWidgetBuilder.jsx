import React, { useState, useCallback, useMemo } from 'react';
import { 
  Plus, 
  BarChart3, 
  PieChart, 
  LineChart, 
  TrendingUp,
  Calendar,
  Target,
  DollarSign,
  Users,
  Activity,
  Zap,
  Save,
  X,
  Eye,
  Code,
  Database,
  Globe
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import { useToast } from '../../../components/ui/Toast';

/**
 * Interactive Widget Builder
 * Allows users to create and customize dashboard widgets
 */
const InteractiveWidgetBuilder = ({ 
  onWidgetCreate, 
  onClose, 
  isOpen = false,
  existingWidget = null 
}) => {
  const { success, error } = useToast();
  
  // Widget configuration state
  const [widgetConfig, setWidgetConfig] = useState({
    title: existingWidget?.title || '',
    description: existingWidget?.description || '',
    type: existingWidget?.type || 'metric',
    size: existingWidget?.size || 'medium',
    color: existingWidget?.color || 'blue',
    icon: existingWidget?.icon || 'BarChart3',
    dataSource: existingWidget?.dataSource || 'portfolio',
    refreshInterval: existingWidget?.refreshInterval || '300', // 5 minutes
    displayOptions: existingWidget?.displayOptions || {
      showTrend: true,
      showComparison: false,
      animation: true,
      compactMode: false
    },
    filters: existingWidget?.filters || [],
    customSql: existingWidget?.customSql || '',
    ...existingWidget
  });

  const [previewMode, setPreviewMode] = useState(false);
  const [step, setStep] = useState(1);

  // Widget types configuration
  const widgetTypes = useMemo(() => [
    {
      id: 'metric',
      name: 'Key Metric',
      description: 'Display a single important metric with trend',
      icon: TrendingUp,
      preview: 'Single metric with comparison'
    },
    {
      id: 'chart',
      name: 'Chart Widget',
      description: 'Various chart types for data visualization',
      icon: BarChart3,
      preview: 'Interactive charts and graphs'
    },
    {
      id: 'list',
      name: 'Data List',
      description: 'Tabular data with sorting and filtering',
      icon: Database,
      preview: 'Sortable data table'
    },
    {
      id: 'activity',
      name: 'Activity Feed',
      description: 'Recent actions and notifications',
      icon: Activity,
      preview: 'Timeline of activities'
    },
    {
      id: 'calendar',
      name: 'Calendar View',
      description: 'Events and deadlines visualization',
      icon: Calendar,
      preview: 'Calendar with events'
    },
    {
      id: 'progress',
      name: 'Progress Tracker',
      description: 'Goal and milestone tracking',
      icon: Target,
      preview: 'Progress bars and goals'
    },
    {
      id: 'custom',
      name: 'Custom Widget',
      description: 'Build with custom code and SQL',
      icon: Code,
      preview: 'Fully customizable'
    }
  ], []);

  // Data sources available
  const dataSources = useMemo(() => [
    {
      id: 'portfolio',
      name: 'Portfolio Data',
      description: 'Portfolio companies and performance',
      tables: ['companies', 'investments', 'valuations', 'metrics']
    },
    {
      id: 'deals',
      name: 'Deal Pipeline',
      description: 'Deal flow and opportunities',
      tables: ['deals', 'prospects', 'valuations', 'activities']
    },
    {
      id: 'financial',
      name: 'Financial Data',
      description: 'Financial statements and metrics',
      tables: ['financials', 'cash_flows', 'balance_sheets', 'income_statements']
    },
    {
      id: 'market',
      name: 'Market Intelligence',
      description: 'Market data and comparables',
      tables: ['market_data', 'comparables', 'transactions', 'indices']
    },
    {
      id: 'team',
      name: 'Team & Activities',
      description: 'User activities and collaboration',
      tables: ['users', 'activities', 'tasks', 'meetings']
    },
    {
      id: 'external',
      name: 'External APIs',
      description: 'Third-party data sources',
      tables: ['bloomberg', 'refinitiv', 'pitchbook', 'preqin']
    }
  ], []);

  // Color themes
  const colorThemes = useMemo(() => [
    { id: 'blue', name: 'Professional Blue', bg: 'bg-primary/50', text: 'text-primary' },
    { id: 'green', name: 'Success Green', bg: 'bg-success/50', text: 'text-success' },
    { id: 'purple', name: 'Executive Purple', bg: 'bg-purple-500', text: 'text-primary' },
    { id: 'orange', name: 'Energy Orange', bg: 'bg-orange-500', text: 'text-warning' },
    { id: 'red', name: 'Alert Red', bg: 'bg-destructive/50', text: 'text-destructive' },
    { id: 'gray', name: 'Neutral Gray', bg: 'bg-muted/500', text: 'text-muted-foreground' }
  ], []);

  // Icon options
  const iconOptions = useMemo(() => [
    { name: 'BarChart3', component: BarChart3 },
    { name: 'PieChart', component: PieChart },
    { name: 'LineChart', component: LineChart },
    { name: 'TrendingUp', component: TrendingUp },
    { name: 'DollarSign', component: DollarSign },
    { name: 'Users', component: Users },
    { name: 'Target', component: Target },
    { name: 'Calendar', component: Calendar },
    { name: 'Activity', component: Activity },
    { name: 'Zap', component: Zap },
    { name: 'Globe', component: Globe },
    { name: 'Database', component: Database }
  ], []);

  // Update widget configuration
  const updateConfig = useCallback((key, value) => {
    setWidgetConfig(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  // Update display options
  const updateDisplayOption = useCallback((key, value) => {
    setWidgetConfig(prev => ({
      ...prev,
      displayOptions: {
        ...prev.displayOptions,
        [key]: value
      }
    }));
  }, []);

  // Add filter
  const addFilter = useCallback(() => {
    const newFilter = {
      id: Date.now(),
      field: '',
      operator: 'equals',
      value: '',
      type: 'text'
    };
    
    setWidgetConfig(prev => ({
      ...prev,
      filters: [...prev.filters, newFilter]
    }));
  }, []);

  // Remove filter
  const removeFilter = useCallback((filterId) => {
    setWidgetConfig(prev => ({
      ...prev,
      filters: prev.filters.filter(f => f.id !== filterId)
    }));
  }, []);

  // Update filter
  const updateFilter = useCallback((filterId, key, value) => {
    setWidgetConfig(prev => ({
      ...prev,
      filters: prev.filters.map(f => 
        f.id === filterId ? { ...f, [key]: value } : f
      )
    }));
  }, []);

  // Create widget
  const createWidget = useCallback(async () => {
    try {
      // Validate required fields
      if (!widgetConfig.title || !widgetConfig.type) {
        error('Please fill in all required fields');
        return;
      }

      // Generate unique widget ID
      const widgetId = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const newWidget = {
        ...widgetConfig,
        id: widgetId,
        isCustom: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await onWidgetCreate?.(newWidget);
      success(`Widget "${widgetConfig.title}" created successfully!`);
      onClose?.();
      
      // Reset form
      setWidgetConfig({
        title: '',
        description: '',
        type: 'metric',
        size: 'medium',
        color: 'blue',
        icon: 'BarChart3',
        dataSource: 'portfolio',
        refreshInterval: '300',
        displayOptions: {
          showTrend: true,
          showComparison: false,
          animation: true,
          compactMode: false
        },
        filters: [],
        customSql: ''
      });
      setStep(1);
      
    } catch (err) {
      error('Failed to create widget');
      console.error('Widget creation error:', err);
    }
  }, [widgetConfig, onWidgetCreate, success, error, onClose]);

  // Render widget preview
  const renderPreview = useCallback(() => {
    const selectedType = widgetTypes.find(t => t.id === widgetConfig.type);
    const selectedColor = colorThemes.find(c => c.id === widgetConfig.color);
    const SelectedIcon = iconOptions.find(i => i.name === widgetConfig.icon)?.component || BarChart3;

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border shadow-sm p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2 rounded-lg ${selectedColor?.bg} bg-opacity-10`}>
            <SelectedIcon className={`w-5 h-5 ${selectedColor?.text}`} />
          </div>
          <div>
            <h3 className="font-medium text-foreground dark:text-white">
              {widgetConfig.title || 'Widget Title'}
            </h3>
            <p className="text-sm text-muted-foreground dark:text-gray-400">
              {widgetConfig.description || 'Widget description'}
            </p>
          </div>
        </div>
        
        <div className="h-32 bg-muted dark:bg-gray-700 rounded flex items-center justify-center">
          <span className="text-sm text-muted-foreground dark:text-gray-400">
            {selectedType?.preview || 'Widget preview'}
          </span>
        </div>
        
        {widgetConfig.displayOptions.showTrend && (
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground dark:text-gray-400">Trend: +12.5%</span>
            <span className="text-success">↗</span>
          </div>
        )}
      </div>
    );
  }, [widgetConfig, widgetTypes, colorThemes, iconOptions]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-foreground dark:text-white">
              {existingWidget ? 'Edit Widget' : 'Create Custom Widget'}
            </h2>
            <p className="text-sm text-muted-foreground dark:text-gray-400">
              Step {step} of 4 - {step === 1 ? 'Basic Info' : step === 2 ? 'Data Source' : step === 3 ? 'Appearance' : 'Preview & Create'}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              {previewMode ? 'Edit' : 'Preview'}
            </Button>
            
            <Button variant="ghost" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex h-[calc(90vh-140px)]">
          {/* Configuration Panel */}
          <div className={`${previewMode ? 'w-1/2' : 'w-full'} p-6 overflow-y-auto border-r border-border dark:border-gray-700`}>
            
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                    Widget Title *
                  </label>
                  <input
                    type="text"
                    value={widgetConfig.title}
                    onChange={(e) => updateConfig('title', e.target.value)}
                    placeholder="Enter widget title"
                    className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={widgetConfig.description}
                    onChange={(e) => updateConfig('description', e.target.value)}
                    placeholder="Describe what this widget shows"
                    rows={3}
                    className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                    Widget Type *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {widgetTypes.map((type) => {
                      const IconComponent = type.icon;
                      return (
                        <button
                          key={type.id}
                          onClick={() => updateConfig('type', type.id)}
                          className={`p-3 border-2 rounded-lg text-left transition-all ${
                            widgetConfig.type === type.id
                              ? 'border-blue-500 bg-primary/5 dark:bg-blue-900/20'
                              : 'border-border dark:border-gray-700 hover:border-border'
                          }`}
                        >
                          <IconComponent className="w-6 h-6 mb-2 text-muted-foreground dark:text-gray-400" />
                          <div className="font-medium text-sm text-foreground dark:text-white">
                            {type.name}
                          </div>
                          <div className="text-xs text-muted-foreground dark:text-gray-400">
                            {type.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                    Widget Size
                  </label>
                  <select
                    value={widgetConfig.size}
                    onChange={(e) => updateConfig('size', e.target.value)}
                    className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground dark:text-white"
                  >
                    <option value="small">Small (1x1)</option>
                    <option value="medium">Medium (2x1)</option>
                    <option value="large">Large (3x2)</option>
                    <option value="full">Full Width</option>
                  </select>
                </div>
              </div>
            )}

            {/* Step 2: Data Source */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                    Data Source
                  </label>
                  <div className="space-y-3">
                    {dataSources.map((source) => (
                      <button
                        key={source.id}
                        onClick={() => updateConfig('dataSource', source.id)}
                        className={`w-full p-3 border-2 rounded-lg text-left transition-all ${
                          widgetConfig.dataSource === source.id
                            ? 'border-blue-500 bg-primary/5 dark:bg-blue-900/20'
                            : 'border-border dark:border-gray-700 hover:border-border'
                        }`}
                      >
                        <div className="font-medium text-sm text-foreground dark:text-white">
                          {source.name}
                        </div>
                        <div className="text-xs text-muted-foreground dark:text-gray-400 mb-2">
                          {source.description}
                        </div>
                        <div className="text-xs text-primary dark:text-blue-400">
                          Tables: {source.tables.join(', ')}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                    Refresh Interval
                  </label>
                  <select
                    value={widgetConfig.refreshInterval}
                    onChange={(e) => updateConfig('refreshInterval', e.target.value)}
                    className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground dark:text-white"
                  >
                    <option value="60">1 minute</option>
                    <option value="300">5 minutes</option>
                    <option value="900">15 minutes</option>
                    <option value="1800">30 minutes</option>
                    <option value="3600">1 hour</option>
                    <option value="0">Manual only</option>
                  </select>
                </div>

                {/* Filters */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-foreground dark:text-gray-300">
                      Data Filters
                    </label>
                    <Button variant="outline" size="sm" onClick={addFilter}>
                      <Plus className="w-4 h-4 mr-1" />
                      Add Filter
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {widgetConfig.filters.map((filter) => (
                      <div key={filter.id} className="flex items-center gap-2 p-3 border border-border dark:border-gray-700 rounded-lg">
                        <input
                          type="text"
                          placeholder="Field name"
                          value={filter.field}
                          onChange={(e) => updateFilter(filter.id, 'field', e.target.value)}
                          className="flex-1 px-2 py-1 text-sm border border-border dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                        />
                        <select
                          value={filter.operator}
                          onChange={(e) => updateFilter(filter.id, 'operator', e.target.value)}
                          className="px-2 py-1 text-sm border border-border dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                        >
                          <option value="equals">Equals</option>
                          <option value="contains">Contains</option>
                          <option value="greater">Greater than</option>
                          <option value="less">Less than</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Value"
                          value={filter.value}
                          onChange={(e) => updateFilter(filter.id, 'value', e.target.value)}
                          className="flex-1 px-2 py-1 text-sm border border-border dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFilter(filter.id)}
                          className="p-1 text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom SQL for advanced users */}
                {widgetConfig.type === 'custom' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                      Custom SQL Query
                    </label>
                    <textarea
                      value={widgetConfig.customSql}
                      onChange={(e) => updateConfig('customSql', e.target.value)}
                      placeholder="SELECT * FROM deals WHERE status = 'active'"
                      rows={6}
                      className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground dark:text-white font-mono text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Appearance */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                    Color Theme
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {colorThemes.map((color) => (
                      <button
                        key={color.id}
                        onClick={() => updateConfig('color', color.id)}
                        className={`p-3 border-2 rounded-lg transition-all ${
                          widgetConfig.color === color.id
                            ? 'border-blue-500'
                            : 'border-border dark:border-gray-700 hover:border-border'
                        }`}
                      >
                        <div className={`w-8 h-8 ${color.bg} rounded mx-auto mb-2`}></div>
                        <div className="text-xs text-foreground dark:text-white">
                          {color.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                    Icon
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {iconOptions.map((icon) => {
                      const IconComponent = icon.component;
                      return (
                        <button
                          key={icon.name}
                          onClick={() => updateConfig('icon', icon.name)}
                          className={`p-3 border-2 rounded-lg transition-all ${
                            widgetConfig.icon === icon.name
                              ? 'border-blue-500 bg-primary/5 dark:bg-blue-900/20'
                              : 'border-border dark:border-gray-700 hover:border-border'
                          }`}
                        >
                          <IconComponent className="w-5 h-5 mx-auto text-muted-foreground dark:text-gray-400" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                    Display Options
                  </label>
                  <div className="space-y-3">
                    {[
                      { key: 'showTrend', label: 'Show Trend Indicator' },
                      { key: 'showComparison', label: 'Show Period Comparison' },
                      { key: 'animation', label: 'Enable Animations' },
                      { key: 'compactMode', label: 'Compact Mode' }
                    ].map((option) => (
                      <label key={option.key} className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={widgetConfig.displayOptions[option.key]}
                          onChange={(e) => updateDisplayOption(option.key, e.target.checked)}
                          className="w-4 h-4 text-primary border-border rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-foreground dark:text-gray-300">
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Preview & Create */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
                    Widget Summary
                  </h3>
                  <div className="bg-muted/50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground dark:text-gray-400">Title:</span>
                      <span className="text-sm font-medium text-foreground dark:text-white">
                        {widgetConfig.title}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground dark:text-gray-400">Type:</span>
                      <span className="text-sm font-medium text-foreground dark:text-white">
                        {widgetTypes.find(t => t.id === widgetConfig.type)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground dark:text-gray-400">Data Source:</span>
                      <span className="text-sm font-medium text-foreground dark:text-white">
                        {dataSources.find(s => s.id === widgetConfig.dataSource)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground dark:text-gray-400">Size:</span>
                      <span className="text-sm font-medium text-foreground dark:text-white">
                        {widgetConfig.size}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground dark:text-gray-400">Filters:</span>
                      <span className="text-sm font-medium text-foreground dark:text-white">
                        {widgetConfig.filters.length} applied
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={createWidget}
                    className="w-full"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {existingWidget ? 'Update Widget' : 'Create Widget'}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Preview Panel */}
          {previewMode && (
            <div className="w-1/2 p-6 bg-muted/50 dark:bg-gray-800">
              <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
                Widget Preview
              </h3>
              {renderPreview()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border dark:border-gray-700">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((stepNumber) => (
              <div
                key={stepNumber}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNumber
                    ? 'bg-primary/50 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-muted-foreground dark:text-gray-400'
                }`}
              >
                {stepNumber}
              </div>
            ))}
          </div>
          
          <div className="flex items-center gap-3">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
              >
                Previous
              </Button>
            )}
            
            {step < 4 ? (
              <Button
                variant="primary"
                onClick={() => setStep(step + 1)}
                disabled={step === 1 && (!widgetConfig.title || !widgetConfig.type)}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={createWidget}
                disabled={!widgetConfig.title || !widgetConfig.type}
              >
                <Save className="w-4 h-4 mr-2" />
                Create Widget
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveWidgetBuilder;
