import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Grip, 
  Settings, 
  Plus, 
  Eye, 
  EyeOff, 
  X, 
  Save, 
  RotateCcw,
  Palette,
  Layout,
  Grid3x3,
  Grid2x2,
  Columns,
  Maximize2,
  Minimize2
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import { useUserPrefs } from '../../../contexts/UserPrefsContext';
import { useToast } from '../../../components/ui/Toast';

/**
 * Dashboard Personalization Component
 * Allows users to customize their dashboard layout with drag-and-drop widgets
 */
const DashboardPersonalization = ({ 
  widgets = [], 
  onLayoutChange, 
  onWidgetToggle, 
  onWidgetResize,
  isEditMode = false,
  onEditModeToggle 
}) => {
  const { state, saveLayout, trackEvent } = useUserPrefs();
  const { success, error } = useToast();
  
  // Local state for layout management
  const [localLayout, setLocalLayout] = useState(widgets);
  const [selectedWidgets, setSelectedWidgets] = useState(new Set());
  const [layoutTemplate, setLayoutTemplate] = useState('grid');
  const [widgetSizes, setWidgetSizes] = useState({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Available widget library
  const availableWidgets = useMemo(() => [
    {
      id: 'executive-summary',
      title: 'Executive Summary',
      description: 'High-level portfolio overview',
      category: 'overview',
      defaultSize: 'large',
      icon: 'TrendingUp'
    },
    {
      id: 'deal-pipeline',
      title: 'Deal Pipeline',
      description: 'Active deals and opportunities',
      category: 'deals',
      defaultSize: 'medium',
      icon: 'BarChart3'
    },
    {
      id: 'portfolio-analytics',
      title: 'Portfolio Analytics',
      description: 'Performance metrics and trends',
      category: 'analytics',
      defaultSize: 'large',
      icon: 'PieChart'
    },
    {
      id: 'risk-dashboard',
      title: 'Risk Dashboard',
      description: 'Risk assessment and monitoring',
      category: 'risk',
      defaultSize: 'medium',
      icon: 'Shield'
    },
    {
      id: 'recent-activities',
      title: 'Recent Activities',
      description: 'Latest actions and updates',
      category: 'activity',
      defaultSize: 'small',
      icon: 'Activity'
    },
    {
      id: 'market-intelligence',
      title: 'Market Intelligence',
      description: 'Market trends and insights',
      category: 'market',
      defaultSize: 'medium',
      icon: 'Globe'
    },
    {
      id: 'quick-actions',
      title: 'Quick Actions',
      description: 'Frequently used tools',
      category: 'tools',
      defaultSize: 'small',
      icon: 'Zap'
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Alerts and reminders',
      category: 'communication',
      defaultSize: 'small',
      icon: 'Bell'
    }
  ], []);

  // Layout templates
  const layoutTemplates = {
    grid: {
      name: 'Grid Layout',
      icon: Grid3x3,
      description: 'Balanced grid arrangement',
      columns: 3
    },
    focused: {
      name: 'Focused Layout',
      icon: Maximize2,
      description: 'Large primary widget with smaller supporting widgets',
      columns: 2
    },
    sidebar: {
      name: 'Sidebar Layout',
      icon: Columns,
      description: 'Main content with sidebar widgets',
      columns: 4
    },
    compact: {
      name: 'Compact Layout',
      icon: Grid2x2,
      description: 'Dense information display',
      columns: 4
    }
  };

  // Handle drag end
  const handleDragEnd = useCallback((result) => {
    if (!result.destination) return;

    const items = Array.from(localLayout);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setLocalLayout(items);
    setHasUnsavedChanges(true);
    
    // Track personalization event
    trackEvent?.('dashboard_widget_reorder', {
      widgetId: reorderedItem.id,
      fromIndex: result.source.index,
      toIndex: result.destination.index
    });
  }, [localLayout, trackEvent]);

  // Add widget to dashboard
  const addWidget = useCallback((widgetConfig) => {
    const newWidget = {
      ...widgetConfig,
      id: `${widgetConfig.id}-${Date.now()}`,
      size: widgetConfig.defaultSize,
      visible: true,
      position: localLayout.length
    };

    setLocalLayout(prev => [...prev, newWidget]);
    setHasUnsavedChanges(true);
    
    trackEvent?.('dashboard_widget_add', {
      widgetType: widgetConfig.id,
      category: widgetConfig.category
    });
  }, [localLayout.length, trackEvent]);

  // Remove widget from dashboard
  const removeWidget = useCallback((widgetId) => {
    setLocalLayout(prev => prev.filter(w => w.id !== widgetId));
    setSelectedWidgets(prev => {
      const newSet = new Set(prev);
      newSet.delete(widgetId);
      return newSet;
    });
    setHasUnsavedChanges(true);
    
    trackEvent?.('dashboard_widget_remove', { widgetId });
  }, [trackEvent]);

  // Toggle widget visibility
  const toggleWidgetVisibility = useCallback((widgetId) => {
    setLocalLayout(prev => prev.map(w => 
      w.id === widgetId ? { ...w, visible: !w.visible } : w
    ));
    setHasUnsavedChanges(true);
    
    trackEvent?.('dashboard_widget_toggle', { widgetId });
  }, [trackEvent]);

  // Resize widget
  const resizeWidget = useCallback((widgetId, newSize) => {
    setLocalLayout(prev => prev.map(w => 
      w.id === widgetId ? { ...w, size: newSize } : w
    ));
    setWidgetSizes(prev => ({ ...prev, [widgetId]: newSize }));
    setHasUnsavedChanges(true);
    
    trackEvent?.('dashboard_widget_resize', { widgetId, newSize });
  }, [trackEvent]);

  // Save layout changes
  const saveChanges = useCallback(async () => {
    try {
      await saveLayout?.(localLayout, layoutTemplate);
      onLayoutChange?.(localLayout);
      setHasUnsavedChanges(false);
      success('Dashboard layout saved successfully!');
      
      trackEvent?.('dashboard_layout_save', {
        widgetCount: localLayout.length,
        template: layoutTemplate
      });
    } catch (err) {
      error('Failed to save dashboard layout');
      console.error('Save layout error:', err);
    }
  }, [localLayout, layoutTemplate, saveLayout, onLayoutChange, success, error, trackEvent]);

  // Reset to default layout
  const resetToDefault = useCallback(() => {
    const defaultLayout = availableWidgets.slice(0, 6).map((widget, index) => ({
      ...widget,
      id: `${widget.id}-default`,
      size: widget.defaultSize,
      visible: true,
      position: index
    }));
    
    setLocalLayout(defaultLayout);
    setLayoutTemplate('grid');
    setHasUnsavedChanges(true);
    
    trackEvent?.('dashboard_layout_reset');
  }, [availableWidgets, trackEvent]);

  // Widget size options
  const sizeOptions = [
    { value: 'small', label: 'Small', classes: 'col-span-1 row-span-1' },
    { value: 'medium', label: 'Medium', classes: 'col-span-2 row-span-1' },
    { value: 'large', label: 'Large', classes: 'col-span-3 row-span-2' },
    { value: 'full', label: 'Full Width', classes: 'col-span-full row-span-1' }
  ];

  // Get widget size classes
  const getWidgetSizeClasses = useCallback((size) => {
    const sizeConfig = sizeOptions.find(s => s.value === size);
    return sizeConfig?.classes || 'col-span-1 row-span-1';
  }, [sizeOptions]);

  return (
    <div className="dashboard-personalization">
      {/* Personalization Header */}
      <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
        <div className="flex items-center gap-3">
          <Layout className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Dashboard Personalization
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Customize your dashboard layout and widgets
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <span className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
              Unsaved changes
            </span>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={resetToDefault}
            className="text-gray-600 hover:text-gray-900"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
          
          <Button
            variant="primary"
            size="sm"
            onClick={saveChanges}
            disabled={!hasUnsavedChanges}
          >
            <Save className="w-4 h-4 mr-1" />
            Save Layout
          </Button>
        </div>
      </div>

      {/* Layout Template Selector */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
          Layout Template
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(layoutTemplates).map(([key, template]) => {
            const IconComponent = template.icon;
            return (
              <button
                key={key}
                onClick={() => setLayoutTemplate(key)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  layoutTemplate === key
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <IconComponent className="w-6 h-6 mx-auto mb-2 text-gray-600 dark:text-gray-400" />
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {template.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {template.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Widget Library */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
          Available Widgets
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {availableWidgets.map((widget) => {
            const isAdded = localLayout.some(w => w.id.startsWith(widget.id));
            return (
              <div
                key={widget.id}
                className={`p-3 rounded-lg border transition-all ${
                  isAdded 
                    ? 'border-green-200 bg-green-50 dark:bg-green-900/20' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {widget.title}
                  </div>
                  {!isAdded && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addWidget(widget)}
                      className="p-1 h-6 w-6"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {widget.description}
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  {widget.category}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Layout */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
          Current Layout ({localLayout.length} widgets)
        </h3>
        
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="dashboard-widgets">
            {(provided, snapshot) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`grid gap-4 ${
                  layoutTemplates[layoutTemplate]?.columns === 4 
                    ? 'grid-cols-4' 
                    : layoutTemplates[layoutTemplate]?.columns === 2 
                    ? 'grid-cols-2' 
                    : 'grid-cols-3'
                } ${
                  snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                } p-4 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 min-h-[400px]`}
              >
                {localLayout.map((widget, index) => (
                  <Draggable 
                    key={widget.id} 
                    draggableId={widget.id} 
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`${getWidgetSizeClasses(widget.size)} ${
                          snapshot.isDragging ? 'shadow-lg rotate-1' : ''
                        } ${widget.visible ? '' : 'opacity-50'}`}
                      >
                        <div className="h-full bg-white dark:bg-gray-800 rounded-lg border shadow-sm">
                          {/* Widget Header */}
                          <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2">
                              <div {...provided.dragHandleProps}>
                                <Grip className="w-4 h-4 text-gray-400 cursor-grab hover:cursor-grabbing" />
                              </div>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {widget.title}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              {/* Size Selector */}
                              <select
                                value={widget.size}
                                onChange={(e) => resizeWidget(widget.id, e.target.value)}
                                className="text-xs border border-gray-200 dark:border-gray-600 rounded px-1 py-0.5 bg-white dark:bg-gray-700"
                              >
                                {sizeOptions.map(size => (
                                  <option key={size.value} value={size.value}>
                                    {size.label}
                                  </option>
                                ))}
                              </select>
                              
                              {/* Visibility Toggle */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleWidgetVisibility(widget.id)}
                                className="p-1 h-6 w-6"
                              >
                                {widget.visible ? (
                                  <Eye className="w-3 h-3" />
                                ) : (
                                  <EyeOff className="w-3 h-3" />
                                )}
                              </Button>
                              
                              {/* Remove Widget */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeWidget(widget.id)}
                                className="p-1 h-6 w-6 text-red-500 hover:text-red-700"
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          
                          {/* Widget Content Preview */}
                          <div className="p-4">
                            <div className="h-20 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {widget.title} Preview
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
};

export default DashboardPersonalization;
