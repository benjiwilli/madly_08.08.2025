import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  AlertCircle, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Database,
  ExternalLink
} from 'lucide-react';

/**
 * Real-time Data Feed Component
 * Integrates with financial data providers for live market data
 */
const RealTimeDataFeed = ({ onDataUpdate, watchlist = [] }) => {
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [marketData, setMarketData] = useState({});
  const [errors, setErrors] = useState([]);
  const [feedConfig, setFeedConfig] = useState({
    provider: 'alpha_vantage', // Default provider
    updateInterval: 30000, // 30 seconds
    symbols: ['SPY', 'QQQ', 'IWM'], // Default market indices
    apiKey: ''
  });

  // Available data providers
  const dataProviders = {
    alpha_vantage: {
      name: 'Alpha Vantage',
      baseUrl: 'https://www.alphavantage.co/query',
      rateLimits: '5 calls per minute',
      realTime: false
    },
    finnhub: {
      name: 'Finnhub',
      baseUrl: 'https://finnhub.io/api/v1',
      rateLimits: '60 calls per minute',
      realTime: true
    },
    iex_cloud: {
      name: 'IEX Cloud',
      baseUrl: 'https://cloud.iexapis.com/stable',
      rateLimits: '100 calls per second',
      realTime: true
    },
    yahoo_finance: {
      name: 'Yahoo Finance (Proxy)',
      baseUrl: '/api/yahoo-finance',
      rateLimits: 'Unlimited',
      realTime: false
    }
  };

  // Mock data generator for demonstration
  const generateMockData = useCallback(() => {
    const baseValues = {
      'SPY': 450.00,
      'QQQ': 380.00,
      'IWM': 220.00,
      'VIX': 18.50,
      'TNX': 4.25 // 10-year treasury yield
    };

    const data = {};
    [...feedConfig.symbols, 'VIX', 'TNX'].forEach(symbol => {
      const baseValue = baseValues[symbol] || 100;
      const change = (Math.random() - 0.5) * 0.02; // ±1% max change
      const price = baseValue * (1 + change);
      const dayChange = (Math.random() - 0.5) * 0.04; // ±2% daily change
      
      data[symbol] = {
        symbol,
        price: price.toFixed(2),
        change: (price * dayChange).toFixed(2),
        changePercent: (dayChange * 100).toFixed(2),
        volume: Math.floor(Math.random() * 10000000) + 1000000,
        timestamp: new Date().toISOString(),
        source: 'mock'
      };
    });

    return data;
  }, [feedConfig.symbols]);

  // Fetch data from Alpha Vantage
  const fetchAlphaVantageData = useCallback(async (symbol) => {
    try {
      const response = await fetch(
        `${dataProviders.alpha_vantage.baseUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${feedConfig.apiKey}`
      );
      const data = await response.json();
      
      if (data['Error Message']) {
        throw new Error(data['Error Message']);
      }

      const quote = data['Global Quote'];
      if (!quote) {
        throw new Error('No quote data available');
      }

      return {
        symbol,
        price: parseFloat(quote['05. price']).toFixed(2),
        change: parseFloat(quote['09. change']).toFixed(2),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')).toFixed(2),
        volume: parseInt(quote['06. volume']),
        timestamp: new Date().toISOString(),
        source: 'alpha_vantage'
      };
    } catch (error) {
      console.error(`Error fetching ${symbol} from Alpha Vantage:`, error);
      throw error;
    }
  }, [feedConfig.apiKey]);

  // Fetch data from IEX Cloud
  const fetchIEXData = useCallback(async (symbol) => {
    try {
      const response = await fetch(
        `${dataProviders.iex_cloud.baseUrl}/stock/${symbol}/quote?token=${feedConfig.apiKey}`
      );
      const data = await response.json();
      
      return {
        symbol,
        price: data.latestPrice.toFixed(2),
        change: data.change.toFixed(2),
        changePercent: data.changePercent.toFixed(2),
        volume: data.latestVolume,
        timestamp: new Date(data.latestUpdate).toISOString(),
        source: 'iex_cloud'
      };
    } catch (error) {
      console.error(`Error fetching ${symbol} from IEX Cloud:`, error);
      throw error;
    }
  }, [feedConfig.apiKey]);

  // Main data fetching function
  const fetchMarketData = useCallback(async () => {
    setConnectionStatus('connecting');
    const newErrors = [];
    const newData = {};

    try {
      // For demo purposes, use mock data if no API key is provided
      if (!feedConfig.apiKey && feedConfig.provider !== 'yahoo_finance') {
        const mockData = generateMockData();
        setMarketData(mockData);
        setConnectionStatus('connected');
        setLastUpdate(new Date());
        onDataUpdate?.(mockData);
        return;
      }

      // Fetch data for each symbol
      const promises = feedConfig.symbols.map(async (symbol) => {
        try {
          let symbolData;
          
          switch (feedConfig.provider) {
            case 'alpha_vantage':
              symbolData = await fetchAlphaVantageData(symbol);
              break;
            case 'iex_cloud':
              symbolData = await fetchIEXData(symbol);
              break;
            default:
              // Fallback to mock data
              const mockData = generateMockData();
              symbolData = mockData[symbol];
          }
          
          newData[symbol] = symbolData;
        } catch (error) {
          newErrors.push(`${symbol}: ${error.message}`);
          // Keep existing data if available
          if (marketData[symbol]) {
            newData[symbol] = { ...marketData[symbol], stale: true };
          }
        }
      });

      await Promise.all(promises);

      setMarketData(prev => ({ ...prev, ...newData }));
      setErrors(newErrors);
      setConnectionStatus(Object.keys(newData).length > 0 ? 'connected' : 'error');
      setLastUpdate(new Date());
      onDataUpdate?.(newData);

    } catch (error) {
      console.error('Error fetching market data:', error);
      setConnectionStatus('error');
      setErrors(prev => [...prev, error.message]);
    }
  }, [feedConfig, generateMockData, marketData, onDataUpdate, fetchAlphaVantageData, fetchIEXData]);

  // Start/stop data feed
  useEffect(() => {
    let interval;
    
    if (connectionStatus === 'connected' || connectionStatus === 'connecting') {
      fetchMarketData();
      interval = setInterval(fetchMarketData, feedConfig.updateInterval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [fetchMarketData, feedConfig.updateInterval, connectionStatus]);

  // Initial data fetch
  useEffect(() => {
    if (connectionStatus === 'disconnected') {
      fetchMarketData();
    }
  }, [connectionStatus, fetchMarketData]);

  const formatPrice = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value) => {
    const num = parseFloat(value);
    return (
      <span className={num >= 0 ? 'text-success dark:text-green-400' : 'text-destructive dark:text-red-400'}>
        {num >= 0 ? '+' : ''}{num.toFixed(2)}%
      </span>
    );
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <Wifi className="w-4 h-4 text-success" />;
      case 'connecting':
        return <RefreshCw className="w-4 h-4 text-primary animate-spin" />;
      case 'error':
        return <WifiOff className="w-4 h-4 text-destructive" />;
      default:
        return <WifiOff className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Connection Status & Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <span className="text-sm font-medium text-foreground dark:text-white">
              Market Data Feed
            </span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              connectionStatus === 'connected' 
                ? 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200'
                : connectionStatus === 'connecting'
                ? 'bg-primary/10 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'bg-destructive/10 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}>
              {connectionStatus}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {lastUpdate && (
              <span className="text-xs text-muted-foreground dark:text-gray-400">
                Last update: {lastUpdate.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={fetchMarketData}
              disabled={connectionStatus === 'connecting'}
              className="flex items-center px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 mr-1 ${connectionStatus === 'connecting' ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-foreground dark:text-gray-300 mb-1">
              Data Provider
            </label>
            <select
              value={feedConfig.provider}
              onChange={(e) => setFeedConfig(prev => ({ ...prev, provider: e.target.value }))}
              className="w-full px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
            >
              {Object.entries(dataProviders).map(([key, provider]) => (
                <option key={key} value={key}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-foreground dark:text-gray-300 mb-1">
              Update Interval
            </label>
            <select
              value={feedConfig.updateInterval}
              onChange={(e) => setFeedConfig(prev => ({ ...prev, updateInterval: parseInt(e.target.value) }))}
              className="w-full px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
            >
              <option value={15000}>15 seconds</option>
              <option value={30000}>30 seconds</option>
              <option value={60000}>1 minute</option>
              <option value={300000}>5 minutes</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-foreground dark:text-gray-300 mb-1">
              API Key {feedConfig.provider !== 'yahoo_finance' && '(Required)'}
            </label>
            <input
              type="password"
              value={feedConfig.apiKey}
              onChange={(e) => setFeedConfig(prev => ({ ...prev, apiKey: e.target.value }))}
              placeholder={feedConfig.provider === 'yahoo_finance' ? 'Not required' : 'Enter API key'}
              className="w-full px-2 py-1 text-xs border border-border dark:border-gray-600 rounded dark:bg-gray-700"
              disabled={feedConfig.provider === 'yahoo_finance'}
            />
          </div>
        </div>

        {/* Provider Info */}
        <div className="mt-2 p-2 bg-muted/50 dark:bg-gray-700 rounded text-xs">
          <div className="flex items-center justify-between">
            <span>
              <strong>{dataProviders[feedConfig.provider].name}</strong> - 
              Rate Limits: {dataProviders[feedConfig.provider].rateLimits}
            </span>
            <span className={`px-2 py-1 rounded ${
              dataProviders[feedConfig.provider].realTime 
                ? 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200'
                : 'bg-warning/10 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
            }`}>
              {dataProviders[feedConfig.provider].realTime ? 'Real-time' : 'Delayed'}
            </span>
          </div>
        </div>
      </div>

      {/* Market Data Display */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-4">
        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center">
          <Activity className="w-5 h-5 mr-2" />
          Market Overview
        </h3>
        
        {Object.keys(marketData).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(marketData).map((data) => (
              <div 
                key={data.symbol} 
                className={`p-4 border rounded-lg ${
                  data.stale 
                    ? 'border-yellow-300 bg-warning/5 dark:border-yellow-600 dark:bg-yellow-900/20'
                    : 'border-border dark:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground dark:text-white">
                    {data.symbol}
                  </span>
                  {data.stale && (
                    <span className="text-xs text-warning dark:text-yellow-400">
                      Stale
                    </span>
                  )}
                </div>
                
                <div className="text-2xl font-bold text-foreground dark:text-white">
                  {data.symbol === 'VIX' || data.symbol === 'TNX' 
                    ? data.price 
                    : formatPrice(data.price)
                  }
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span>
                    {formatPercentage(data.changePercent)}
                  </span>
                  <span className="text-muted-foreground dark:text-gray-400">
                    {data.symbol === 'VIX' || data.symbol === 'TNX' 
                      ? data.change 
                      : formatPrice(Math.abs(data.change))
                    }
                  </span>
                </div>
                
                {data.volume && (
                  <div className="text-xs text-muted-foreground dark:text-gray-400 mt-1">
                    Vol: {(data.volume / 1000000).toFixed(1)}M
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                  {new Date(data.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground dark:text-gray-400">
            <Database className="w-8 h-8 mx-auto mb-2" />
            <p>No market data available</p>
            <p className="text-sm">Check your connection and API configuration</p>
          </div>
        )}
      </div>

      {/* Errors Display */}
      {errors.length > 0 && (
        <div className="bg-destructive/5 dark:bg-red-900/20 border border-destructive/20 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <AlertCircle className="w-4 h-4 text-destructive dark:text-red-400 mr-2" />
            <span className="text-sm font-medium text-red-800 dark:text-red-200">
              Data Feed Errors
            </span>
          </div>
          <ul className="text-sm text-destructive dark:text-red-300 space-y-1">
            {errors.map((error, index) => (
              <li key={index}>• {error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* API Documentation Links */}
      <div className="bg-muted/50 dark:bg-gray-700 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-foreground dark:text-white mb-2">
          API Documentation
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.entries(dataProviders).map(([key, provider]) => {
            const getHref = () => {
              switch(key) {
                case 'alpha_vantage': return 'https://www.alphavantage.co/documentation/';
                case 'iex_cloud': return 'https://iexcloud.io/docs/api/';
                case 'finnhub': return 'https://finnhub.io/docs/api';
                default: return 'https://example.com';
              }
            };
            
            return (
              <a
                key={key}
                href={getHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-sm text-primary dark:text-blue-400 hover:underline"
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                {provider.name}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RealTimeDataFeed;
