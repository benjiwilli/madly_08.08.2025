import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageScaffold from '../../components/layout/PageScaffold';
import Toolbar from '../../components/layout/Toolbar';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { 
  Shield, 
  AlertTriangle, 
  TrendingDown, 
  FileCheck, 
  Zap, 
  Lock,
  BarChart3,
  PieChart,
  Activity,
  Target,
  AlertCircle,
  CheckCircle,
  XCircle,
  Settings,
  Download,
  RefreshCw,
  Eye,
  Filter,
  Calendar,
  Users,
  Building,
  Leaf,
  Scale,
  Globe,
  ShieldAlert,
  Database,
  CreditCard,
  FileText,
  Bell,
  ArrowUp,
  ArrowDown,
  Minus,
  Brain,
  Calculator,
  Cpu
} from 'lucide-react';
import PortfolioRiskAnalytics from './components/PortfolioRiskAnalytics';
import ESGRiskMonitoring from './components/ESGRiskMonitoring';
import RegulatoryCompliance from './components/RegulatoryCompliance';
import StressTesting from './components/StressTesting';
import CyberRiskManagement from './components/CyberRiskManagement';
import InsuranceManagement from './components/InsuranceManagement';
import EnterpriseRiskPlatform from './components/EnterpriseRiskPlatform';
import RealtimeRiskMonitor from './components/RealtimeRiskMonitor';
import PredictiveRiskModeler from './components/PredictiveRiskModeler';
import CorrelationAnalyzer from './components/CorrelationAnalyzer';
import VaRCalculationEngine from './components/VaRCalculationEngine';
import MonteCarloSimulator from './components/MonteCarloSimulator';
import EarlyWarningSystem from './components/EarlyWarningSystem';
import RegulatoryComplianceCenter from './components/RegulatoryComplianceCenter';
import ESGRiskIntegrator from './components/ESGRiskIntegrator';

const RISK_LEVELS = {
  LOW: { color: 'text-success', bg: 'bg-success/5', label: 'Low Risk' },
  MEDIUM: { color: 'text-warning', bg: 'bg-warning/5', label: 'Medium Risk' },
  HIGH: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'High Risk' },
  CRITICAL: { color: 'text-red-800', bg: 'bg-destructive/10', label: 'Critical Risk' }
};

export default function RiskManagement() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [timeframe, setTimeframe] = useState('30d');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  // Sample risk data - in production this would come from APIs
  const [riskMetrics, setRiskMetrics] = useState({
    portfolioRisk: {
      overall: 'MEDIUM',
      concentration: 0.65,
      correlation: 0.42,
      var: 2.8,
      volatility: 0.18
    },
    esgRisk: {
      environmental: 'LOW',
      social: 'MEDIUM',
      governance: 'LOW',
      score: 78
    },
    compliance: {
      status: 'COMPLIANT',
      violations: 0,
      checks: 12,
      coverage: 0.95
    },
    cyber: {
      threatLevel: 'MEDIUM',
      incidents: 2,
      vulnerabilities: 5,
      score: 82
    },
    insurance: {
      coverage: 0.88,
      claims: 1,
      premiums: 450000,
      renewals: 3
    }
  });

  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'risk',
      severity: 'HIGH',
      title: 'Concentration Risk Alert',
      message: 'Technology sector exposure exceeds 35% threshold',
      timestamp: new Date(Date.now() - 1800000),
      category: 'portfolio'
    },
    {
      id: 2,
      type: 'compliance',
      severity: 'MEDIUM',
      title: 'ESG Reporting Due',
      message: 'Q3 ESG compliance report due in 5 days',
      timestamp: new Date(Date.now() - 3600000),
      category: 'esg'
    },
    {
      id: 3,
      type: 'cyber',
      severity: 'MEDIUM',
      title: 'Security Vulnerability',
      message: 'Medium severity vulnerability detected in portfolio company',
      timestamp: new Date(Date.now() - 7200000),
      category: 'cyber'
    }
  ]);

  const tabs = [
    { id: 'overview', label: 'Risk Overview', icon: Shield },
    { id: 'enterprise', label: 'Enterprise Platform', icon: Building },
    { id: 'realtime', label: 'Real-time Monitor', icon: Activity },
    { id: 'predictive', label: 'Predictive AI', icon: Brain },
    { id: 'correlation', label: 'Correlation Analysis', icon: BarChart3 },
    { id: 'var', label: 'VaR Engine', icon: Calculator },
    { id: 'montecarlo', label: 'Monte Carlo', icon: Cpu },
    { id: 'earlywarning', label: 'Early Warning', icon: Bell },
    { id: 'compliance', label: 'Compliance Center', icon: Scale },
    { id: 'esg', label: 'ESG Integration', icon: Leaf },
    { id: 'portfolio', label: 'Portfolio Risk', icon: PieChart },
    { id: 'stress', label: 'Stress Testing', icon: TrendingDown },
    { id: 'cyber', label: 'Cyber Risk', icon: Lock },
    { id: 'insurance', label: 'Insurance', icon: Shield }
  ];

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLastUpdated(new Date());
    setRefreshing(false);
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'LOW': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'MEDIUM': return <AlertCircle className="w-4 h-4 text-warning" />;
      case 'HIGH': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'CRITICAL': return <XCircle className="w-4 h-4 text-red-800" />;
      default: return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Risk Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Portfolio Risk</p>
                <div className="flex items-center gap-2 mt-1">
                  {getRiskIcon(riskMetrics.portfolioRisk.overall)}
                  <span className="font-semibold">{RISK_LEVELS[riskMetrics.portfolioRisk.overall].label}</span>
                </div>
              </div>
              <PieChart className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">ESG Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold text-success">{riskMetrics.esgRisk.score}</span>
                  <span className="text-sm text-muted-foreground">/100</span>
                </div>
              </div>
              <Leaf className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Compliance</p>
                <div className="flex items-center gap-2 mt-1">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <span className="font-semibold text-success">Compliant</span>
                </div>
              </div>
              <Scale className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Cyber Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold text-primary">{riskMetrics.cyber.score}</span>
                  <span className="text-sm text-muted-foreground">/100</span>
                </div>
              </div>
              <Lock className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Active Risk Alerts
            <Badge variant="destructive">{alerts.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alerts.map(alert => (
              <div key={alert.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                <div className="mt-1">
                  {getRiskIcon(alert.severity)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{alert.title}</h4>
                    <Badge variant={alert.severity === 'HIGH' ? 'destructive' : 'secondary'} size="sm">
                      {alert.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {alert.timestamp.toLocaleString()}
                  </p>
                </div>
                <Button size="sm" variant="outline">
                  View
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button variant="outline" className="flex items-center gap-2 justify-start p-4 h-auto">
              <BarChart3 className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Run Stress Test</div>
                <div className="text-xs text-muted-foreground">Portfolio scenarios</div>
              </div>
            </Button>
            <Button variant="outline" className="flex items-center gap-2 justify-start p-4 h-auto">
              <FileText className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">ESG Report</div>
                <div className="text-xs text-muted-foreground">Generate report</div>
              </div>
            </Button>
            <Button variant="outline" className="flex items-center gap-2 justify-start p-4 h-auto">
              <Database className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Risk Export</div>
                <div className="text-xs text-muted-foreground">Download data</div>
              </div>
            </Button>
            <Button variant="outline" className="flex items-center gap-2 justify-start p-4 h-auto">
              <Settings className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Configure</div>
                <div className="text-xs text-muted-foreground">Risk settings</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <PageScaffold
      header={
        <Toolbar className="z-30">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="h2 flex items-center gap-2">
                <Shield className="w-6 h-6" />
                Enterprise Risk Management Platform
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Institutional-grade risk analytics, monitoring, and compliance center
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </div>
          </div>
        </Toolbar>
      }
    >
      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-border">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap
                    ${activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'enterprise' && <EnterpriseRiskPlatform />}
        {activeTab === 'realtime' && <RealtimeRiskMonitor />}
        {activeTab === 'predictive' && <PredictiveRiskModeler />}
        {activeTab === 'correlation' && <CorrelationAnalyzer />}
        {activeTab === 'var' && <VaRCalculationEngine />}
        {activeTab === 'montecarlo' && <MonteCarloSimulator />}
        {activeTab === 'earlywarning' && <EarlyWarningSystem />}
        {activeTab === 'compliance' && <RegulatoryComplianceCenter />}
        {activeTab === 'esg' && <ESGRiskIntegrator />}
        {activeTab === 'portfolio' && <PortfolioRiskAnalytics />}
        {activeTab === 'stress' && <StressTesting />}
        {activeTab === 'cyber' && <CyberRiskManagement />}
        {activeTab === 'insurance' && <InsuranceManagement />}
      </div>
    </PageScaffold>
  );
}