import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Activity, 
  Bell, 
  Eye,
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Zap,
  Clock,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Filter,
  Search,
  AlertCircle,
  CheckCircle,
  XCircle,
  Radio,
  Wifi,
  WifiOff,
  Calendar,
  BarChart3,
  LineChart,
  Gauge
} from 'lucide-react';

const MONITORING_STATUS = {
  ACTIVE: { color: 'text-success', bg: 'bg-success/5', label: 'Active' },
  PAUSED: { color: 'text-warning', bg: 'bg-warning/5', label: 'Paused' },
  ERROR: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'Error' },
  OFFLINE: { color: 'text-muted-foreground', bg: 'bg-muted/50', label: 'Offline' }
};

const ALERT_TYPES = {
  THRESHOLD: { icon: Gauge, color: 'text-warning', label: 'Threshold Breach' },
  TREND: { icon: TrendingUp, color: 'text-primary', label: 'Trend Alert' },
  ANOMALY: { icon: Zap, color: 'text-primary', label: 'Anomaly Detection' },
  CORRELATION: { icon: BarChart3, color: 'text-cyan-600', label: 'Correlation Change' },
  REGULATORY: { icon: AlertTriangle, color: 'text-destructive', label: 'Regulatory Alert' }
};

export default function RealtimeRiskMonitor() {
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('ACTIVE');
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(5);

  const [monitoringData, setMonitoringData] = useState({
    systemHealth: {
      status: 'ACTIVE',
      uptime: '99.97%',
      lastUpdate: new Date(),
      dataFeeds: 15,
      activeMonitors: 42,
      processedEvents: 156842
    },
    liveMetrics: {
      portfolioVar: 2.8,
      volatility: 18.5,
      correlation: 0.45,
      exposureUtilization: 0.72,
      riskScore: 75
    },
    activeAlerts: [
      {
        id: 1,
        type: 'THRESHOLD',
        severity: 'HIGH',
        title: 'VaR Limit Breach',
        description: 'Portfolio VaR exceeded 95% confidence threshold',
        metric: 'Portfolio VaR',
        currentValue: '3.2%',
        threshold: '3.0%',
        timestamp: new Date(Date.now() - 300000),
        source: 'Risk Engine',
        portfolioCompany: 'TechCorp Holdings',
        status: 'ACTIVE'
      },
      {
        id: 2,
        type: 'ANOMALY',
        severity: 'MEDIUM',
        title: 'Volatility Spike',
        description: 'Unusual volatility pattern detected in healthcare sector',
        metric: 'Sector Volatility',
        currentValue: '24.1%',
        threshold: '20.0%',
        timestamp: new Date(Date.now() - 600000),
        source: 'ML Analytics',
        portfolioCompany: 'MedTech Solutions',
        status: 'INVESTIGATING'
      },
      {
        id: 3,
        type: 'CORRELATION',
        severity: 'MEDIUM',
        title: 'Correlation Breakdown',
        description: 'Asset correlation dropped below expected range',
        metric: 'Cross-Asset Correlation',
        currentValue: '0.12',
        threshold: '0.25',
        timestamp: new Date(Date.now() - 900000),
        source: 'Correlation Engine',
        portfolioCompany: 'Global Infrastructure',
        status: 'MONITORING'
      },
      {
        id: 4,
        type: 'TREND',
        severity: 'LOW',
        title: 'Credit Spread Widening',
        description: 'Gradual increase in credit spreads observed',
        metric: 'Credit Spread',
        currentValue: '185 bps',
        threshold: '200 bps',
        timestamp: new Date(Date.now() - 1200000),
        source: 'Credit Monitor',
        portfolioCompany: 'Financial Services Inc',
        status: 'WATCHING'
      },
      {
        id: 5,
        type: 'REGULATORY',
        severity: 'HIGH',
        title: 'Compliance Deadline',
        description: 'Regulatory filing deadline approaching',
        metric: 'Compliance Status',
        currentValue: '2 days',
        threshold: '5 days',
        timestamp: new Date(Date.now() - 1800000),
        source: 'Compliance System',
        portfolioCompany: 'Energy Ventures',
        status: 'ACTION_REQUIRED'
      }
    ],
    dataFeeds: [
      { name: 'Market Data', status: 'ACTIVE', latency: '12ms', lastUpdate: '2s ago' },
      { name: 'Credit Ratings', status: 'ACTIVE', latency: '45ms', lastUpdate: '5s ago' },
      { name: 'Economic Indicators', status: 'ACTIVE', latency: '230ms', lastUpdate: '1m ago' },
      { name: 'ESG Scores', status: 'ACTIVE', latency: '180ms', lastUpdate: '3m ago' },
      { name: 'Regulatory Feeds', status: 'ACTIVE', latency: '95ms', lastUpdate: '30s ago' },
      { name: 'Portfolio Data', status: 'ACTIVE', latency: '25ms', lastUpdate: '1s ago' }
    ]
  });

  useEffect(() => {
    let interval;
    if (isMonitoring) {
      interval = setInterval(() => {
        setMonitoringData(prev => ({
          ...prev,
          systemHealth: {
            ...prev.systemHealth,
            lastUpdate: new Date(),
            processedEvents: prev.systemHealth.processedEvents + Math.floor(Math.random() * 10) + 1
          },
          liveMetrics: {
            ...prev.liveMetrics,
            portfolioVar: prev.liveMetrics.portfolioVar + (Math.random() - 0.5) * 0.1,
            volatility: prev.liveMetrics.volatility + (Math.random() - 0.5) * 0.5,
            correlation: Math.max(0, Math.min(1, prev.liveMetrics.correlation + (Math.random() - 0.5) * 0.02))
          }
        }));
      }, refreshInterval * 1000);
    }
    return () => clearInterval(interval);
  }, [isMonitoring, refreshInterval]);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'LOW': return 'text-success';
      case 'MEDIUM': return 'text-warning';
      case 'HIGH': return 'text-destructive';
      case 'CRITICAL': return 'text-red-800';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      ACTIVE: 'destructive',
      INVESTIGATING: 'secondary',
      MONITORING: 'outline',
      WATCHING: 'default',
      ACTION_REQUIRED: 'destructive'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status.replace('_', ' ')}</Badge>;
  };

  const filteredAlerts = monitoringData.activeAlerts.filter(alert => {
    const matchesFilter = filter === 'ALL' || alert.type === filter;
    const matchesSearch = searchTerm === '' || 
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.portfolioCompany.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Monitoring Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Real-time Risk Monitoring
              <div className="flex items-center gap-1 ml-2">
                {connectionStatus === 'ACTIVE' ? (
                  <Wifi className="w-4 h-4 text-success" />
                ) : (
                  <WifiOff className="w-4 h-4 text-destructive" />
                )}
                <Badge variant={connectionStatus === 'ACTIVE' ? 'default' : 'destructive'}>
                  {MONITORING_STATUS[connectionStatus].label}
                </Badge>
              </div>
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
              >
                <option value={1}>1 second</option>
                <option value={5}>5 seconds</option>
                <option value={10}>10 seconds</option>
                <option value={30}>30 seconds</option>
              </select>
              <Button
                size="sm"
                variant={isMonitoring ? "destructive" : "default"}
                onClick={() => setIsMonitoring(!isMonitoring)}
                className="flex items-center gap-2"
              >
                {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isMonitoring ? 'Pause' : 'Start'}
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">System Uptime</p>
              <p className="text-lg font-bold text-success">{monitoringData.systemHealth.uptime}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Monitors</p>
              <p className="text-lg font-bold">{monitoringData.systemHealth.activeMonitors}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Data Feeds</p>
              <p className="text-lg font-bold">{monitoringData.systemHealth.dataFeeds}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Events Processed</p>
              <p className="text-lg font-bold">{monitoringData.systemHealth.processedEvents.toLocaleString()}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Alerts</p>
              <p className="text-lg font-bold text-destructive">{monitoringData.activeAlerts.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Last Update</p>
              <p className="text-lg font-bold">{monitoringData.systemHealth.lastUpdate.toLocaleTimeString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Metrics Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="w-5 h-5" />
            Live Risk Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-border">
                    <div 
                      className="w-16 h-16 rounded-full border-4 border-blue-600 border-t-transparent animate-pulse"
                      style={{ 
                        transform: `rotate(${monitoringData.liveMetrics.portfolioVar * 36}deg)` 
                      }}
                    ></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold">{monitoringData.liveMetrics.portfolioVar.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Portfolio VaR</p>
            </div>

            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-border">
                    <div 
                      className="w-16 h-16 rounded-full border-4 border-orange-600 border-t-transparent"
                      style={{ 
                        background: `conic-gradient(#ea580c ${monitoringData.liveMetrics.volatility * 2}%, #e5e7eb 0)`,
                        borderRadius: '50%'
                      }}
                    ></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold">{monitoringData.liveMetrics.volatility.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Volatility</p>
            </div>

            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-border">
                    <div 
                      className="w-16 h-16 rounded-full border-4 border-purple-600 border-t-transparent"
                      style={{ 
                        background: `conic-gradient(#9333ea ${monitoringData.liveMetrics.correlation * 360}%, #e5e7eb 0)`,
                        borderRadius: '50%'
                      }}
                    ></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold">{monitoringData.liveMetrics.correlation.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Correlation</p>
            </div>

            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-border">
                    <div 
                      className="w-16 h-16 rounded-full border-4 border-cyan-600 border-t-transparent"
                      style={{ 
                        background: `conic-gradient(#0891b2 ${monitoringData.liveMetrics.exposureUtilization * 360}%, #e5e7eb 0)`,
                        borderRadius: '50%'
                      }}
                    ></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold">{Math.round(monitoringData.liveMetrics.exposureUtilization * 100)}%</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Exposure</p>
            </div>

            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-border">
                    <div 
                      className="w-16 h-16 rounded-full border-4 border-green-600 border-t-transparent"
                      style={{ 
                        background: `conic-gradient(#16a34a ${monitoringData.liveMetrics.riskScore * 3.6}%, #e5e7eb 0)`,
                        borderRadius: '50%'
                      }}
                    ></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold">{monitoringData.liveMetrics.riskScore}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Risk Score</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-time Alerts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Real-time Alerts
              <Badge variant="destructive">{filteredAlerts.length}</Badge>
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-2 top-2.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search alerts..."
                  className="pl-8 pr-3 py-2 text-sm border border-border rounded"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="ALL">All Types</option>
                {Object.keys(ALERT_TYPES).map(type => (
                  <option key={type} value={type}>{ALERT_TYPES[type].label}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredAlerts.map(alert => {
              const AlertIcon = ALERT_TYPES[alert.type].icon;
              return (
                <div key={alert.id} className="p-4 border border-border rounded-lg hover:bg-muted/50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-muted/50">
                        <AlertIcon className={`w-4 h-4 ${ALERT_TYPES[alert.type].color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{alert.title}</h4>
                          <Badge variant={alert.severity === 'HIGH' ? 'destructive' : alert.severity === 'MEDIUM' ? 'secondary' : 'default'} size="sm">
                            {alert.severity}
                          </Badge>
                          {getStatusBadge(alert.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                          <div>
                            <span className="text-muted-foreground">Current:</span>
                            <p className="font-medium">{alert.currentValue}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Threshold:</span>
                            <p className="font-medium">{alert.threshold}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Company:</span>
                            <p className="font-medium">{alert.portfolioCompany}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Time:</span>
                            <p className="font-medium">{alert.timestamp.toLocaleTimeString()}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm">
                        Resolve
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Data Feed Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Radio className="w-5 h-5" />
            Data Feed Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {monitoringData.dataFeeds.map((feed, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{feed.name}</h4>
                  <div className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${feed.status === 'ACTIVE' ? 'bg-green-600' : 'bg-red-600'}`}></div>
                    <Badge variant={feed.status === 'ACTIVE' ? 'default' : 'destructive'} size="sm">
                      {feed.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Latency:</span>
                    <span className="font-medium">{feed.latency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Update:</span>
                    <span className="font-medium">{feed.lastUpdate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}