/**
 * Real-time Pricing Hub
 * Market data integration and real-time valuation updates
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Globe,
  Database,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
  LineChart,
  Target,
  Wifi,
  WifiOff,
  Settings
} from 'lucide-react';

const RealtimePricingHub = () => {
  const [activeView, setActiveView] = useState('market-data');
  const [isConnected, setIsConnected] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [marketData] = useState([
    {
      id: 1,
      symbol: 'MSFT',
      name: 'Microsoft Corporation',
      price: 412.85,
      change: 5.23,
      changePercent: 1.28,
      volume: 18450000,
      lastUpdate: '2024-12-31 15:59:45',
      exchange: 'NASDAQ',
      relevantTo: 'TechCorp Solutions'
    },
    {
      id: 2,
      symbol: 'JNJ',
      name: 'Johnson & Johnson',
      price: 158.92,
      change: -1.15,
      changePercent: -0.72,
      volume: 12350000,
      lastUpdate: '2024-12-31 15:59:45',
      exchange: 'NYSE',
      relevantTo: 'Healthcare Innovations'
    },
    {
      id: 3,
      symbol: 'HON',
      name: 'Honeywell International',
      price: 215.67,
      change: 3.44,
      changePercent: 1.62,
      volume: 8750000,
      lastUpdate: '2024-12-31 15:59:45',
      exchange: 'NASDAQ',
      relevantTo: 'Industrial Dynamics'
    },
    {
      id: 4,
      symbol: 'PG',
      name: 'Procter & Gamble',
      price: 166.43,
      change: 0.89,
      changePercent: 0.54,
      volume: 5420000,
      lastUpdate: '2024-12-31 15:59:45',
      exchange: 'NYSE',
      relevantTo: 'Consumer Brands Co'
    },
    {
      id: 5,
      symbol: 'JPM',
      name: 'JPMorgan Chase & Co',
      price: 234.12,
      change: 2.76,
      changePercent: 1.19,
      volume: 14230000,
      lastUpdate: '2024-12-31 15:59:45',
      exchange: 'NYSE',
      relevantTo: 'Financial Services Group'
    }
  ]);

  const [pricingStreams] = useState([
    {
      id: 1,
      name: 'Bloomberg Terminal',
      status: 'Connected',
      latency: '12ms',
      coverage: '45M+ instruments',
      lastUpdate: '2024-12-31 15:59:45',
      reliability: 99.9
    },
    {
      id: 2,
      name: 'Refinitiv Eikon',
      status: 'Connected',
      latency: '18ms',
      coverage: '70M+ instruments',
      lastUpdate: '2024-12-31 15:59:44',
      reliability: 99.8
    },
    {
      id: 3,
      name: 'FactSet',
      status: 'Connected',
      latency: '25ms',
      coverage: '35M+ instruments',
      lastUpdate: '2024-12-31 15:59:43',
      reliability: 99.7
    },
    {
      id: 4,
      name: 'S&P Capital IQ',
      status: 'Delayed',
      latency: '245ms',
      coverage: '25M+ instruments',
      lastUpdate: '2024-12-31 15:58:12',
      reliability: 98.9
    }
  ]);

  const [valuationImpacts] = useState([
    {
      id: 1,
      portfolio: 'TechCorp Solutions',
      currentValue: 85000000,
      marketImpact: 2150000,
      impactPercent: 2.53,
      confidence: 'High',
      lastUpdated: '2024-12-31 15:59:45'
    },
    {
      id: 2,
      portfolio: 'Healthcare Innovations',
      currentValue: 72000000,
      marketImpact: -518400,
      impactPercent: -0.72,
      confidence: 'High',
      lastUpdated: '2024-12-31 15:59:45'
    },
    {
      id: 3,
      portfolio: 'Industrial Dynamics',
      currentValue: 95000000,
      marketImpact: 1539000,
      impactPercent: 1.62,
      confidence: 'Medium',
      lastUpdated: '2024-12-31 15:59:45'
    },
    {
      id: 4,
      portfolio: 'Consumer Brands Co',
      currentValue: 68000000,
      marketImpact: 367200,
      impactPercent: 0.54,
      confidence: 'Medium',
      lastUpdated: '2024-12-31 15:59:45'
    },
    {
      id: 5,
      portfolio: 'Financial Services Group',
      currentValue: 105000000,
      marketImpact: 1249500,
      impactPercent: 1.19,
      confidence: 'High',
      lastUpdated: '2024-12-31 15:59:45'
    }
  ]);

  const views = [
    { id: 'market-data', label: 'Market Data', icon: LineChart },
    { id: 'data-sources', label: 'Data Sources', icon: Database },
    { id: 'valuation-impact', label: 'Valuation Impact', icon: Target },
    { id: 'analytics', label: 'Pricing Analytics', icon: BarChart3 }
  ];

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        setLastUpdate(new Date());
      }, 30000); // Update every 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatLargeCurrency = (amount) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    return formatCurrency(amount);
  };

  const formatVolume = (volume) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(0)}K`;
    }
    return volume.toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Connected': return 'bg-success/10 text-green-800';
      case 'Delayed': return 'bg-warning/10 text-yellow-800';
      case 'Disconnected': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Connected': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'Delayed': return <Clock className="w-4 h-4 text-warning" />;
      case 'Disconnected': return <AlertCircle className="w-4 h-4 text-destructive" />;
      default: return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'High': return 'bg-success/10 text-green-800';
      case 'Medium': return 'bg-warning/10 text-yellow-800';
      case 'Low': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const renderMarketData = () => (
    <div className="space-y-6">
      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-border p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Instruments</p>
              <p className="text-2xl font-bold text-foreground mt-1">245</p>
              <div className="flex items-center mt-2 text-sm text-success">
                <TrendingUp size={16} className="mr-1" />
                <span>Real-time tracking</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-primary/10 text-primary">
              <Activity size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-border p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Data Latency</p>
              <p className="text-2xl font-bold text-foreground mt-1">15ms</p>
              <div className="flex items-center mt-2 text-sm text-success">
                <Zap size={16} className="mr-1" />
                <span>Ultra-low latency</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-success/10 text-success">
              <Zap size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-border p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Update Frequency</p>
              <p className="text-2xl font-bold text-foreground mt-1">30s</p>
              <div className="flex items-center mt-2 text-sm">
                {isConnected ? (
                  <>
                    <Wifi size={16} className="mr-1 text-success" />
                    <span className="text-success">Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff size={16} className="mr-1 text-destructive" />
                    <span className="text-destructive">Disconnected</span>
                  </>
                )}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-purple-100 text-primary">
              <RefreshCw size={24} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Real-time Market Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Real-time Market Data</h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded border-border text-primary shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-muted-foreground">Auto Refresh</span>
                </label>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                <RefreshCw size={16} className="mr-2" />
                Refresh Now
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Symbol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Change</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Volume</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Exchange</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Relevant To</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Update</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {marketData.map((stock) => (
                <tr key={stock.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-medium text-foreground">{stock.symbol}</div>
                      <div className="text-sm text-muted-foreground">{stock.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">{formatCurrency(stock.price)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`flex items-center text-sm font-medium ${stock.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {stock.change >= 0 ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
                      {formatCurrency(Math.abs(stock.change))} ({Math.abs(stock.changePercent).toFixed(2)}%)
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatVolume(stock.volume)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{stock.exchange}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{stock.relevantTo}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{stock.lastUpdate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderDataSources = () => (
    <div className="space-y-6">
      {/* Data Sources Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pricingStreams.map((source, index) => (
          <motion.div
            key={source.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{source.name}</h3>
              {getStatusIcon(source.status)}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status:</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(source.status)}`}>
                  {source.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Latency:</span>
                <span className="text-sm font-medium text-foreground">{source.latency}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Coverage:</span>
                <span className="text-sm font-medium text-foreground">{source.coverage}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Reliability:</span>
                <span className="text-sm font-medium text-success">{source.reliability}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Update:</span>
                <span className="text-sm text-muted-foreground">{source.lastUpdate}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Configuration Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Data Source Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Primary Data Source</label>
            <select className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Bloomberg Terminal</option>
              <option>Refinitiv Eikon</option>
              <option>FactSet</option>
              <option>S&P Capital IQ</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Backup Data Source</label>
            <select className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Refinitiv Eikon</option>
              <option>Bloomberg Terminal</option>
              <option>FactSet</option>
              <option>S&P Capital IQ</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Update Frequency</label>
            <select className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Real-time</option>
              <option>30 seconds</option>
              <option>1 minute</option>
              <option>5 minutes</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Failover Threshold</label>
            <select className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>5 seconds</option>
              <option>10 seconds</option>
              <option>30 seconds</option>
              <option>1 minute</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );

  const renderValuationImpact = () => (
    <div className="space-y-6">
      {/* Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Total Portfolio Impact</h3>
          <div className="text-3xl font-bold text-success mb-2">+$4.8M</div>
          <div className="text-sm text-muted-foreground">+1.15% from market movements</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Positive Contributors</h3>
          <div className="text-3xl font-bold text-success mb-2">4</div>
          <div className="text-sm text-muted-foreground">Companies with positive impact</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Negative Contributors</h3>
          <div className="text-3xl font-bold text-destructive mb-2">1</div>
          <div className="text-sm text-muted-foreground">Companies with negative impact</div>
        </div>
      </div>

      {/* Detailed Impact Analysis */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Valuation Impact by Portfolio Company</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Portfolio Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Current Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Market Impact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Impact %</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Confidence</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Updated</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {valuationImpacts.map((impact) => (
                <tr key={impact.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-foreground">{impact.portfolio}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">{formatLargeCurrency(impact.currentValue)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`flex items-center text-sm font-medium ${impact.marketImpact >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {impact.marketImpact >= 0 ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
                      {formatLargeCurrency(Math.abs(impact.marketImpact))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${impact.impactPercent >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {impact.impactPercent >= 0 ? '+' : ''}{impact.impactPercent.toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConfidenceColor(impact.confidence)}`}>
                      {impact.confidence}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{impact.lastUpdated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Price Volatility</h3>
          <div className="text-2xl font-bold text-foreground mb-1">18.5%</div>
          <div className="text-sm text-muted-foreground">30-day average</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Correlation Score</h3>
          <div className="text-2xl font-bold text-foreground mb-1">0.75</div>
          <div className="text-sm text-muted-foreground">With market index</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Data Quality</h3>
          <div className="text-2xl font-bold text-success mb-1">99.2%</div>
          <div className="text-sm text-muted-foreground">Accuracy score</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Update Success</h3>
          <div className="text-2xl font-bold text-success mb-1">99.8%</div>
          <div className="text-sm text-muted-foreground">Last 24 hours</div>
        </div>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Price Movement Analysis</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Positive movements</span>
              <span className="text-sm font-medium text-success">65%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Negative movements</span>
              <span className="text-sm font-medium text-destructive">35%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Average move size</span>
              <span className="text-sm font-medium text-foreground">1.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Largest gain</span>
              <span className="text-sm font-medium text-success">+4.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Largest loss</span>
              <span className="text-sm font-medium text-destructive">-2.1%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Data Source Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Bloomberg uptime</span>
              <span className="text-sm font-medium text-success">99.9%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Refinitiv uptime</span>
              <span className="text-sm font-medium text-success">99.8%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">FactSet uptime</span>
              <span className="text-sm font-medium text-success">99.7%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Average latency</span>
              <span className="text-sm font-medium text-foreground">18ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Failed updates</span>
              <span className="text-sm font-medium text-destructive">0.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'market-data': return renderMarketData();
      case 'data-sources': return renderDataSources();
      case 'valuation-impact': return renderValuationImpact();
      case 'analytics': return renderAnalytics();
      default: return renderMarketData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-success/10 text-success">
              <Activity size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Real-time Pricing Hub</h2>
              <p className="text-muted-foreground">Market data integration and real-time valuation updates</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock size={16} className="mr-1" />
              Last updated: {lastUpdate.toLocaleTimeString()}
            </div>
            <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${isConnected ? 'bg-success/10 text-green-800' : 'bg-destructive/10 text-red-800'}`}>
              {isConnected ? <Wifi size={16} className="mr-1" /> : <WifiOff size={16} className="mr-1" />}
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-2">
        <div className="flex space-x-1">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === view.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <view.icon size={16} className="mr-2" />
              {view.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

export default RealtimePricingHub;