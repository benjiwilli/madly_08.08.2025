import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BarChart3, Play, Pause, RotateCcw, Download, Zap, Target, Activity, Brain, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { 
  Line, 
  Area, 
  Bar,
  ComposedChart,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Brush
} from 'recharts';
import { Badge } from '../ui/Badge';
import RealTimeInsights from './RealTimeInsights';
import PatternVisualization from './PatternVisualization';
import { 
  createDashboardAnalytics, 
  getAnalyticsMetrics,
  getAnalyticsStatus
} from '../../utils/analytics';
import { 
  getDashboardRecommendations 
} from '../../utils/recommendations';

const trackUserEvent = (..._args) => {};

// Debug import check (moved after imports)
if (import.meta.env?.DEV) {
  console.debug('TrendingUp import check:', typeof TrendingUp);
}

const InteractiveAnalyticsDashboard = ({ 
  dealId = null,
  userId = 'default',
  embedded = false,
  onInsightAction = null
}) => {
  // State management
  const [activeView, setActiveView] = useState('overview');
  const [isPlaying, setIsPlaying] = useState(true);
  const [refreshRate, setRefreshRate] = useState(5000);
  
  // Data state
  const [metrics, setMetrics] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [appliedRecommendations, setAppliedRecommendations] = useState(() => {
    try {
      const saved = localStorage.getItem('applied_recommendations');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [dismissedRecommendations, setDismissedRecommendations] = useState(() => {
    try {
      const saved = localStorage.getItem('dismissed_recommendations');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [systemStatus, setSystemStatus] = useState({});
  
  // Refs
  const dashboardAnalytics = useRef(null);
  const intervalRef = useRef(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Define callback functions first to avoid hoisting issues
  const loadMetrics = useCallback(async () => {
    try {
      const metricsData = getAnalyticsMetrics();
      setMetrics(metricsData);
    } catch (error) {
      console.error('Error loading metrics:', error);
    }
  }, []);

  const loadRecommendations = useCallback(async () => {
    try {
      const recs = await getDashboardRecommendations(userId, {
        limit: 8,
        dealId,
        context: { embedded }
      });
      // Filter out dismissed and mark applied
      const filtered = recs.filter(r => !dismissedRecommendations.includes(r.id));
      setRecommendations(filtered.map(r => ({
        ...r,
        _applied: appliedRecommendations.includes(r.id)
      })));
    } catch (error) {
      console.error('Error loading recommendations:', error);
    }
  }, [userId, dealId, embedded, dismissedRecommendations, appliedRecommendations]);

  const loadSystemStatus = useCallback(async () => {
    try {
      const status = getAnalyticsStatus();
      setSystemStatus(status);
    } catch (error) {
      console.error('Error loading system status:', error);
    }
  }, []);

  const generateSamplePerformanceData = useCallback(() => {
    const data = Array.from({ length: 20 }, (_, i) => ({
      timestamp: Date.now() - (19 - i) * 60000,
      cpu: Math.random() * 100,
      memory: Math.random() * 100,
      network: Math.random() * 100
    }));
    setPerformanceData(data);
  }, []);

  const pruneHiddenRecs = useCallback(() => {
    setRecommendations(prev => 
      prev.filter(r => !dismissedRecommendations.includes(r.id))
    );
  }, [dismissedRecommendations]);

  const initializeDashboard = useCallback(async () => {
    try {
      setLoading(true);
      
      // Initialize analytics for this dashboard instance
      // Prevent duplicate stream creation by guarding on existing ref
      if (!dashboardAnalytics.current) {
        dashboardAnalytics.current = createDashboardAnalytics(dealId || 'main');
      }
      
      // Load initial data
      await Promise.all([
        loadMetrics(),
        loadRecommendations(),
        loadSystemStatus(),
        generateSamplePerformanceData()
      ]);
      // Rehydrate filtered lists to ensure UI consistency
      pruneHiddenRecs();
      
      // Track dashboard initialization
      trackUserEvent('dashboard_initialized', { 
        dealId, 
        userId, 
        embedded,
        timestamp: Date.now()
      });
      
    } catch (error) {
      console.error('Error initializing dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, [dealId, userId, embedded, loadMetrics, loadRecommendations, loadSystemStatus, generateSamplePerformanceData, pruneHiddenRecs]);

  // Initialize dashboard on mount
  useEffect(() => {
    initializeDashboard();
  }, [initializeDashboard]);

  const startRealTimeUpdates = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(async () => {
      await Promise.all([
        loadMetrics(),
        loadSystemStatus(),
        updatePerformanceData()
      ]);
    }, refreshRate);
  }, [refreshRate, loadMetrics, loadSystemStatus]);

  const stopRealTimeUpdates = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const updatePerformanceData = () => {
    setPerformanceData(prevData => {
      const newData = [...prevData];
      const now = Date.now();
      const lastPoint = newData[newData.length - 1];
      
      // Add new data point
      const newPoint = {
        timestamp: now,
        time: new Date(now).toLocaleTimeString(),
        performance: Math.max(0, lastPoint.performance + (Math.random() - 0.5) * 5),
        throughput: Math.max(0, lastPoint.throughput + (Math.random() - 0.5) * 10),
        accuracy: Math.min(100, Math.max(70, lastPoint.accuracy + (Math.random() - 0.5) * 2)),
        confidence: Math.min(1, Math.max(0.3, lastPoint.confidence + (Math.random() - 0.5) * 0.05))
      };
      
      newData.push(newPoint);
      
      // Keep only last 100 points
      if (newData.length > 100) {
        newData.shift();
      }
      
      return newData;
    });
  };

  const cleanup = useCallback(() => {
    stopRealTimeUpdates();
  }, [stopRealTimeUpdates]);

  // Fix: Memoize callbacks used in dependencies to satisfy exhaustive-deps safely
  const loadRecommendationsMemo = useCallback(() => {
    return loadRecommendations();
  }, [loadRecommendations]);

  const pruneHiddenRecsMemo = useCallback(() => {
    pruneHiddenRecs();
  }, [pruneHiddenRecs]);

  const stopRealTimeUpdatesMemo = useCallback(() => {
    stopRealTimeUpdates();
  }, [stopRealTimeUpdates]);

  // useEffect hooks moved after function definitions to avoid "no-use-before-define" warnings
  useEffect(() => {
    initializeDashboard();
    return cleanup;
  }, [initializeDashboard, cleanup]);

  useEffect(() => {
    if (isPlaying) {
      startRealTimeUpdates();
    } else {
      stopRealTimeUpdatesMemo();
    }
    return () => stopRealTimeUpdatesMemo();
  }, [isPlaying, refreshRate, startRealTimeUpdates, stopRealTimeUpdatesMemo]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    trackUserEvent('dashboard_play_pause', { isPlaying: !isPlaying });
  };

  const handleReset = () => {
    generateSamplePerformanceData();
    trackUserEvent('dashboard_reset');
  };

  const handleViewChange = (view) => {
    setActiveView(view);
    trackUserEvent('dashboard_view_change', { view });
  };

  const exportData = () => {
    const timeRange = 'last_24h';
    const exportData = {
      metrics,
      performanceData,
      recommendations,
      systemStatus,
      metadata: {
        exportedAt: new Date().toISOString(),
        dealId,
        userId,
        activeView,
        timeRange
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics_dashboard_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    trackUserEvent('dashboard_export');
  };

  // Helpers for persistence and actions
  const persistLists = (applied, dismissed) => {
    try {
      localStorage.setItem('applied_recommendations', JSON.stringify(applied));
      localStorage.setItem('dismissed_recommendations', JSON.stringify(dismissed));
    } catch {}
  };

  const applyRecommendation = (rec) => {
    // Basic action router for DASHBOARD_WIDGET type
    try {
      if (rec?.action?.type === 'suggest_layout' && rec?.action?.optimizedLayout) {
        // Flag for downstream layout logic to read and optionally apply
        localStorage.setItem('ai_optimal_layout', JSON.stringify({
          layout: rec.action.optimizedLayout,
          recId: rec.id,
          ts: Date.now()
        }));
      }
      if (rec?.action?.type === 'highlight_widget' && rec?.action?.widgetId) {
        // Store intent to highlight a widget (consumed by dashboard components)
        localStorage.setItem('ai_highlight_widget', JSON.stringify({
          widgetId: rec.action.widgetId,
          recId: rec.id,
          ts: Date.now()
        }));
      }
      // Mark as applied in local state and persist
      setAppliedRecommendations(prev => {
        const next = prev.includes(rec.id) ? prev : [...prev, rec.id];
        persistLists(next, dismissedRecommendations);
        return next;
      });
      setRecommendations(prev => prev.map(r => r.id === rec.id ? { ...r, _applied: true } : r));
      trackUserEvent('recommendation_applied', { id: rec.id, type: rec.type, title: rec.title });
    } catch (e) {
      console.error('Failed to apply recommendation', e);
    }
  };

  const dismissRecommendation = (rec) => {
    setDismissedRecommendations(prev => {
      const next = prev.includes(rec.id) ? prev : [...prev, rec.id];
      persistLists(appliedRecommendations, next);
      return next;
    });
    setRecommendations(prev => prev.filter(r => r.id !== rec.id));
    trackUserEvent('recommendation_dismissed', { id: rec.id, type: rec.type, title: rec.title });
  };

  const ControlBar = () => (
    <div className="flex items-center justify-between p-4 bg-card/95 backdrop-blur border-b border-border sticky top-0 z-30">
      <div className="flex items-center space-x-4">
        <Button
          size="sm"
          variant={isPlaying ? "default" : "outline"}
          onClick={handlePlayPause}
          className="flex items-center space-x-2"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handleReset}
          className="flex items-center space-x-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </Button>
        
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium">Refresh:</label>
          <select 
            value={refreshRate} 
            onChange={(e) => setRefreshRate(Number(e.target.value))}
            className="text-sm border border-border rounded-md px-2 py-1 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
          >
            <option value={1000}>1s</option>
            <option value={5000}>5s</option>
            <option value={10000}>10s</option>
            <option value={30000}>30s</option>
          </select>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1">
          {['overview', 'patterns', 'insights', 'recommendations'].map((view) => (
            <Button
              key={view}
              size="sm"
              variant={activeView === view ? "default" : "outline"}
              onClick={() => handleViewChange(view)}
              className="capitalize"
            >
              {view}
            </Button>
          ))}
        </div>
        
        <Button
          size="sm"
          variant="outline"
          onClick={exportData}
          className="flex items-center space-x-1"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </Button>
      </div>
    </div>
  );

  const MetricsOverview = () => {
    const currentData = performanceData[performanceData.length - 1] || {};
    const previousData = performanceData[performanceData.length - 2] || {};
    
    const calculateChange = (current, previous) => {
      if (!previous || previous === 0) return 0;
      return ((current - previous) / previous * 100);
    };

    const performanceChange = calculateChange(currentData.performance, previousData.performance);
    const throughputChange = calculateChange(currentData.throughput, previousData.throughput);
    const accuracyChange = calculateChange(currentData.accuracy, previousData.accuracy);

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card className="relative overflow-hidden rounded-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 opacity-50 dark:from-blue-950/30 dark:to-blue-900/20" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Performance Score</p>
                <p className="text-3xl md:text-4xl font-semibold tracking-tight text-blue-700 dark:text-blue-400">
                  {Math.round(currentData.performance || 0)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-full ring-1 ring-blue-200/50 dark:ring-blue-800/50">
                <Activity className="w-5 h-5 md:w-6 md:h-6 text-primary dark:text-blue-400" />
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm text-muted-foreground">{isPlaying ? 'Live' : 'Paused'}</span>
              {performanceChange !== 0 && (
                <div className={`flex items-center text-xs ${performanceChange > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {TrendingUp && <TrendingUp className={`w-3 h-3 mr-1 ${performanceChange < 0 ? 'transform rotate-180' : ''}`} />}
                  {Math.abs(performanceChange).toFixed(1)}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden rounded-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-emerald-100 opacity-50 dark:from-emerald-950/30 dark:to-emerald-900/20" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Throughput</p>
                <p className="text-3xl md:text-4xl font-semibold tracking-tight text-emerald-700 dark:text-emerald-400">
                  {Math.round(currentData.throughput || 0)}
                </p>
              </div>
              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-full ring-1 ring-emerald-200/50 dark:ring-emerald-800/50">
                <BarChart3 className="w-5 h-5 md:w-6 md:h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">ops/min</span>
              {throughputChange !== 0 && (
                <div className={`flex items-center text-xs ${throughputChange > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {TrendingUp && <TrendingUp className={`w-3 h-3 mr-1 ${throughputChange < 0 ? 'transform rotate-180' : ''}`} />}
                  {Math.abs(throughputChange).toFixed(1)}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden rounded-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-50 to-violet-100 opacity-50 dark:from-violet-950/30 dark:to-violet-900/20" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Accuracy</p>
                <p className="text-3xl md:text-4xl font-semibold tracking-tight text-violet-700 dark:text-violet-400">
                  {Math.round(currentData.accuracy || 85)}%
                </p>
              </div>
              <div className="p-3 bg-violet-100 dark:bg-violet-900/40 rounded-full ring-1 ring-violet-200/50 dark:ring-violet-800/50">
                <Target className="w-5 h-5 md:w-6 md:h-6 text-violet-600 dark:text-violet-400" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Prediction quality</span>
              {accuracyChange !== 0 && (
                <div className={`flex items-center text-xs ${accuracyChange > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {TrendingUp && <TrendingUp className={`w-3 h-3 mr-1 ${accuracyChange < 0 ? 'transform rotate-180' : ''}`} />}
                  {Math.abs(accuracyChange).toFixed(1)}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden rounded-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-amber-100 opacity-50 dark:from-amber-950/30 dark:to-amber-900/20" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Confidence</p>
                <p className="text-3xl md:text-4xl font-semibold tracking-tight text-amber-700 dark:text-amber-400">
                  {Math.round((currentData.confidence || 0.75) * 100)}%
                </p>
              </div>
              <div className="p-3 bg-amber-100 dark:bg-amber-900/40 rounded-full ring-1 ring-amber-200/50 dark:ring-amber-800/50">
                <Zap className="w-5 h-5 md:w-6 md:h-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">AI confidence</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-muted rounded-full h-2">
                  <div 
                    className="bg-amber-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(currentData.confidence || 0.75) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const PerformanceChart = () => (
    <Card className="mb-6 rounded-xl">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
          <BarChart3 className="w-5 h-5" />
          <span>Real-Time Performance</span>
          {isPlaying && <Badge variant="outline">Live</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip contentStyle={{ background: 'hsl(var(--color-card))', border: '1px solid hsl(var(--color-border))', borderRadius: '0.5rem' }} />
            <Legend wrapperStyle={{ color: 'hsl(var(--color-foreground))', fontSize: 12 }} />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="performance" 
              fill="#3B82F6" 
              fillOpacity={0.3}
              stroke="#3B82F6"
              name="Performance"
            />
            <Bar yAxisId="left" dataKey="throughput" fill="#10B981" name="Throughput" radius={[4, 4, 0, 0]} />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="accuracy" 
              stroke="#F59E0B" 
              strokeWidth={2}
              name="Accuracy (%)"
            />
            <Brush dataKey="time" height={28} stroke="#94a3b8" travellerWidth={10} />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );

  const renderActiveView = () => {
    switch (activeView) {
      case 'overview':
        return (
          <>
            <MetricsOverview />
            <PerformanceChart />
          </>
        );
        
      case 'patterns':
        return (
          <PatternVisualization 
            // IMPORTANT: Full view must point at the realtime dashboard stream id
            // createDashboardAnalytics(dealId || 'main') uses streamId = `dashboard_${id}`
            streamId={dealId ? `dashboard_${dealId}` : 'dashboard_main'}
            refreshInterval={refreshRate}
            showControls={true}
            height={400}
            debug={true}
          />
        );
        
      case 'insights':
        return (
          <RealTimeInsights
            streamId={dealId ? `deal_${dealId}` : 'dashboard_main'}
            updateInterval={refreshRate}
            maxInsights={15}
            showRecommendations={false}
          />
        );
        
      case 'recommendations':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-primary" />
                    <span>AI-Powered Recommendations</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {recommendations.length} active
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={loadRecommendations}
                      className="flex items-center space-x-1"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Refresh</span>
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recommendations.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No recommendations available</h3>
                    <p className="text-sm">AI recommendations will appear based on your usage patterns and system analysis</p>
                    <Button 
                      className="mt-4" 
                      variant="outline" 
                      onClick={loadRecommendations}
                    >
                      Generate Recommendations
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.map((rec, index) => (
                      <div 
                        key={rec.id} 
                        className={`relative p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${
                          rec.priority === 'high' 
                            ? 'border-red-200 bg-red-50' 
                            : rec.priority === 'medium'
                            ? 'border-yellow-200 bg-yellow-50'
                            : 'border-blue-200 bg-blue-50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                rec.priority === 'high' 
                                  ? 'bg-red-100 text-destructive' 
                                  : rec.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-600'
                                  : 'bg-blue-100 text-primary'
                              }`}>
                                {index + 1}
                              </div>
                              <h4 className={`font-semibold ${
                                rec.priority === 'high' 
                                  ? 'text-red-800' 
                                  : rec.priority === 'medium'
                                  ? 'text-yellow-800'
                                  : 'text-blue-800'
                              }`}>
                                {rec.title}
                              </h4>
                            </div>
                            
                            <p className={`text-sm mb-3 ${
                              rec.priority === 'high' 
                                ? 'text-red-700' 
                                : rec.priority === 'medium'
                                ? 'text-yellow-700'
                                : 'text-blue-700'
                            }`}>
                              {rec.description}
                            </p>
                            
                            {rec.reasoning && (
                              <div className={`text-xs mb-3 p-2 rounded ${
                                rec.priority === 'high' 
                                  ? 'bg-red-100 text-destructive' 
                                  : rec.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-600'
                                  : 'bg-blue-100 text-primary'
                              }`}>
                                <strong>Why:</strong> {rec.reasoning}
                              </div>
                            )}
                            
                            <div className="flex items-center space-x-2 mb-3">
                              <Badge 
                                variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'secondary' : 'default'}
                                className="text-xs"
                              >
                                {rec.priority} priority
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {rec.impact || 'medium'} impact
                              </Badge>
                              {rec.confidence && (
                                <Badge variant="outline" className="text-xs">
                                  {Math.round(rec.confidence.score * 100)}% confidence
                                </Badge>
                              )}
                              {rec.category && (
                                <Badge variant="outline" className="text-xs capitalize">
                                  {rec.category}
                                </Badge>
                              )}
                            </div>
                            
                            {rec.expectedOutcome && (
                              <div className="text-xs text-gray-600 mb-2">
                                <strong>Expected outcome:</strong> {rec.expectedOutcome}
                              </div>
                            )}
                            
                            {rec.timeToImplement && (
                              <div className="text-xs text-gray-600">
                                <strong>Time to implement:</strong> {rec.timeToImplement}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-col space-y-2 ml-4">
                            <Button 
                              size="sm" 
                              variant={rec._applied ? 'outline' : (rec.priority === 'high' ? 'default' : 'outline')}
                              onClick={() => applyRecommendation(rec)}
                              disabled={rec._applied}
                            >
                              {rec._applied ? 'Applied' : 'Apply'}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => dismissRecommendation(rec)}
                            >
                              Dismiss
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Recommendation Categories */}
            {recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recommendation Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['performance', 'ui-ux', 'workflow', 'data'].map((category) => {
                      const categoryRecs = recommendations.filter(r => r.category === category);
                      return (
                        <div key={category} className="text-center">
                          <div className="text-2xl font-bold text-primary">
                            {categoryRecs.length}
                          </div>
                          <div className="text-sm text-gray-600 capitalize">
                            {category.replace('-', ' ')}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );
        
      default:
        return <MetricsOverview />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            <span className="ml-3 text-gray-600">Loading analytics dashboard...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`${embedded ? '' : 'min-h-screen bg-slate-50 dark:bg-slate-950'}`}>
      {!embedded && <ControlBar />}
      
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-6">
        {embedded && (
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Analytics Dashboard</h2>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant={isPlaying ? "default" : "outline"}
                onClick={handlePlayPause}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        )}
        
        {renderActiveView()}
        
        {/* Footer Status */}
        <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t border-border">
          <div>
            Last updated: {new Date().toLocaleTimeString()}
          </div>
          <div className="flex items-center space-x-4">
            <span>Refresh rate: {refreshRate / 1000}s</span>
            <span>•</span>
            <span>Status: {isPlaying ? 'Live' : 'Paused'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveAnalyticsDashboard;
