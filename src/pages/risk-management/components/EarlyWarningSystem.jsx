import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Bell, 
  AlertTriangle, 
  Zap,
  Eye,
  Settings,
  Filter,
  Clock,
  TrendingUp,
  TrendingDown,
  Target,
  Activity,
  Brain,
  Gauge,
  Radio,
  Shield,
  Building2,
  Users,
  DollarSign,
  BarChart3,
  LineChart,
  CheckCircle,
  XCircle,
  AlertCircle,
  Lightbulb
} from 'lucide-react';

const WARNING_TYPES = {
  THRESHOLD: { label: 'Threshold Alert', icon: Gauge, color: 'text-warning' },
  TREND: { label: 'Trend Warning', icon: TrendingUp, color: 'text-primary' },
  ANOMALY: { label: 'Anomaly Detection', icon: Zap, color: 'text-primary' },
  PREDICTION: { label: 'Predictive Alert', icon: Brain, color: 'text-cyan-600' },
  CORRELATION: { label: 'Correlation Alert', icon: BarChart3, color: 'text-success' },
  REGULATORY: { label: 'Regulatory Warning', icon: Shield, color: 'text-destructive' }
};

const SEVERITY_LEVELS = {
  CRITICAL: { color: 'text-red-800', bg: 'bg-destructive/10', urgency: 'Immediate' },
  HIGH: { color: 'text-destructive', bg: 'bg-destructive/5', urgency: '< 24 hours' },
  MEDIUM: { color: 'text-warning', bg: 'bg-warning/5', urgency: '< 3 days' },
  LOW: { color: 'text-primary', bg: 'bg-primary/5', urgency: '< 1 week' }
};

export default function EarlyWarningSystem() {
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState('severity');
  const [isMonitoring, setIsMonitoring] = useState(true);

  const [warningData, setWarningData] = useState({
    systemStatus: {
      active: true,
      monitorsRunning: 24,
      lastUpdate: new Date(),
      alertsToday: 8,
      falsePositiveRate: 0.12
    },
    activeWarnings: [
      {
        id: 1,
        type: 'THRESHOLD',
        severity: 'CRITICAL',
        title: 'Portfolio VaR Breach',
        description: 'Portfolio VaR exceeded critical threshold of 5%',
        currentValue: 5.8,
        threshold: 5.0,
        confidence: 0.94,
        timeDetected: new Date(Date.now() - 300000),
        timeToEscalate: 900000,
        affectedAssets: ['TechCorp Holdings', 'Innovation Fund'],
        recommendedActions: ['Reduce position size', 'Hedge exposure', 'Review risk limits'],
        status: 'ACTIVE',
        acknowledged: false
      },
      {
        id: 2,
        type: 'PREDICTION',
        severity: 'HIGH',
        title: 'Volatility Spike Predicted',
        description: 'AI model predicts 40% probability of volatility spike in next 48 hours',
        currentValue: 0.40,
        threshold: 0.35,
        confidence: 0.87,
        timeDetected: new Date(Date.now() - 600000),
        timeToEscalate: 172800000,
        affectedAssets: ['Healthcare Portfolio', 'Biotech Ventures'],
        recommendedActions: ['Increase hedging', 'Monitor news flow', 'Prepare contingency'],
        status: 'MONITORING',
        acknowledged: true
      },
      {
        id: 3,
        type: 'ANOMALY',
        severity: 'HIGH',
        title: 'Unusual Trading Pattern',
        description: 'Abnormal trading volumes detected in portfolio company',
        currentValue: 850000,
        threshold: 500000,
        confidence: 0.91,
        timeDetected: new Date(Date.now() - 900000),
        timeToEscalate: 86400000,
        affectedAssets: ['FinTech Solutions'],
        recommendedActions: ['Investigate trading activity', 'Contact management', 'Review insider info'],
        status: 'INVESTIGATING',
        acknowledged: true
      },
      {
        id: 4,
        type: 'CORRELATION',
        severity: 'MEDIUM',
        title: 'Correlation Breakdown',
        description: 'Diversification benefit reduced due to increased correlations',
        currentValue: 0.78,
        threshold: 0.65,
        confidence: 0.83,
        timeDetected: new Date(Date.now() - 1800000),
        timeToEscalate: 259200000,
        affectedAssets: ['Technology Sector', 'Financial Services'],
        recommendedActions: ['Review portfolio allocation', 'Consider rebalancing', 'Add uncorrelated assets'],
        status: 'MONITORING',
        acknowledged: false
      },
      {
        id: 5,
        type: 'REGULATORY',
        severity: 'MEDIUM',
        title: 'Compliance Deadline Approaching',
        description: 'Regulatory filing due in 5 business days',
        currentValue: 5,
        threshold: 7,
        confidence: 1.0,
        timeDetected: new Date(Date.now() - 3600000),
        timeToEscalate: 432000000,
        affectedAssets: ['All Portfolio Companies'],
        recommendedActions: ['Prepare documentation', 'Schedule review', 'Contact legal team'],
        status: 'PENDING_ACTION',
        acknowledged: true
      }
    ],
    predictiveAlerts: [
      {
        id: 1,
        title: 'Market Stress Event',
        probability: 0.23,
        timeframe: '7-10 days',
        expectedImpact: 'Portfolio decline 8-12%',
        triggerFactors: ['Economic indicators', 'Geopolitical tension'],
        confidence: 0.78
      },
      {
        id: 2,
        title: 'Sector Rotation',
        probability: 0.41,
        timeframe: '2-3 weeks',
        expectedImpact: 'Technology underperformance',
        triggerFactors: ['Interest rate changes', 'Earnings season'],
        confidence: 0.85
      },
      {
        id: 3,
        title: 'Liquidity Stress',
        probability: 0.15,
        timeframe: '1-2 months',
        expectedImpact: 'Increased redemption pressure',
        triggerFactors: ['Market volatility', 'Investor sentiment'],
        confidence: 0.72
      }
    ],
    thresholdSettings: [
      { metric: 'Portfolio VaR', current: 5.0, warning: 4.5, critical: 5.0 },
      { metric: 'Volatility', current: 18.5, warning: 20.0, critical: 25.0 },
      { metric: 'Correlation', current: 0.45, warning: 0.60, critical: 0.75 },
      { metric: 'Concentration', current: 0.35, warning: 0.40, critical: 0.50 }
    ]
  });

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(() => {
        setWarningData(prev => ({
          ...prev,
          systemStatus: {
            ...prev.systemStatus,
            lastUpdate: new Date()
          }
        }));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isMonitoring]);

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'CRITICAL': return <XCircle className="w-4 h-4 text-red-800" />;
      case 'HIGH': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'MEDIUM': return <AlertCircle className="w-4 h-4 text-warning" />;
      case 'LOW': return <CheckCircle className="w-4 h-4 text-primary" />;
      default: return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      ACTIVE: 'destructive',
      MONITORING: 'secondary',
      INVESTIGATING: 'outline',
      PENDING_ACTION: 'default'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status.replace('_', ' ')}</Badge>;
  };

  const getTimeRemaining = (timeToEscalate, timeDetected) => {
    const elapsed = Date.now() - timeDetected.getTime();
    const remaining = timeToEscalate - elapsed;
    
    if (remaining <= 0) return 'Escalated';
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      return `${Math.floor(hours / 24)}d ${hours % 24}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const filteredWarnings = warningData.activeWarnings.filter(warning => {
    const severityMatch = filterSeverity === 'ALL' || warning.severity === filterSeverity;
    const typeMatch = filterType === 'ALL' || warning.type === filterType;
    return severityMatch && typeMatch;
  });

  const acknowledgeWarning = (id) => {
    setWarningData(prev => ({
      ...prev,
      activeWarnings: prev.activeWarnings.map(warning =>
        warning.id === id ? { ...warning, acknowledged: true } : warning
      )
    }));
  };

  return (
    <div className="space-y-6">
      {/* System Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Early Warning System
              <div className="flex items-center gap-1 ml-2">
                <Radio className={`w-4 h-4 ${isMonitoring ? 'text-success' : 'text-destructive'}`} />
                <Badge variant={isMonitoring ? 'default' : 'destructive'}>
                  {isMonitoring ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
              >
                <option value="ALL">All Severities</option>
                {Object.keys(SEVERITY_LEVELS).map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="ALL">All Types</option>
                {Object.keys(WARNING_TYPES).map(type => (
                  <option key={type} value={type}>{WARNING_TYPES[type].label}</option>
                ))}
              </select>
              <Button
                size="sm"
                variant={isMonitoring ? "destructive" : "default"}
                onClick={() => setIsMonitoring(!isMonitoring)}
              >
                {isMonitoring ? 'Stop' : 'Start'}
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Monitors</p>
              <p className="text-2xl font-bold text-primary">{warningData.systemStatus.monitorsRunning}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Warnings</p>
              <p className="text-2xl font-bold text-destructive">{filteredWarnings.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Alerts Today</p>
              <p className="text-2xl font-bold">{warningData.systemStatus.alertsToday}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">False Positive Rate</p>
              <p className="text-2xl font-bold text-success">{Math.round(warningData.systemStatus.falsePositiveRate * 100)}%</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Last Update</p>
              <p className="text-2xl font-bold">{warningData.systemStatus.lastUpdate.toLocaleTimeString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Warnings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Active Warnings
            <Badge variant="destructive">{filteredWarnings.filter(w => !w.acknowledged).length} Unacknowledged</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredWarnings.map(warning => {
              const WarningIcon = WARNING_TYPES[warning.type].icon;
              return (
                <div key={warning.id} className={`p-4 border-l-4 rounded-lg ${
                  warning.severity === 'CRITICAL' ? 'border-l-red-800 bg-destructive/5' :
                  warning.severity === 'HIGH' ? 'border-l-red-600 bg-destructive/5' :
                  warning.severity === 'MEDIUM' ? 'border-l-yellow-600 bg-warning/5' :
                  'border-l-blue-600 bg-primary/5'
                } ${!warning.acknowledged ? 'ring-2 ring-offset-2 ring-red-200' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-white">
                        <WarningIcon className={`w-4 h-4 ${WARNING_TYPES[warning.type].color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{warning.title}</h4>
                          {getSeverityIcon(warning.severity)}
                          <Badge variant={warning.severity === 'CRITICAL' || warning.severity === 'HIGH' ? 'destructive' : 'secondary'} size="sm">
                            {warning.severity}
                          </Badge>
                          {getStatusBadge(warning.status)}
                          {!warning.acknowledged && <Badge variant="outline" size="sm">Unacknowledged</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{warning.description}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-3">
                          <div>
                            <span className="text-muted-foreground">Current Value:</span>
                            <p className="font-medium">{warning.currentValue}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Threshold:</span>
                            <p className="font-medium">{warning.threshold}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Confidence:</span>
                            <p className="font-medium">{Math.round(warning.confidence * 100)}%</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Time to Escalate:</span>
                            <p className="font-medium">{getTimeRemaining(warning.timeToEscalate, warning.timeDetected)}</p>
                          </div>
                        </div>

                        <div className="mb-3">
                          <p className="text-xs text-muted-foreground mb-1">Affected Assets:</p>
                          <div className="flex flex-wrap gap-1">
                            {warning.affectedAssets.map((asset, index) => (
                              <Badge key={index} variant="outline" size="sm">{asset}</Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Recommended Actions:</p>
                          <ul className="text-xs text-muted-foreground list-disc list-inside">
                            {warning.recommendedActions.map((action, index) => (
                              <li key={index}>{action}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {!warning.acknowledged && (
                        <Button size="sm" variant="outline" onClick={() => acknowledgeWarning(warning.id)}>
                          Acknowledge
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-1" />
                        Details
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

      {/* Predictive Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            Predictive Risk Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {warningData.predictiveAlerts.map(alert => (
              <div key={alert.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{alert.title}</h4>
                      <Badge variant="outline" size="sm">
                        {Math.round(alert.probability * 100)}% Probability
                      </Badge>
                      <Badge variant="secondary" size="sm">
                        {alert.timeframe}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Expected Impact:</span>
                        <p className="font-medium">{alert.expectedImpact}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Confidence:</span>
                        <p className="font-medium">{Math.round(alert.confidence * 100)}%</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Trigger Factors:</span>
                        <p className="font-medium">{alert.triggerFactors.join(', ')}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-orange-600 h-2 rounded-full"
                          style={{ width: `${alert.probability * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4 mr-1" />
                      Analyze
                    </Button>
                    <Button size="sm">
                      Prepare
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Threshold Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Warning Thresholds
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {warningData.thresholdSettings.map((threshold, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">{threshold.metric}</h4>
                  <span className="text-lg font-bold">{threshold.current}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Warning Level:</span>
                    <span className="font-medium text-warning">{threshold.warning}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Critical Level:</span>
                    <span className="font-medium text-destructive">{threshold.critical}</span>
                  </div>
                  <div className="relative w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="absolute bg-yellow-400 h-3 rounded-full"
                      style={{ 
                        left: `${(threshold.warning / threshold.critical) * 80}%`, 
                        width: `${((threshold.critical - threshold.warning) / threshold.critical) * 80}%`
                      }}
                    ></div>
                    <div 
                      className="absolute bg-destructive/50 h-3 rounded-full"
                      style={{ 
                        left: '80%', 
                        width: '20%'
                      }}
                    ></div>
                    <div 
                      className="absolute w-1 h-3 bg-blue-800 rounded-full"
                      style={{ left: `${(threshold.current / threshold.critical) * 100}%` }}
                    ></div>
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