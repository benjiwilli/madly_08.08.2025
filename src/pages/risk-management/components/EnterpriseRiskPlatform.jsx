import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Shield, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Target,
  Activity,
  BarChart3,
  PieChart,
  Settings,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Percent,
  ArrowUp,
  ArrowDown,
  Minus,
  Globe,
  Building2,
  Users,
  FileText
} from 'lucide-react';

const RISK_CATEGORIES = {
  MARKET: { label: 'Market Risk', color: 'text-primary', bg: 'bg-primary/5' },
  CREDIT: { label: 'Credit Risk', color: 'text-warning', bg: 'bg-orange-50' },
  OPERATIONAL: { label: 'Operational Risk', color: 'text-primary', bg: 'bg-purple-50' },
  LIQUIDITY: { label: 'Liquidity Risk', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  REGULATORY: { label: 'Regulatory Risk', color: 'text-destructive', bg: 'bg-destructive/5' },
  ESG: { label: 'ESG Risk', color: 'text-success', bg: 'bg-success/5' },
  CONCENTRATION: { label: 'Concentration Risk', color: 'text-warning', bg: 'bg-warning/5' },
  COUNTERPARTY: { label: 'Counterparty Risk', color: 'text-primary', bg: 'bg-indigo-50' }
};

const RISK_LEVELS = {
  LOW: { color: 'text-success', bg: 'bg-success/5', label: 'Low', score: 1 },
  MEDIUM: { color: 'text-warning', bg: 'bg-warning/5', label: 'Medium', score: 2 },
  HIGH: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'High', score: 3 },
  CRITICAL: { color: 'text-red-800', bg: 'bg-destructive/10', label: 'Critical', score: 4 }
};

export default function EnterpriseRiskPlatform() {
  const [timeframe, setTimeframe] = useState('1M');
  const [selectedRiskType, setSelectedRiskType] = useState('ALL');
  const [riskData, setRiskData] = useState({
    portfolioRisk: {
      overall: 'MEDIUM',
      score: 72,
      trend: 'up',
      var95: 2.8,
      var99: 4.2,
      volatility: 18.5,
      sharpeRatio: 1.24
    },
    categoryRisks: [
      { category: 'MARKET', level: 'MEDIUM', score: 75, trend: 'up', impact: 'High' },
      { category: 'CREDIT', level: 'LOW', score: 85, trend: 'stable', impact: 'Medium' },
      { category: 'OPERATIONAL', level: 'HIGH', score: 65, trend: 'down', impact: 'High' },
      { category: 'LIQUIDITY', level: 'LOW', score: 88, trend: 'up', impact: 'Low' },
      { category: 'REGULATORY', level: 'MEDIUM', score: 78, trend: 'stable', impact: 'Medium' },
      { category: 'ESG', level: 'LOW', score: 82, trend: 'up', impact: 'Medium' },
      { category: 'CONCENTRATION', level: 'HIGH', score: 62, trend: 'down', impact: 'High' },
      { category: 'COUNTERPARTY', level: 'MEDIUM', score: 76, trend: 'stable', impact: 'Medium' }
    ],
    riskAppetite: {
      current: 68,
      target: 75,
      tolerance: 85,
      utilization: 0.8
    },
    keyMetrics: {
      totalExposure: 2450000000,
      diversificationRatio: 0.72,
      correlationAvg: 0.45,
      stressTestPass: 0.94
    }
  });

  const [activeRisks, setActiveRisks] = useState([
    {
      id: 1,
      category: 'CONCENTRATION',
      title: 'Sector Concentration Alert',
      description: 'Technology sector exposure at 38% exceeds 35% limit',
      severity: 'HIGH',
      impact: '$45M exposure',
      probability: 0.75,
      timeToMitigate: '5 days',
      status: 'ACTIVE'
    },
    {
      id: 2,
      category: 'MARKET',
      title: 'Volatility Spike Warning',
      description: 'Portfolio volatility increased 15% over 5-day period',
      severity: 'MEDIUM',
      impact: '$12M potential loss',
      probability: 0.65,
      timeToMitigate: '2 days',
      status: 'MONITORING'
    },
    {
      id: 3,
      category: 'OPERATIONAL',
      title: 'Key Person Risk',
      description: 'Critical management departure at portfolio company',
      severity: 'HIGH',
      impact: '$8M valuation impact',
      probability: 0.85,
      timeToMitigate: '30 days',
      status: 'ESCALATED'
    }
  ]);

  const getRiskIcon = (level) => {
    switch (level) {
      case 'LOW': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'MEDIUM': return <AlertCircle className="w-4 h-4 text-warning" />;
      case 'HIGH': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'CRITICAL': return <XCircle className="w-4 h-4 text-red-800" />;
      default: return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <ArrowUp className="w-4 h-4 text-destructive" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-success" />;
      case 'stable': return <Minus className="w-4 h-4 text-muted-foreground" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      ACTIVE: 'destructive',
      MONITORING: 'secondary',
      ESCALATED: 'outline'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Risk Overview Header */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Risk Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold">{riskData.portfolioRisk.score}</span>
                  <div className="flex items-center">
                    {getTrendIcon(riskData.portfolioRisk.trend)}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {RISK_LEVELS[riskData.portfolioRisk.overall].label} Risk Level
                </p>
              </div>
              <Shield className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Value at Risk (95%)</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold">{riskData.portfolioRisk.var95}%</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  ${(riskData.keyMetrics.totalExposure * riskData.portfolioRisk.var95 / 100 / 1000000).toFixed(0)}M potential loss
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Risk Appetite Utilization</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold">{Math.round(riskData.riskAppetite.utilization * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${riskData.riskAppetite.utilization * 100}%` }}
                  ></div>
                </div>
              </div>
              <Target className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Risk Alerts</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold text-destructive">{activeRisks.length}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeRisks.filter(r => r.severity === 'HIGH').length} High Priority
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Taxonomy Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="w-5 h-5" />
            Risk Taxonomy Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {riskData.categoryRisks.map((risk, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${RISK_CATEGORIES[risk.category].bg}`}>
                    <Shield className={`w-4 h-4 ${RISK_CATEGORIES[risk.category].color}`} />
                  </div>
                  <div className="flex items-center gap-1">
                    {getRiskIcon(risk.level)}
                    {getTrendIcon(risk.trend)}
                  </div>
                </div>
                <h4 className="font-medium text-sm mb-1">{RISK_CATEGORIES[risk.category].label}</h4>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg font-bold">{risk.score}</span>
                  <Badge size="sm" variant={risk.level === 'HIGH' ? 'destructive' : risk.level === 'MEDIUM' ? 'secondary' : 'default'}>
                    {risk.level}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">Impact: {risk.impact}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Risk Events */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Active Risk Events
            </CardTitle>
            <div className="flex items-center gap-2">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedRiskType}
                onChange={(e) => setSelectedRiskType(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {Object.keys(RISK_CATEGORIES).map(cat => (
                  <option key={cat} value={cat}>{RISK_CATEGORIES[cat].label}</option>
                ))}
              </select>
              <Button size="sm" variant="outline">
                View All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeRisks.map(risk => (
              <div key={risk.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`p-1 rounded ${RISK_CATEGORIES[risk.category].bg}`}>
                        <Shield className={`w-3 h-3 ${RISK_CATEGORIES[risk.category].color}`} />
                      </div>
                      <h4 className="font-medium">{risk.title}</h4>
                      <Badge variant={risk.severity === 'HIGH' ? 'destructive' : 'secondary'} size="sm">
                        {risk.severity}
                      </Badge>
                      {getStatusBadge(risk.status)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{risk.description}</p>
                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">Impact:</span>
                        <p className="font-medium">{risk.impact}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Probability:</span>
                        <p className="font-medium">{Math.round(risk.probability * 100)}%</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Time to Mitigate:</span>
                        <p className="font-medium">{risk.timeToMitigate}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button size="sm" variant="outline">
                      <FileText className="w-4 h-4 mr-1" />
                      Details
                    </Button>
                    <Button size="sm">
                      Mitigate
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risk Appetite Framework */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Risk Appetite Framework
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Current Risk Level</span>
                  <span className="font-medium">{riskData.riskAppetite.current}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full relative" 
                    style={{ width: `${riskData.riskAppetite.current}%` }}
                  >
                    <div className="absolute right-0 top-0 h-3 w-1 bg-blue-800 rounded-r-full"></div>
                  </div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Target Risk Level</span>
                  <span className="font-medium">{riskData.riskAppetite.target}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-green-600 h-3 rounded-full" 
                    style={{ width: `${riskData.riskAppetite.target}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Risk Tolerance Limit</span>
                  <span className="font-medium">{riskData.riskAppetite.tolerance}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-red-600 h-3 rounded-full" 
                    style={{ width: `${riskData.riskAppetite.tolerance}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Key Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Exposure</span>
                <span className="font-medium">${(riskData.keyMetrics.totalExposure / 1000000000).toFixed(1)}B</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Diversification Ratio</span>
                <span className="font-medium">{riskData.keyMetrics.diversificationRatio}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Avg Correlation</span>
                <span className="font-medium">{riskData.keyMetrics.correlationAvg}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Stress Test Pass Rate</span>
                <span className="font-medium">{Math.round(riskData.keyMetrics.stressTestPass * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Portfolio Volatility</span>
                <span className="font-medium">{riskData.portfolioRisk.volatility}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Sharpe Ratio</span>
                <span className="font-medium">{riskData.portfolioRisk.sharpeRatio}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}