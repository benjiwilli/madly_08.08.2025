import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const MarketIntelligenceIntegrator = ({ isOpen, onClose, onDataFeedUpdate, modelContext }) => {
  const [activeCategory, setActiveCategory] = useState('market-data');
  const [subscriptions, setSubscriptions] = useState({});
  const [feedStatus, setFeedStatus] = useState({});
  const [liveData, setLiveData] = useState({});
  const [apiConnections, setApiConnections] = useState({});
  const [dataLatency, setDataLatency] = useState({});

  const dataCategories = {
    'market-data': {
      name: 'Market Data',
      icon: 'trending-up',
      description: 'Real-time equity, bond, and derivative prices',
      feeds: {
        bloomberg: { name: 'Bloomberg Terminal', status: 'connected', latency: 12, cost: 2500 },
        refinitiv: { name: 'Refinitiv Eikon', status: 'connected', latency: 18, cost: 1800 },
        yahoo: { name: 'Yahoo Finance', status: 'connected', latency: 500, cost: 0 },
        alpha_vantage: { name: 'Alpha Vantage', status: 'connected', latency: 60, cost: 50 },
        iex: { name: 'IEX Cloud', status: 'connected', latency: 25, cost: 100 }
      }
    },
    'economic-data': {
      name: 'Economic Indicators',
      icon: 'bar-chart',
      description: 'Macroeconomic data and government statistics',
      feeds: {
        fred: { name: 'FRED Economic Data', status: 'connected', latency: 300, cost: 0 },
        oecd: { name: 'OECD Statistics', status: 'connected', latency: 1800, cost: 0 },
        world_bank: { name: 'World Bank Data', status: 'connected', latency: 86400, cost: 0 },
        trading_economics: { name: 'Trading Economics', status: 'connected', latency: 60, cost: 200 }
      }
    },
    'news-sentiment': {
      name: 'News & Sentiment',
      icon: 'message-circle',
      description: 'News analytics and market sentiment data',
      feeds: {
        thomson_reuters: { name: 'Thomson Reuters News', status: 'connected', latency: 5, cost: 1200 },
        sentiment_trader: { name: 'SentimentTrader', status: 'connected', latency: 30, cost: 300 },
        social_sentiment: { name: 'Social Media Sentiment', status: 'beta', latency: 60, cost: 150 },
        fear_greed: { name: 'Fear & Greed Index', status: 'connected', latency: 3600, cost: 0 }
      }
    },
    'alternative-data': {
      name: 'Alternative Data',
      icon: 'database',
      description: 'Satellite, social media, and unconventional datasets',
      feeds: {
        satellite: { name: 'Satellite Data', status: 'connected', latency: 7200, cost: 800 },
        credit_card: { name: 'Credit Card Spending', status: 'beta', latency: 86400, cost: 1500 },
        job_postings: { name: 'Job Postings Data', status: 'connected', latency: 3600, cost: 400 },
        shipping: { name: 'Shipping & Trade', status: 'connected', latency: 1800, cost: 600 }
      }
    },
    'esg-data': {
      name: 'ESG & Sustainability',
      icon: 'globe',
      description: 'Environmental, social, and governance metrics',
      feeds: {
        msci_esg: { name: 'MSCI ESG Ratings', status: 'connected', latency: 86400, cost: 2000 },
        sustainalytics: { name: 'Sustainalytics', status: 'connected', latency: 86400, cost: 1800 },
        carbon_tracker: { name: 'Carbon Tracker', status: 'connected', latency: 2592000, cost: 500 },
        esg_book: { name: 'ESG Book', status: 'beta', latency: 86400, cost: 800 }
      }
    }
  };

  const modelIntegrations = {
    'DCF': {
      name: 'DCF Valuation',
      feeds: ['10Y Treasury', 'Credit Spreads', 'Equity Risk Premium', 'Inflation Expectations'],
      auto_update: true,
      cells: ['B15', 'C20', 'D8', 'E12']
    },
    'Comparable': {
      name: 'Comparable Analysis',
      feeds: ['Peer Stock Prices', 'Industry Multiples', 'Trading Volumes'],
      auto_update: true,
      cells: ['F5', 'G10', 'H15']
    },
    'LBO': {
      name: 'LBO Analysis',
      feeds: ['LIBOR/SOFR', 'High Yield Spreads', 'Leverage Multiples'],
      auto_update: false,
      cells: ['I8', 'J12', 'K20']
    },
    'Macro': {
      name: 'Macro Assumptions',
      feeds: ['GDP Growth', 'Unemployment', 'Oil Prices', 'FX Rates'],
      auto_update: true,
      cells: ['L5', 'M8', 'N10', 'O15']
    }
  };

  useEffect(() => {
    if (isOpen) {
      initializeConnections();
      startDataStreaming();
    }
    return () => {
      stopDataStreaming();
    };
  }, [isOpen]);

  const initializeConnections = async () => {
    // Simulate API connection initialization
    const connections = {};
    const status = {};
    const latency = {};

    Object.entries(dataCategories).forEach(([categoryKey, category]) => {
      Object.entries(category.feeds).forEach(([feedKey, feed]) => {
        connections[feedKey] = {
          connected: feed.status === 'connected',
          last_ping: new Date(),
          rate_limit: Math.floor(Math.random() * 1000) + 100,
          quota_used: Math.floor(Math.random() * 80)
        };
        
        status[feedKey] = feed.status;
        latency[feedKey] = feed.latency + Math.random() * 10 - 5; // Add some variance
      });
    });

    setApiConnections(connections);
    setFeedStatus(status);
    setDataLatency(latency);
  };

  const startDataStreaming = () => {
    const interval = setInterval(() => {
      updateLiveData();
      updateConnectionMetrics();
    }, 2000);

    return () => clearInterval(interval);
  };

  const stopDataStreaming = () => {
    // Cleanup streaming connections
  };

  const updateLiveData = () => {
    const timestamp = new Date();
    
    // Simulate real-time data updates
    const newData = {
      'SPX': {
        price: 4200 + (Math.random() - 0.5) * 100,
        change: (Math.random() - 0.5) * 2,
        volume: Math.floor(Math.random() * 1000000) + 2000000,
        timestamp
      },
      '10Y_TREASURY': {
        yield: 4.5 + (Math.random() - 0.5) * 0.1,
        change: (Math.random() - 0.5) * 0.05,
        timestamp
      },
      'EURUSD': {
        rate: 1.08 + (Math.random() - 0.5) * 0.02,
        change: (Math.random() - 0.5) * 0.5,
        timestamp
      },
      'GDP_GROWTH': {
        value: 2.1 + (Math.random() - 0.5) * 0.2,
        revision: (Math.random() - 0.5) * 0.1,
        timestamp
      },
      'SENTIMENT_INDEX': {
        value: 50 + (Math.random() - 0.5) * 40,
        change: (Math.random() - 0.5) * 5,
        timestamp
      }
    };

    setLiveData(prev => ({
      ...prev,
      ...newData,
      last_update: timestamp
    }));
  };

  const updateConnectionMetrics = () => {
    setApiConnections(prev => {
      const updated = {};
      Object.entries(prev).forEach(([key, conn]) => {
        updated[key] = {
          ...conn,
          last_ping: new Date(),
          quota_used: Math.min(100, conn.quota_used + Math.random() * 2)
        };
      });
      return updated;
    });
  };

  const toggleSubscription = (feedKey) => {
    setSubscriptions(prev => ({
      ...prev,
      [feedKey]: !prev[feedKey]
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-success bg-success/10';
      case 'beta': return 'text-primary bg-primary/10';
      case 'disconnected': return 'text-destructive bg-destructive/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const formatLatency = (ms) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    if (ms < 3600000) return `${(ms / 60000).toFixed(0)}m`;
    if (ms < 86400000) return `${(ms / 3600000).toFixed(0)}h`;
    return `${(ms / 86400000).toFixed(0)}d`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-7xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="wifi" className="w-6 h-6 text-success" />
            <h2 className="text-xl font-semibold">Market Intelligence Integrator</h2>
            <div className="px-2 py-1 bg-success/10 text-success text-xs rounded font-medium">
              REAL-TIME DATA
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-success/50 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Live Data Streaming</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <Icon name="x" className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Categories Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4 overflow-auto">
            <h3 className="font-medium mb-4">Data Categories</h3>
            <div className="space-y-2">
              {Object.entries(dataCategories).map(([key, category]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    activeCategory === key
                      ? 'bg-green-600 text-white'
                      : 'bg-white hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={category.icon} className="w-5 h-5" />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <p className="text-sm opacity-75">{category.description}</p>
                  <div className="text-xs opacity-75 mt-1">
                    {Object.keys(category.feeds).length} providers
                  </div>
                </button>
              ))}
            </div>

            {/* Live Data Preview */}
            <div className="mt-6">
              <h4 className="font-medium mb-3">Live Data Stream</h4>
              <div className="space-y-2">
                {Object.entries(liveData).slice(0, 5).map(([key, data]) => (
                  <div key={key} className="bg-white rounded p-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{key.replace('_', ' ')}</span>
                      <div className="text-right">
                        <div className="font-medium">
                          {typeof data.value === 'number' ? data.value.toFixed(2) :
                           typeof data.price === 'number' ? data.price.toFixed(2) :
                           typeof data.yield === 'number' ? `${(data.yield).toFixed(2)}%` :
                           typeof data.rate === 'number' ? data.rate.toFixed(4) : 'N/A'}
                        </div>
                        <div className={`text-xs ${
                          (data.change || 0) > 0 ? 'text-success' : 'text-destructive'
                        }`}>
                          {(data.change || 0) > 0 ? '↗' : '↘'} {Math.abs(data.change || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            <div className="space-y-6">
              {/* Category Overview */}
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  {dataCategories[activeCategory]?.name} Providers
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {Object.entries(dataCategories[activeCategory]?.feeds || {}).map(([feedKey, feed]) => (
                    <div key={feedKey} className="bg-white border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">{feed.name}</h4>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(feed.status)}`}>
                            {feed.status}
                          </span>
                        </div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={subscriptions[feedKey] || false}
                            onChange={() => toggleSubscription(feedKey)}
                            className="mr-2"
                          />
                          <span className="text-sm">Subscribe</span>
                        </label>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Latency:</span>
                          <div className="font-medium">{formatLatency(dataLatency[feedKey] || feed.latency)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Cost:</span>
                          <div className="font-medium">${feed.cost}/mo</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Quota:</span>
                          <div className="font-medium">
                            {apiConnections[feedKey]?.quota_used?.toFixed(0) || 0}%
                          </div>
                        </div>
                      </div>

                      {apiConnections[feedKey] && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Rate Limit: {apiConnections[feedKey].rate_limit}/min</span>
                            <span>Last Ping: {apiConnections[feedKey].last_ping.toLocaleTimeString()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Model Integration Settings */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Model Integration Settings</h3>
                <div className="space-y-4">
                  {Object.entries(modelIntegrations).map(([modelKey, integration]) => (
                    <div key={modelKey} className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">{integration.name}</h4>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={integration.auto_update}
                            onChange={() => {/* Handle toggle */}}
                            className="mr-2"
                          />
                          <span className="text-sm">Auto-update</span>
                        </label>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <h5 className="text-sm font-medium mb-2">Data Feeds</h5>
                          <div className="text-sm text-muted-foreground space-y-1">
                            {integration.feeds.map((feed, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-success/50 rounded-full"></div>
                                {feed}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h5 className="text-sm font-medium mb-2">Linked Cells</h5>
                          <div className="flex flex-wrap gap-2">
                            {integration.cells.map((cell, index) => (
                              <span key={index} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">
                                {cell}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Quality Monitoring */}
              <div className="bg-white border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Data Quality Monitoring</h3>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                  <div className="bg-success/5 p-4 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-1">Data Freshness</h4>
                    <p className="text-2xl font-bold text-success">98.5%</p>
                    <p className="text-sm text-success">Within SLA</p>
                  </div>
                  <div className="bg-primary/5 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-1">Coverage Rate</h4>
                    <p className="text-2xl font-bold text-primary">95.2%</p>
                    <p className="text-sm text-primary">Data points filled</p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-medium text-orange-900 mb-1">Anomaly Score</h4>
                    <p className="text-2xl font-bold text-orange-700">2.1%</p>
                    <p className="text-sm text-warning">Outliers detected</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h4 className="font-medium text-purple-900 mb-1">Latency Score</h4>
                    <p className="text-2xl font-bold text-purple-700">A+</p>
                    <p className="text-sm text-primary">Sub-second delivery</p>
                  </div>
                </div>
              </div>

              {/* API Usage Analytics */}
              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Daily Usage Summary</h4>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">API Calls:</span>
                    <div className="font-medium">247,583</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Data Points:</span>
                    <div className="font-medium">1.2M</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cost Today:</span>
                    <div className="font-medium">$127.50</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Monthly Budget:</span>
                    <div className="font-medium">78% used</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketIntelligenceIntegrator;
