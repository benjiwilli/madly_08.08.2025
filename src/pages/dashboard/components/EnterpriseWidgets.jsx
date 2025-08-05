import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  AlertTriangle, 
  Shield, 
  Globe, 
  BarChart3, 
  Activity, 
  TrendingUp,
  Users,
  Server,
  Zap,
  CheckCircle2,
  Clock,
  Target,
  DollarSign,
  Brain,
  Database,
  Gauge,
  Monitor,
  Network,
  Lock
} from 'lucide-react';

// Risk Management Dashboard Widget
export function RiskManagementWidget({ onInteract }) {
  const riskData = {
    overallScore: 2.3, // out of 10
    esgScore: 87.2,
    complianceScore: 98.5,
    portfolioRisk: 'Low',
    riskFactors: [
      { category: 'Market Risk', level: 'Medium', score: 3.2 },
      { category: 'Credit Risk', level: 'Low', score: 1.8 },
      { category: 'Operational Risk', level: 'Low', score: 2.1 },
      { category: 'Regulatory Risk', level: 'Very Low', score: 1.2 }
    ]
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Very Low': return 'text-green-600 bg-green-50';
      case 'Low': return 'text-green-700 bg-green-100';
      case 'Medium': return 'text-yellow-700 bg-yellow-100';
      case 'High': return 'text-red-700 bg-red-100';
      case 'Very High': return 'text-red-800 bg-red-200';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Card className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 border-red-200 dark:border-red-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-600" />
            Risk Management
          </span>
          <Badge className="bg-green-100 text-green-700 border-green-200">Monitored</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Overall Risk Score */}
          <div className="text-center p-4 bg-white/50 dark:bg-gray-900/50 rounded-lg border">
            <div className="text-3xl font-bold text-red-900 dark:text-red-100">
              {riskData.overallScore}/10
            </div>
            <div className="text-sm text-red-600">Overall Risk Score</div>
            <Badge className="mt-1 bg-green-100 text-green-700">{riskData.portfolioRisk} Risk</Badge>
          </div>

          {/* Risk Categories */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Risk Breakdown</h4>
            {riskData.riskFactors.map((risk, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
                <span className="text-sm">{risk.category}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">{risk.score}</span>
                  <Badge className={`text-xs ${getRiskColor(risk.level)}`}>
                    {risk.level}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* ESG & Compliance */}
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-green-600">{riskData.esgScore}</div>
              <div className="text-xs text-gray-600">ESG Score</div>
            </div>
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-green-600">{riskData.complianceScore}%</div>
              <div className="text-xs text-gray-600">Compliance</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Market Intelligence Widget
export function MarketIntelligenceWidget({ onInteract }) {
  const marketData = {
    trend: 'Bullish',
    confidence: 89,
    hotSectors: ['Technology', 'Healthcare', 'Clean Energy'],
    dealFlowHealth: 'Excellent',
    competitivePosition: 'Strong',
    marketInsights: [
      { metric: 'Deal Volume', value: '+24%', trend: 'up' },
      { metric: 'Valuations', value: 'Stable', trend: 'neutral' },
      { metric: 'Exit Activity', value: '+18%', trend: 'up' }
    ]
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 border-purple-200 dark:border-purple-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Market Intelligence
          </span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-600">AI-Powered</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Market Trend */}
          <div className="text-center p-4 bg-white/50 dark:bg-gray-900/50 rounded-lg border">
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              {marketData.trend}
            </div>
            <div className="text-sm text-purple-600">Market Sentiment</div>
            <div className="text-xs text-gray-600 mt-1">{marketData.confidence}% confidence</div>
          </div>

          {/* Hot Sectors */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Hot Sectors</h4>
            <div className="flex flex-wrap gap-2">
              {marketData.hotSectors.map((sector, index) => (
                <Badge key={index} variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                  {sector}
                </Badge>
              ))}
            </div>
          </div>

          {/* Market Insights */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Market Insights</h4>
            {marketData.marketInsights.map((insight, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
                <span className="text-sm">{insight.metric}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${
                    insight.trend === 'up' ? 'text-green-600' : 
                    insight.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {insight.value}
                  </span>
                  {insight.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-600" />}
                </div>
              </div>
            ))}
          </div>

          {/* Competitive Position */}
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-sm font-bold text-purple-600">{marketData.competitivePosition}</div>
              <div className="text-xs text-gray-600">Position</div>
            </div>
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-sm font-bold text-green-600">{marketData.dealFlowHealth}</div>
              <div className="text-xs text-gray-600">Deal Flow</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Compliance Center Widget
export function ComplianceCenterWidget({ onInteract }) {
  const complianceData = {
    overallScore: 98.5,
    certifications: [
      { name: 'SOC 2 Type II', status: 'Certified', expiry: '2024-12-31' },
      { name: 'ISO 27001', status: 'Compliant', expiry: '2024-11-15' },
      { name: 'GDPR', status: 'Ready', expiry: null }
    ],
    audits: {
      lastAudit: '2024-01-15',
      nextAudit: '2024-07-15',
      findings: 0
    },
    policies: {
      total: 24,
      updated: 23,
      pending: 1
    }
  };

  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-green-200 dark:border-green-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-green-600" />
            Compliance Center
          </span>
          <Badge className="bg-green-100 text-green-700 border-green-200">
            {complianceData.overallScore}% Compliant
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Compliance Score */}
          <div className="text-center p-4 bg-white/50 dark:bg-gray-900/50 rounded-lg border">
            <div className="text-3xl font-bold text-green-900 dark:text-green-100">
              {complianceData.overallScore}%
            </div>
            <div className="text-sm text-green-600">Compliance Score</div>
            <Badge className="mt-1 bg-green-100 text-green-700">Excellent</Badge>
          </div>

          {/* Certifications */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Certifications</h4>
            {complianceData.certifications.map((cert, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
                <span className="text-sm">{cert.name}</span>
                <Badge className="bg-green-100 text-green-700 text-xs">
                  {cert.status}
                </Badge>
              </div>
            ))}
          </div>

          {/* Audit Status */}
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-green-600">{complianceData.audits.findings}</div>
              <div className="text-xs text-gray-600">Open Findings</div>
            </div>
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-blue-600">{complianceData.policies.updated}/{complianceData.policies.total}</div>
              <div className="text-xs text-gray-600">Policies Updated</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Integration Status Widget
export function IntegrationStatusWidget({ onInteract }) {
  const integrationData = {
    active: 23,
    total: 25,
    healthScore: 96.2,
    criticalSystems: [
      { name: 'CRM Platform', status: 'healthy', latency: 120 },
      { name: 'Data Warehouse', status: 'healthy', latency: 89 },
      { name: 'Document Management', status: 'warning', latency: 340 },
      { name: 'Financial Systems', status: 'healthy', latency: 156 }
    ],
    dataFlow: {
      inbound: 2840,
      outbound: 1923,
      errors: 12
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border-blue-200 dark:border-blue-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Network className="w-5 h-5 text-blue-600" />
            Integration Hub
          </span>
          <Badge className="bg-blue-100 text-blue-700 border-blue-200">
            {integrationData.active}/{integrationData.total} Active
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Health Score */}
          <div className="text-center p-4 bg-white/50 dark:bg-gray-900/50 rounded-lg border">
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100">
              {integrationData.healthScore}%
            </div>
            <div className="text-sm text-blue-600">Health Score</div>
            <Badge className="mt-1 bg-green-100 text-green-700">Excellent</Badge>
          </div>

          {/* Critical Systems */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Critical Systems</h4>
            {integrationData.criticalSystems.map((system, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
                <span className="text-sm">{system.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">{system.latency}ms</span>
                  <Badge className={`text-xs ${getStatusColor(system.status)}`}>
                    {system.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Data Flow */}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-blue-600">{integrationData.dataFlow.inbound}</div>
              <div className="text-xs text-gray-600">Inbound</div>
            </div>
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-green-600">{integrationData.dataFlow.outbound}</div>
              <div className="text-xs text-gray-600">Outbound</div>
            </div>
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-orange-600">{integrationData.dataFlow.errors}</div>
              <div className="text-xs text-gray-600">Errors</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// System Performance Widget
export function SystemPerformanceWidget({ onInteract }) {
  const performanceData = {
    uptime: 99.97,
    apiLatency: 180,
    cacheHitRate: 94.3,
    throughput: 1847,
    errorRate: 0.03,
    memoryUsage: 67.2,
    cpuUsage: 23.8,
    diskUsage: 45.1
  };

  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950 border-indigo-200 dark:border-indigo-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-indigo-600" />
            System Performance
          </span>
          <Badge className="bg-green-100 text-green-700 border-green-200">Optimal</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-green-600">{performanceData.uptime}%</div>
              <div className="text-xs text-gray-600">Uptime</div>
            </div>
            <div className="text-center p-3 bg-white/50 dark:bg-gray-900/50 rounded border">
              <div className="text-lg font-bold text-blue-600">{performanceData.apiLatency}ms</div>
              <div className="text-xs text-gray-600">API Latency</div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
              <span className="text-sm">Cache Hit Rate</span>
              <span className="text-sm font-medium text-green-600">{performanceData.cacheHitRate}%</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
              <span className="text-sm">Throughput</span>
              <span className="text-sm font-medium text-blue-600">{performanceData.throughput}/hr</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded border bg-white/30 dark:bg-gray-900/30">
              <span className="text-sm">Error Rate</span>
              <span className="text-sm font-medium text-green-600">{performanceData.errorRate}%</span>
            </div>
          </div>

          {/* Resource Usage */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Resource Usage</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span>Memory</span>
                <span className="font-medium">{performanceData.memoryUsage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${performanceData.memoryUsage}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Export all widgets
export const enterpriseWidgets = {
  'risk-management': RiskManagementWidget,
  'market-intelligence': MarketIntelligenceWidget,
  'compliance-center': ComplianceCenterWidget,
  'integration-status': IntegrationStatusWidget,
  'system-performance': SystemPerformanceWidget
};