import React, { useState, useEffect, useRef } from 'react';
import Icon from '../../../components/AppIcon';

const DynamicModelingHub = ({ isOpen, onClose, gridData, onDataUpdate, onModelSync }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [marketData, setMarketData] = useState({});
  const [updateQueue, setUpdateQueue] = useState([]);
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState(new Date());
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const websocketRef = useRef(null);
  const updateIntervalRef = useRef(null);

  const dataFeeds = {
    equity_indices: {
      name: 'Equity Indices',
      icon: 'trending-up',
      feeds: ['S&P 500', 'NASDAQ', 'Russell 2000', 'MSCI World'],
      status: 'connected',
      lastUpdate: new Date(),
      updateFrequency: '15s'
    },
    fixed_income: {
      name: 'Fixed Income',
      icon: 'dollar-sign',
      feeds: ['10Y Treasury', '2Y Treasury', 'Corporate AAA', 'High Yield'],
      status: 'connected',
      lastUpdate: new Date(),
      updateFrequency: '30s'
    },
    currencies: {
      name: 'Currencies',
      icon: 'globe',
      feeds: ['USD/EUR', 'USD/GBP', 'USD/JPY', 'DXY Index'],
      status: 'connected',
      lastUpdate: new Date(),
      updateFrequency: '10s'
    },
    commodities: {
      name: 'Commodities',
      icon: 'package',
      feeds: ['Oil (WTI)', 'Gold', 'Copper', 'Natural Gas'],
      status: 'connected',
      lastUpdate: new Date(),
      updateFrequency: '60s'
    },
    economic_data: {
      name: 'Economic Data',
      icon: 'bar-chart',
      feeds: ['GDP Growth', 'Inflation Rate', 'Unemployment', 'PMI'],
      status: 'connected',
      lastUpdate: new Date(),
      updateFrequency: '1h'
    }
  };

  const linkedCells = {
    'B5': { 
      feed: 'equity_indices', 
      instrument: 'S&P 500', 
      transformation: 'implied_volatility',
      currentValue: 0.18,
      formula: '=MARKET_DATA("SPX", "IMPLIED_VOL")'
    },
    'C8': { 
      feed: 'fixed_income', 
      instrument: '10Y Treasury', 
      transformation: 'yield',
      currentValue: 0.045,
      formula: '=MARKET_DATA("TNX", "YIELD")'
    },
    'D12': { 
      feed: 'currencies', 
      instrument: 'USD/EUR', 
      transformation: 'rate',
      currentValue: 1.08,
      formula: '=MARKET_DATA("EURUSD", "RATE")'
    }
  };

  // Initialize real-time connection
  useEffect(() => {
    if (isOpen && autoUpdateEnabled) {
      connectToMarketData();
      startPerformanceMonitoring();
    }
    
    return () => {
      disconnectFromMarketData();
      stopPerformanceMonitoring();
    };
  }, [isOpen, autoUpdateEnabled]);

  const connectToMarketData = () => {
    try {
      // Simulate WebSocket connection for real-time data
      setIsConnected(true);
      
      // Start mock data updates
      updateIntervalRef.current = setInterval(() => {
        updateMarketData();
      }, 5000); // Update every 5 seconds
      
    } catch (error) {
      console.error('Failed to connect to market data:', error);
      setIsConnected(false);
    }
  };

  const disconnectFromMarketData = () => {
    if (websocketRef.current) {
      websocketRef.current.close();
    }
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }
    setIsConnected(false);
  };

  const updateMarketData = () => {
    const timestamp = new Date();
    
    // Generate mock market data updates
    const updates = {
      'SPX': { price: 4200 + Math.random() * 100 - 50, change: (Math.random() - 0.5) * 2 },
      'TNX': { yield: 0.043 + Math.random() * 0.004 - 0.002, change: (Math.random() - 0.5) * 0.1 },
      'EURUSD': { rate: 1.08 + Math.random() * 0.02 - 0.01, change: (Math.random() - 0.5) * 0.5 },
      'OIL': { price: 75 + Math.random() * 10 - 5, change: (Math.random() - 0.5) * 4 }
    };

    setMarketData(prev => ({
      ...prev,
      ...updates,
      lastUpdate: timestamp
    }));

    // Queue model updates based on linked cells
    const newUpdates = Object.entries(linkedCells).map(([cell, config]) => ({
      cellId: cell,
      oldValue: config.currentValue,
      newValue: calculateNewValue(config, updates),
      timestamp: timestamp,
      source: config.feed
    }));

    setUpdateQueue(prev => [...prev.slice(-20), ...newUpdates]);
    setLastSyncTime(timestamp);

    // Apply updates to model if auto-update is enabled
    if (autoUpdateEnabled && onDataUpdate) {
      newUpdates.forEach(update => {
        onDataUpdate(update.cellId, update.newValue, update.source);
      });
    }
  };

  const calculateNewValue = (config, marketUpdates) => {
    // Simulate value calculation based on market data
    const baseValue = config.currentValue;
    const volatility = 0.02; // 2% daily volatility
    const randomChange = (Math.random() - 0.5) * volatility;
    return baseValue * (1 + randomChange);
  };

  const startPerformanceMonitoring = () => {
    const interval = setInterval(() => {
      setPerformanceMetrics({
        latency: Math.random() * 50 + 10, // 10-60ms
        throughput: Math.floor(Math.random() * 1000 + 5000), // 5000-6000 updates/sec
        errorRate: Math.random() * 0.1, // 0-0.1%
        uptime: 99.9 + Math.random() * 0.09 // 99.9-99.99%
      });
    }, 2000);

    return () => clearInterval(interval);
  };

  const stopPerformanceMonitoring = () => {
    // Cleanup performance monitoring
  };

  const handleManualSync = () => {
    updateMarketData();
    if (onModelSync) {
      onModelSync();
    }
  };

  const toggleAutoUpdate = () => {
    setAutoUpdateEnabled(!autoUpdateEnabled);
    if (!autoUpdateEnabled) {
      connectToMarketData();
    } else {
      disconnectFromMarketData();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="zap" className="w-6 h-6 text-success" />
            <h2 className="text-xl font-semibold">Dynamic Modeling Hub</h2>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-success/50' : 'bg-destructive/50'
              }`}></div>
              <span className="text-sm text-muted-foreground">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleAutoUpdate}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                autoUpdateEnabled
                  ? 'bg-success/10 text-success hover:bg-green-200'
                  : 'bg-muted text-foreground hover:bg-gray-200'
              }`}
            >
              {autoUpdateEnabled ? 'Auto-Update: ON' : 'Auto-Update: OFF'}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <Icon name="x" className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Data Feeds Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4 overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Market Data Feeds</h3>
              <button
                onClick={handleManualSync}
                className="p-1 hover:bg-gray-200 rounded"
                title="Manual Sync"
              >
                <Icon name="refresh-cw" className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3">
              {Object.entries(dataFeeds).map(([key, feed]) => (
                <div key={key} className="bg-white rounded-lg border p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name={feed.icon} className="w-4 h-4 text-primary" />
                    <span className="font-medium text-sm">{feed.name}</span>
                    <div className={`w-2 h-2 rounded-full ${
                      feed.status === 'connected' ? 'bg-success/50' : 'bg-destructive/50'
                    }`}></div>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>Update: {feed.updateFrequency}</div>
                    <div>Last: {feed.lastUpdate.toLocaleTimeString()}</div>
                    <div className="text-xs text-muted-foreground">
                      {feed.feeds.length} instruments
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Performance Metrics */}
            <div className="mt-6">
              <h4 className="font-medium mb-3">Performance Metrics</h4>
              <div className="bg-white rounded-lg border p-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-muted-foreground">Latency:</span>
                    <span className="ml-1 font-medium">
                      {performanceMetrics.latency?.toFixed(0)}ms
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Uptime:</span>
                    <span className="ml-1 font-medium text-success">
                      {performanceMetrics.uptime?.toFixed(2)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Throughput:</span>
                    <span className="ml-1 font-medium">
                      {performanceMetrics.throughput?.toLocaleString()}/s
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Error Rate:</span>
                    <span className="ml-1 font-medium text-destructive">
                      {(performanceMetrics.errorRate * 100)?.toFixed(3)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            <div className="space-y-6">
              {/* Status Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="bg-success/5 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name="activity" className="w-5 h-5 text-success" />
                    <span className="font-medium text-green-900">Real-time Updates</span>
                  </div>
                  <p className="text-2xl font-bold text-success">
                    {Object.keys(linkedCells).length}
                  </p>
                  <p className="text-sm text-success">Linked cells</p>
                </div>
                <div className="bg-primary/5 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name="database" className="w-5 h-5 text-primary" />
                    <span className="font-medium text-blue-900">Data Sources</span>
                  </div>
                  <p className="text-2xl font-bold text-primary">
                    {Object.keys(dataFeeds).length}
                  </p>
                  <p className="text-sm text-primary">Active feeds</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name="clock" className="w-5 h-5 text-primary" />
                    <span className="font-medium text-purple-900">Last Sync</span>
                  </div>
                  <p className="text-sm font-bold text-purple-700">
                    {lastSyncTime.toLocaleTimeString()}
                  </p>
                  <p className="text-sm text-primary">System time</p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name="trending-up" className="w-5 h-5 text-warning" />
                    <span className="font-medium text-orange-900">Updates Today</span>
                  </div>
                  <p className="text-2xl font-bold text-orange-700">
                    {updateQueue.length}
                  </p>
                  <p className="text-sm text-warning">Total updates</p>
                </div>
              </div>

              {/* Linked Cells Management */}
              <div className="bg-white border rounded-lg">
                <div className="p-4 border-b">
                  <h3 className="font-semibold">Model-Market Data Links</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Cells automatically updated with real-time market data
                  </p>
                </div>
                <div className="p-4">
                  <div className="space-y-3">
                    {Object.entries(linkedCells).map(([cellId, config]) => (
                      <div key={cellId} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">{cellId}</span>
                          </div>
                          <div>
                            <div className="font-medium text-sm">{config.instrument}</div>
                            <div className="text-xs text-muted-foreground">{config.formula}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {config.transformation === 'rate' ? 
                              config.currentValue.toFixed(4) : 
                              (config.currentValue * 100).toFixed(2) + '%'
                            }
                          </div>
                          <div className="text-xs text-muted-foreground">{config.feed}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Updates Log */}
              <div className="bg-white border rounded-lg">
                <div className="p-4 border-b">
                  <h3 className="font-semibold">Recent Updates</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Live feed of model updates from market data
                  </p>
                </div>
                <div className="max-h-64 overflow-auto">
                  {updateQueue.slice(-10).reverse().map((update, index) => (
                    <div key={index} className="p-3 border-b last:border-b-0 hover:bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 bg-success/10 rounded flex items-center justify-center">
                            <span className="text-xs font-medium text-success">{update.cellId}</span>
                          </div>
                          <div>
                            <div className="font-medium text-sm">
                              {update.oldValue?.toFixed(4)} → {update.newValue?.toFixed(4)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Source: {update.source}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">
                            {update.timestamp.toLocaleTimeString()}
                          </div>
                          <div className={`text-xs font-medium ${
                            update.newValue > update.oldValue ? 'text-success' : 'text-destructive'
                          }`}>
                            {update.newValue > update.oldValue ? '↗' : '↘'} 
                            {Math.abs(((update.newValue - update.oldValue) / update.oldValue) * 100).toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicModelingHub;
