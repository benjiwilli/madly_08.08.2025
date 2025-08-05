import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  ScatterChart,
  Scatter,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, 
  Activity, 
  AlertTriangle, 
  BarChart3,
  Zap,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react';
import { getAnalyticsPatterns } from '../../utils/analytics';

const PatternVisualization = ({ 
  streamId = 'dashboard_main',
  data = [],
  refreshInterval = 10000,
  showControls = true,
  height = 300,
  debug = false
}) => {
  const [patterns, setPatterns] = useState([]);
  const [selectedPattern, setSelectedPattern] = useState(null);
  // NEW: ensure default selection when patterns list updates (fixes empty visualization)
  useEffect(() => {
    if (!selectedPattern && patterns.length > 0) {
      const mostSignificant = [...patterns].sort((a, b) => (b.significance || 0) - (a.significance || 0))[0] || patterns[0];
      setSelectedPattern(mostSignificant);
    } else if (selectedPattern) {
      const match = patterns.find(p => p.id === selectedPattern.id) || null;
      if (!match && patterns.length > 0) {
        setSelectedPattern(patterns[0]);
      }
    }
  }, [patterns, selectedPattern]); 
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('combined'); // 'combined', 'trends', 'anomalies', 'statistical'
  const [timeWindow, setTimeWindow] = useState(50);
  const [sensitivity, setSensitivity] = useState(0.5);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const processPatterns = useCallback((rawPatterns) => {
    return rawPatterns.map(pattern => ({
      ...pattern,
      id: pattern.id || `pattern_${Date.now()}_${Math.random()}`,
      significance: calculatePatternSignificance(pattern),
      visualization: prepareVisualizationData(pattern),
      color: getPatternColor(pattern.type),
      icon: getPatternIcon(pattern.type)
    })).sort((a, b) => b.significance - a.significance);
  }, []);

  const loadPatterns = useCallback(async () => {
    try {
      setLoading(true);
      if (debug) {
        console.log('PatternVisualization: Loading patterns for stream:', streamId, 'window:', timeWindow, 'sensitivity:', sensitivity);
      }
      const patternData = getAnalyticsPatterns(streamId);
      
      if (debug) {
        console.log('PatternVisualization: Raw pattern data:', patternData);
      }
      
      // Handle different data structures that might be returned
      let rawPatterns = [];
      if (patternData) {
        if (Array.isArray(patternData)) {
          rawPatterns = patternData;
        } else if (patternData.patterns && Array.isArray(patternData.patterns)) {
          rawPatterns = patternData.patterns;
        } else if (Array.isArray(patternData.data)) {
          rawPatterns = patternData.data;
        } else {
          console.warn('Unexpected pattern data structure:', patternData);
          rawPatterns = [];
        }
      }
      
      if (debug) {
        console.log('PatternVisualization: Processed raw patterns:', rawPatterns);
      }
      
      // Process and enhance patterns, or generate sample patterns if none available
      let processedPatterns = processPatterns(rawPatterns);
      
      // If no patterns found, generate sample patterns for demonstration
      if (processedPatterns.length === 0) {
        console.log('No patterns found, generating sample patterns for demonstration');
        processedPatterns = generateSamplePatterns();
      }
      
      if (debug) {
        console.log('PatternVisualization: Final processed patterns:', processedPatterns);
      }
      
      setPatterns(processedPatterns);
      
      // Auto-select most significant pattern
      if (processedPatterns.length > 0 && !selectedPattern) {
        const mostSignificant = processedPatterns.reduce((prev, current) =>
          ((current.significance || 0) > (prev.significance || 0)) ? current : prev
        , processedPatterns[0]);
        setSelectedPattern(mostSignificant);
      } else if (processedPatterns.length > 0 && selectedPattern) {
        // if selection no longer exists (e.g., ids regenerated), fall back gracefully
        const stillExists = processedPatterns.find(p => p.id === selectedPattern.id);
        if (!stillExists) setSelectedPattern(processedPatterns[0]);
      }
      
    } catch (error) {
      console.error('Error loading patterns:', error);
      // Fallback to sample patterns on error
      const samplePatterns = generateSamplePatterns();
      setPatterns(samplePatterns);
      if (samplePatterns.length > 0) {
        setSelectedPattern(samplePatterns[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [debug, sensitivity, streamId, timeWindow, selectedPattern, processPatterns]);

  useEffect(() => {
    loadPatterns();
    if (autoRefresh) {
      const interval = setInterval(loadPatterns, refreshInterval);
      return () => clearInterval(interval);
    }
    // also respond to global refresh broadcasts
    const onRefresh = (e) => {
      const detail = e?.detail || {};
      if (!detail.streamId || detail.streamId === streamId) {
        console.log('Pattern visualization received refresh event for stream:', streamId);
        loadPatterns();
      }
    };
    window.addEventListener('analytics:refresh', onRefresh);
    return () => window.removeEventListener('analytics:refresh', onRefresh);
  }, [streamId, timeWindow, sensitivity, autoRefresh, refreshInterval, loadPatterns]);

  const generateSamplePatterns = () => {
    const now = Date.now();
    return [
      {
        id: 'trend_1',
        type: 'trend',
        direction: 'increasing',
        strength: 0.85,
        description: 'Strong upward trend in user engagement over the past 2 hours',
        dataPoints: Array.from({ length: 30 }, (_, i) => ({
          value: 40 + (i * 1.5) + Math.random() * 10,
          timestamp: now - (30 - i) * 60000,
          confidence: 0.7 + Math.random() * 0.2
        })),
        confidence: 0.85,
        duration: '2h',
        category: 'engagement'
      },
      {
        id: 'volatility_1',
        type: 'volatility',
        level: 'high',
        description: 'Increased volatility detected in performance metrics',
        dataPoints: Array.from({ length: 25 }, (_, i) => ({
          value: 60 + Math.sin(i * 0.5) * 20 + Math.random() * 15,
          timestamp: now - (25 - i) * 120000,
          confidence: 0.6 + Math.random() * 0.3
        })),
        confidence: 0.72,
        duration: '50m',
        category: 'performance'
      },
      {
        id: 'outliers_1',
        type: 'outliers',
        count: 3,
        description: 'Anomalous data points detected in the last 30 minutes',
        dataPoints: Array.from({ length: 20 }, (_, i) => {
          const isOutlier = i === 5 || i === 12 || i === 17;
          return {
            value: isOutlier ? 90 + Math.random() * 20 : 45 + Math.random() * 15,
            timestamp: now - (20 - i) * 90000,
            anomaly: isOutlier,
            confidence: isOutlier ? 0.9 : 0.6
          };
        }),
        confidence: 0.78,
        duration: '30m',
        category: 'anomaly'
      },
      {
        id: 'seasonality_1',
        type: 'seasonality',
        pattern: 'daily',
        description: 'Daily recurring pattern identified in system activity',
        dataPoints: Array.from({ length: 48 }, (_, i) => ({
          value: 50 + Math.sin((i / 48) * 2 * Math.PI) * 20 + Math.random() * 8,
          timestamp: now - (48 - i) * 30000,
          predicted: true,
          confidence: 0.65 + Math.random() * 0.2
        })),
        confidence: 0.68,
        duration: '24h',
        category: 'temporal'
      }
    ];
  };

  const calculatePatternSignificance = (pattern) => {
    let significance = 0;
    
    switch (pattern.type) {
      case 'trend':
        significance = pattern.strength || 0.5;
        break;
      case 'volatility':
        significance = pattern.level === 'high' ? 0.8 : pattern.level === 'medium' ? 0.6 : 0.4;
        break;
      case 'outliers':
        significance = Math.min(1, (pattern.count || 0) / 5);
        break;
      case 'seasonality':
        significance = pattern.confidence || 0.5;
        break;
      default:
        significance = 0.5;
    }
    
    return Math.max(0, Math.min(1, significance));
  };

  const prepareVisualizationData = (pattern) => {
    // Convert pattern data to chart-friendly format
    if (pattern.dataPoints && Array.isArray(pattern.dataPoints)) {
      return pattern.dataPoints.map((point, index) => ({
        index,
        value: Number(point.value || point) || 0,
        timestamp: point.timestamp || Date.now() - (pattern.dataPoints.length - index) * 60000,
        predicted: point.predicted,
        anomaly: point.anomaly || false,
        confidence: point.confidence || 0.5
      }));
    }
    return [];
  };

  const getPatternColor = (type) => {
    const colors = {
      trend: '#3B82F6',
      volatility: '#F59E0B', 
      outliers: '#EF4444',
      seasonality: '#10B981',
      anomaly: '#8B5CF6',
      statistical: '#06B6D4'
    };
    return colors[type] || '#6B7280';
  };

  const getPatternIcon = (type) => {
    // Validate imported icons; fallback to Activity when an icon is missing/undefined
    const safe = (Icon) => (typeof Icon === 'function' || typeof Icon === 'object') ? Icon : Activity;
    const icons = {
      trend: safe(TrendingUp),
      volatility: safe(Activity),
      outliers: safe(AlertTriangle),
      seasonality: safe(BarChart3),
      anomaly: safe(Zap),
      statistical: safe(Eye)
    };
    return icons[type] || safe(Activity);
  };

  const filteredPatterns = useMemo(() => {
    if (viewMode === 'combined') return patterns;
    return patterns.filter(pattern => {
      switch (viewMode) {
        case 'trends':
          return pattern.type === 'trend';
        case 'anomalies':
          return pattern.type === 'outliers' || pattern.type === 'anomaly';
        case 'statistical':
          return pattern.type === 'statistical' || pattern.type === 'volatility';
        default:
          return true;
      }
    });
  }, [patterns, viewMode]);

  const chartData = useMemo(() => {
    if (!selectedPattern) return [];
    // Some code paths create patterns without precomputed visualization.
    // Fall back to preparing it from dataPoints to ensure charts render.
    if (selectedPattern.visualization && selectedPattern.visualization.length > 0) {
      return selectedPattern.visualization;
    }
    if (selectedPattern.dataPoints && selectedPattern.dataPoints.length > 0) {
      return prepareVisualizationData(selectedPattern);
    }
    return [];
  }, [selectedPattern]);

  const renderChart = () => {
    if (!selectedPattern) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No pattern selected</p>
            <p className="text-sm">Select a pattern to view visualization</p>
          </div>
        </div>
      );
    }

    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No data available for visualization</p>
            <p className="text-sm">Pattern: {selectedPattern.type}</p>
            {debug && (
              <p className="text-xs text-gray-400 mt-2">
                Debug: Selected pattern has no chart data
              </p>
            )}
          </div>
        </div>
      );
    }

    const chartProps = {
      data: chartData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    if (debug) {
      console.log('PatternVisualization: Rendering chart for pattern:', selectedPattern.type, 'with data:', chartData);
    }

    // Safe tooltip formatters to avoid runtime errors when value is not a number
    const safeValue = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? n.toFixed(2) : String(v ?? '');
    };

    switch (selectedPattern.type) {
      case 'trend':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [safeValue(value), name]}
                labelFormatter={(index) => `Point ${index}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={selectedPattern.color}
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Actual Value"
                isAnimationActive={false}
              />
              {selectedPattern.direction ? (
                <ReferenceLine 
                  stroke={selectedPattern.direction === 'increasing' ? '#10B981' : '#EF4444'}
                  strokeDasharray="5 5"
                />
              ) : null}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'volatility':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip formatter={(value, name) => [safeValue(value), name]} />
              <Legend />
              {(!chartData || chartData.length === 0) ? (
                <ReferenceLine y={0} stroke="#e5e7eb" />
              ) : null}
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={selectedPattern.color}
                fill={selectedPattern.color}
                fillOpacity={0.3}
                name="Value"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'outliers':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <ScatterChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip formatter={(value, name) => [safeValue(value), name]} />
              <Legend />
              {(!chartData || chartData.length === 0) ? (
                <ReferenceLine y={0} stroke="#e5e7eb" />
              ) : null}
              <Scatter 
                dataKey="value" 
                fill={selectedPattern.color}
                name="Data Points"
                isAnimationActive={false}
              />
              {/* Highlight outliers */}
              <Scatter 
                data={chartData.filter(d => d.anomaly)}
                dataKey="value" 
                fill="#EF4444"
                name="Outliers"
                isAnimationActive={false}
              />
            </ScatterChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip formatter={(value, name) => [safeValue(value), name]} />
              <Legend />
              {(!chartData || chartData.length === 0) ? (
                <ReferenceLine y={0} stroke="#e5e7eb" />
              ) : null}
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={selectedPattern.color}
                strokeWidth={2}
                name="Value"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  const exportPattern = () => {
    if (!selectedPattern) return;
    
    const exportData = {
      pattern: selectedPattern,
      data: chartData,
      metadata: {
        exportedAt: new Date().toISOString(),
        streamId,
        viewMode
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pattern_${selectedPattern.type}_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
            <span className="ml-2 text-gray-600">Analyzing patterns...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      {showControls && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium">View:</label>
                  <select 
                    value={viewMode} 
                    onChange={(e) => setViewMode(e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  >
                    <option value="combined">All Patterns</option>
                    <option value="trends">Trends Only</option>
                    <option value="anomalies">Anomalies</option>
                    <option value="statistical">Statistical</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium">Window:</label>
                  <input
                    type="range"
                    min="20"
                    max="200"
                    value={timeWindow}
                    onChange={(e) => setTimeWindow(Number(e.target.value))}
                    className="w-20"
                  />
                  <span className="text-sm text-gray-600">{timeWindow}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className="flex items-center space-x-1"
                >
                  <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
                  <span>{autoRefresh ? 'Auto' : 'Manual'}</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={exportPattern}
                  disabled={!selectedPattern}
                  className="flex items-center space-x-1"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pattern List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Detected Patterns</span>
              <Badge variant="outline">{filteredPatterns.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredPatterns.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Activity className="w-6 h-6 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No patterns detected</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredPatterns.map((pattern) => {
                  const IconComponent = pattern.icon;
                  const isSelected = selectedPattern?.id === pattern.id;
                  
                  return (
                    <div
                      key={pattern.id}
                      onClick={() => setSelectedPattern(pattern)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-blue-50 border-2 border-blue-200' 
                          : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <IconComponent 
                          className="w-5 h-5 mt-1" 
                          style={{ color: pattern.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm capitalize">
                              {pattern.type.replace('_', ' ')}
                            </h4>
                            <Badge 
                              variant={pattern.significance > 0.7 ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {Math.round(pattern.significance * 100)}%
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 truncate">
                            {pattern.description || 'Pattern detected in data'}
                          </p>
                          {pattern.strength && (
                            <div className="mt-2">
                              <div className="flex justify-between text-xs text-gray-500 mb-1">
                                <span>Strength</span>
                                <span>{Math.round(pattern.strength * 100)}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-1">
                                <div 
                                  className="h-1 rounded-full" 
                                  style={{ 
                                    width: `${pattern.strength * 100}%`,
                                    backgroundColor: pattern.color
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Visualization */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Pattern Visualization</span>
              {selectedPattern && (
                <Badge style={{ backgroundColor: selectedPattern.color, color: 'white' }}>
                  {selectedPattern.type}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderChart()}
            
            {selectedPattern && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm mb-2">Pattern Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <span className="ml-2 font-medium capitalize">{selectedPattern.type}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Significance:</span>
                    <span className="ml-2 font-medium">{Math.round(selectedPattern.significance * 100)}%</span>
                  </div>
                  {selectedPattern.direction && (
                    <div>
                      <span className="text-gray-600">Direction:</span>
                      <span className="ml-2 font-medium capitalize">{selectedPattern.direction}</span>
                    </div>
                  )}
                  {selectedPattern.strength && (
                    <div>
                      <span className="text-gray-600">Strength:</span>
                      <span className="ml-2 font-medium">{Math.round(selectedPattern.strength * 100)}%</span>
                    </div>
                  )}
                </div>
                {selectedPattern.description && (
                  <div className="mt-2">
                    <span className="text-gray-600">Description:</span>
                    <p className="text-sm mt-1">{selectedPattern.description}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PatternVisualization;
