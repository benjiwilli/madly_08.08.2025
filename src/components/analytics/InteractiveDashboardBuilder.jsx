import React, { useState, useCallback, useRef, useMemo } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import Icon from '../AppIcon';
import {
  Plus,
  Settings,
  Save,
  Download,
  Upload,
  Grid3X3,
  Maximize2,
  Minimize2,
  RotateCcw,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Move,
  BarChart3,
  LineChart,
  PieChart,
  Activity,
  TrendingUp,
  Target,
  DollarSign
} from 'lucide-react';

const WIDGET_TYPES = {
  KPI_CARD: 'kpi_card',
  BAR_CHART: 'bar_chart',
  LINE_CHART: 'line_chart',
  PIE_CHART: 'pie_chart',
  AREA_CHART: 'area_chart',
  COMPOSED_CHART: 'composed_chart',
  TABLE: 'table',
  TEXT: 'text',
  METRIC: 'metric'
};

const GRID_COLS = 12;
const GRID_ROWS = 20;

// Widget Library Component
const WidgetLibrary = ({ onAddWidget, isCollapsed, onToggleCollapse }) => {
  const widgets = [
    {
      type: WIDGET_TYPES.KPI_CARD,
      name: 'KPI Card',
      description: 'Key performance indicator display',
      icon: Target,
      color: '#3B82F6',
      defaultSize: { w: 3, h: 2 }
    },
    {
      type: WIDGET_TYPES.BAR_CHART,
      name: 'Bar Chart',
      description: 'Comparative data visualization',
      icon: BarChart3,
      color: '#10B981',
      defaultSize: { w: 6, h: 4 }
    },
    {
      type: WIDGET_TYPES.LINE_CHART,
      name: 'Line Chart',
      description: 'Trend analysis over time',
      icon: LineChart,
      color: '#F59E0B',
      defaultSize: { w: 6, h: 4 }
    },
    {
      type: WIDGET_TYPES.PIE_CHART,
      name: 'Pie Chart',
      description: 'Proportional data distribution',
      icon: PieChart,
      color: '#EF4444',
      defaultSize: { w: 4, h: 4 }
    },
    {
      type: WIDGET_TYPES.AREA_CHART,
      name: 'Area Chart',
      description: 'Volume data over time',
      icon: Activity,
      color: '#8B5CF6',
      defaultSize: { w: 6, h: 4 }
    },
    {
      type: WIDGET_TYPES.METRIC,
      name: 'Metric Display',
      description: 'Single value metric',
      icon: TrendingUp,
      color: '#06B6D4',
      defaultSize: { w: 2, h: 2 }
    }
  ];

  const DraggableWidget = ({ widget }) => {
    const [{ isDragging }, drag] = useDrag({
      type: 'widget',
      item: {
        type: 'new-widget',
        widgetType: widget.type,
        name: widget.name,
        defaultSize: widget.defaultSize
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging()
      })
    });

    return (
      <div
        ref={drag}
        className={`p-3 bg-card border border-border rounded-lg cursor-grab hover:border-primary/50 hover:shadow-sm transition-all ${
          isDragging ? 'opacity-50' : ''
        }`}
        onClick={() => onAddWidget(widget)}
      >
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${widget.color}15`, color: widget.color }}
          >
            <widget.icon size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-foreground truncate">{widget.name}</h4>
            <p className="text-xs text-muted-foreground truncate">{widget.description}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className={`transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-80'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <CardTitle className="text-lg">Widget Library</CardTitle>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="ml-auto"
          >
            {isCollapsed ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </Button>
        </div>
      </CardHeader>
      {!isCollapsed && (
        <CardContent className="pt-0">
          <div className="space-y-2">
            {widgets.map((widget, index) => (
              <DraggableWidget key={index} widget={widget} />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
};

// Dashboard Grid Component
const DashboardGrid = ({ 
  widgets, 
  onUpdateWidget, 
  onRemoveWidget, 
  onSelectWidget, 
  selectedWidget,
  gridCols = GRID_COLS,
  gridRows = GRID_ROWS 
}) => {
  const gridRef = useRef(null);

  const [{ isOver }, drop] = useDrop({
    accept: 'widget',
    drop: (item, monitor) => {
      if (item.type === 'new-widget') {
        const gridRect = gridRef.current?.getBoundingClientRect();
        const clientOffset = monitor.getClientOffset();
        
        if (gridRect && clientOffset) {
          const cellWidth = gridRect.width / gridCols;
          const cellHeight = 60; // Fixed cell height
          
          const x = Math.max(0, Math.min(
            gridCols - item.defaultSize.w,
            Math.floor((clientOffset.x - gridRect.left) / cellWidth)
          ));
          const y = Math.max(0, Math.floor((clientOffset.y - gridRect.top) / cellHeight));
          
          const newWidget = {
            id: `widget-${Date.now()}`,
            type: item.widgetType,
            name: item.name,
            x,
            y,
            w: item.defaultSize.w,
            h: item.defaultSize.h,
            config: {
              title: item.name,
              dataSource: 'portfolio',
              showBorder: true,
              backgroundColor: '#ffffff'
            }
          };
          
          onUpdateWidget(newWidget);
        }
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  });

  const DraggableWidget = ({ widget }) => {
    const [{ isDragging }, drag] = useDrag({
      type: 'widget',
      item: { type: 'existing-widget', widget },
      collect: (monitor) => ({
        isDragging: monitor.isDragging()
      })
    });

    const isSelected = selectedWidget?.id === widget.id;

    const handleResize = (direction, delta) => {
      const updatedWidget = { ...widget };
      
      switch (direction) {
        case 'se': // Southeast (bottom-right)
          updatedWidget.w = Math.max(1, widget.w + delta.x);
          updatedWidget.h = Math.max(1, widget.h + delta.y);
          break;
        case 'e': // East (right)
          updatedWidget.w = Math.max(1, widget.w + delta.x);
          break;
        case 's': // South (bottom)
          updatedWidget.h = Math.max(1, widget.h + delta.y);
          break;
      }
      
      // Ensure widget doesn't exceed grid bounds
      updatedWidget.w = Math.min(updatedWidget.w, gridCols - widget.x);
      updatedWidget.h = Math.min(updatedWidget.h, gridRows - widget.y);
      
      onUpdateWidget(updatedWidget);
    };

    return (
      <div
        ref={drag}
        className={`absolute bg-card border rounded-lg shadow-sm transition-all cursor-move ${
          isSelected ? 'border-primary shadow-lg ring-2 ring-primary/20' : 'border-border hover:border-primary/50'
        } ${isDragging ? 'opacity-50' : ''}`}
        style={{
          left: `${(widget.x / gridCols) * 100}%`,
          top: `${widget.y * 60}px`,
          width: `${(widget.w / gridCols) * 100}%`,
          height: `${widget.h * 60}px`,
          minHeight: '120px'
        }}
        onClick={() => onSelectWidget(widget)}
      >
        {/* Widget Header */}
        <div className="flex items-center justify-between p-2 border-b border-border bg-muted/20">
          <div className="flex items-center space-x-2">
            <Icon name="Move" size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-foreground truncate">
              {widget.config?.title || widget.name}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onSelectWidget(widget);
              }}
              className="w-6 h-6 p-0"
            >
              <Settings size={12} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveWidget(widget.id);
              }}
              className="w-6 h-6 p-0 text-destructive hover:text-destructive"
            >
              <Trash2 size={12} />
            </Button>
          </div>
        </div>

        {/* Widget Content */}
        <div className="p-3 h-full">
          <WidgetContent widget={widget} />
        </div>

        {/* Resize Handles */}
        {isSelected && (
          <>
            <div
              className="absolute bottom-0 right-0 w-3 h-3 bg-primary cursor-se-resize"
              onMouseDown={(e) => {
                e.preventDefault();
                const startX = e.clientX;
                const startY = e.clientY;
                
                const handleMouseMove = (e) => {
                  const deltaX = Math.round((e.clientX - startX) / (gridRef.current.offsetWidth / gridCols));
                  const deltaY = Math.round((e.clientY - startY) / 60);
                  handleResize('se', { x: deltaX, y: deltaY });
                };
                
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            />
          </>
        )}
      </div>
    );
  };

  const gridBackground = useMemo(() => {
    const lines = [];
    const cellWidth = 100 / gridCols;
    
    // Vertical lines
    for (let i = 0; i <= gridCols; i++) {
      lines.push(
        <div
          key={`v-${i}`}
          className="absolute border-l border-muted-foreground/10"
          style={{
            left: `${i * cellWidth}%`,
            top: 0,
            height: '100%'
          }}
        />
      );
    }
    
    // Horizontal lines
    for (let i = 0; i <= gridRows; i++) {
      lines.push(
        <div
          key={`h-${i}`}
          className="absolute border-t border-muted-foreground/10"
          style={{
            top: `${i * 60}px`,
            left: 0,
            width: '100%'
          }}
        />
      );
    }
    
    return lines;
  }, [gridCols, gridRows]);

  return (
    <div
      ref={(node) => {
        drop(node);
        gridRef.current = node;
      }}
      className={`relative bg-muted/5 min-h-[800px] transition-all ${
        isOver ? 'bg-primary/5 border-2 border-dashed border-primary/30' : ''
      }`}
      style={{ height: `${gridRows * 60}px` }}
    >
      {/* Grid Background */}
      {gridBackground}
      
      {/* Widgets */}
      {widgets.map((widget) => (
        <DraggableWidget key={widget.id} widget={widget} />
      ))}
      
      {/* Empty State */}
      {widgets.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <Grid3X3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Build Your Dashboard</h3>
            <p className="text-muted-foreground mb-4">
              Drag widgets from the library to start building your custom dashboard
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Widget Content Renderer
const WidgetContent = ({ widget }) => {
  const renderSampleChart = () => {
    const sampleData = [
      { name: 'Q1', value: 2400 },
      { name: 'Q2', value: 3600 },
      { name: 'Q3', value: 3200 },
      { name: 'Q4', value: 4200 }
    ];

    switch (widget.type) {
      case WIDGET_TYPES.KPI_CARD:
        return (
          <div className="h-full flex flex-col justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">$4.2M</div>
              <div className="text-sm text-muted-foreground">Total Value</div>
              <div className="text-xs text-emerald-600 mt-1">+12.5% ↗</div>
            </div>
          </div>
        );
      
      case WIDGET_TYPES.METRIC:
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="text-xl font-bold text-foreground">24.8%</div>
              <div className="text-xs text-muted-foreground">IRR</div>
            </div>
          </div>
        );
      
      case WIDGET_TYPES.BAR_CHART:
        return (
          <div className="h-full flex items-end justify-around space-x-1 p-2">
            {sampleData.map((item, index) => (
              <div key={index} className="flex flex-col items-center space-y-1 flex-1">
                <div
                  className="bg-primary rounded-t w-full"
                  style={{ 
                    height: `${(item.value / 5000) * 100}%`,
                    minHeight: '4px'
                  }}
                />
                <span className="text-xs text-muted-foreground">{item.name}</span>
              </div>
            ))}
          </div>
        );
      
      case WIDGET_TYPES.LINE_CHART:
        return (
          <div className="h-full flex items-center justify-center">
            <svg width="100%" height="60" className="text-primary">
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                points="10,40 40,30 70,35 100,20"
              />
              {[10, 40, 70, 100].map((x, i) => (
                <circle key={i} cx={x} cy={[40, 30, 35, 20][i]} r="3" fill="currentColor" />
              ))}
            </svg>
          </div>
        );
      
      case WIDGET_TYPES.PIE_CHART:
        return (
          <div className="h-full flex items-center justify-center">
            <svg width="60" height="60" className="text-primary">
              <circle cx="30" cy="30" r="25" fill="none" stroke="#e5e7eb" strokeWidth="8" />
              <circle
                cx="30"
                cy="30"
                r="25"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="110"
                strokeDashoffset="25"
                transform="rotate(-90 30 30)"
              />
            </svg>
          </div>
        );
      
      default:
        return (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <div className="text-xs">Sample Widget</div>
            </div>
          </div>
        );
    }
  };

  return renderSampleChart();
};

// Widget Configuration Panel
const ConfigurationPanel = ({ widget, onUpdateConfig, onClose }) => {
  const [config, setConfig] = useState(widget?.config || {});

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onUpdateConfig(widget.id, newConfig);
  };

  if (!widget) return null;

  return (
    <Card className="w-80">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Widget Settings</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <Icon name="X" size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Title</label>
          <input
            type="text"
            value={config.title || ''}
            onChange={(e) => handleConfigChange('title', e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-md text-sm"
            placeholder="Widget title"
          />
        </div>
        
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Data Source</label>
          <select
            value={config.dataSource || 'portfolio'}
            onChange={(e) => handleConfigChange('dataSource', e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-md text-sm"
          >
            <option value="portfolio">Portfolio Data</option>
            <option value="deals">Deal Data</option>
            <option value="performance">Performance Data</option>
            <option value="market">Market Data</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Background Color</label>
          <input
            type="color"
            value={config.backgroundColor || '#ffffff'}
            onChange={(e) => handleConfigChange('backgroundColor', e.target.value)}
            className="w-full h-10 border border-border rounded-md cursor-pointer"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="showBorder"
            checked={config.showBorder !== false}
            onChange={(e) => handleConfigChange('showBorder', e.target.checked)}
            className="rounded"
          />
          <label htmlFor="showBorder" className="text-sm text-foreground">Show Border</label>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Interactive Dashboard Builder Component
const InteractiveDashboardBuilder = () => {
  const [widgets, setWidgets] = useState([]);
  const [selectedWidget, setSelectedWidget] = useState(null);
  const [isLibraryCollapsed, setIsLibraryCollapsed] = useState(false);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [dashboardName, setDashboardName] = useState('My Dashboard');
  const [previewMode, setPreviewMode] = useState(false);

  const handleAddWidget = useCallback((widgetType) => {
    const newWidget = {
      id: `widget-${Date.now()}`,
      type: widgetType.type,
      name: widgetType.name,
      x: 0,
      y: Math.max(0, ...widgets.map(w => w.y + w.h), 0),
      w: widgetType.defaultSize.w,
      h: widgetType.defaultSize.h,
      config: {
        title: widgetType.name,
        dataSource: 'portfolio',
        showBorder: true,
        backgroundColor: '#ffffff'
      }
    };
    
    setWidgets(prev => [...prev, newWidget]);
  }, [widgets]);

  const handleUpdateWidget = useCallback((updatedWidget) => {
    setWidgets(prev => {
      const existingIndex = prev.findIndex(w => w.id === updatedWidget.id);
      if (existingIndex >= 0) {
        const newWidgets = [...prev];
        newWidgets[existingIndex] = updatedWidget;
        return newWidgets;
      } else {
        return [...prev, updatedWidget];
      }
    });
  }, []);

  const handleRemoveWidget = useCallback((widgetId) => {
    setWidgets(prev => prev.filter(w => w.id !== widgetId));
    if (selectedWidget?.id === widgetId) {
      setSelectedWidget(null);
      setShowConfigPanel(false);
    }
  }, [selectedWidget]);

  const handleSelectWidget = useCallback((widget) => {
    setSelectedWidget(widget);
    setShowConfigPanel(true);
  }, []);

  const handleUpdateConfig = useCallback((widgetId, config) => {
    setWidgets(prev => prev.map(w => 
      w.id === widgetId ? { ...w, config: { ...w.config, ...config } } : w
    ));
  }, []);

  const handleSaveDashboard = useCallback(() => {
    const dashboardData = {
      name: dashboardName,
      widgets,
      createdAt: new Date().toISOString(),
      version: '1.0'
    };
    
    localStorage.setItem(`dashboard_${Date.now()}`, JSON.stringify(dashboardData));
    
    // Show success notification
    alert('Dashboard saved successfully!');
  }, [dashboardName, widgets]);

  const handleExportDashboard = useCallback(() => {
    const dashboardData = {
      name: dashboardName,
      widgets,
      createdAt: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(dashboardData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${dashboardName.replace(/\s+/g, '_')}_dashboard.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [dashboardName, widgets]);

  const handleLoadDashboard = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const dashboardData = JSON.parse(e.target?.result);
        setDashboardName(dashboardData.name || 'Imported Dashboard');
        setWidgets(dashboardData.widgets || []);
        setSelectedWidget(null);
        setShowConfigPanel(false);
      } catch (error) {
        alert('Error loading dashboard file');
      }
    };
    reader.readAsText(file);
  }, []);

  const handleResetDashboard = useCallback(() => {
    if (window.confirm && window.confirm('Are you sure you want to clear the dashboard?')) {
      setWidgets([]);
      setSelectedWidget(null);
      setShowConfigPanel(false);
    }
  }, []);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-screen flex flex-col bg-background">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-card">
          <div className="flex items-center space-x-4">
            <input
              type="text"
              value={dashboardName}
              onChange={(e) => setDashboardName(e.target.value)}
              className="text-xl font-bold bg-transparent border-none outline-none text-foreground"
            />
            <Badge variant="outline">
              {widgets.length} widgets
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center space-x-1"
            >
              {previewMode ? <EyeOff size={16} /> : <Eye size={16} />}
              <span>{previewMode ? 'Edit' : 'Preview'}</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetDashboard}
              className="flex items-center space-x-1"
            >
              <RotateCcw size={16} />
              <span>Reset</span>
            </Button>
            
            <input
              type="file"
              accept=".json"
              onChange={handleLoadDashboard}
              className="hidden"
              id="load-dashboard"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => document.getElementById('load-dashboard')?.click()}
              className="flex items-center space-x-1"
            >
              <Upload size={16} />
              <span>Load</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportDashboard}
              className="flex items-center space-x-1"
            >
              <Download size={16} />
              <span>Export</span>
            </Button>
            
            <Button
              variant="default"
              size="sm"
              onClick={handleSaveDashboard}
              className="flex items-center space-x-1"
            >
              <Save size={16} />
              <span>Save</span>
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Widget Library */}
          {!previewMode && (
            <WidgetLibrary
              onAddWidget={handleAddWidget}
              isCollapsed={isLibraryCollapsed}
              onToggleCollapse={() => setIsLibraryCollapsed(!isLibraryCollapsed)}
            />
          )}

          {/* Dashboard Grid */}
          <div className="flex-1 overflow-auto p-4">
            <DashboardGrid
              widgets={widgets}
              onUpdateWidget={handleUpdateWidget}
              onRemoveWidget={handleRemoveWidget}
              onSelectWidget={handleSelectWidget}
              selectedWidget={selectedWidget}
            />
          </div>

          {/* Configuration Panel */}
          {!previewMode && showConfigPanel && selectedWidget && (
            <ConfigurationPanel
              widget={selectedWidget}
              onUpdateConfig={handleUpdateConfig}
              onClose={() => setShowConfigPanel(false)}
            />
          )}
        </div>
      </div>
    </DndProvider>
  );
};

export default InteractiveDashboardBuilder;