/**
 * Operational Risk Monitor
 * Institutional-grade risk monitoring and mitigation system
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Plus,
  Download,
  BarChart3,
  PieChart,
  Bell,
  Settings,
  Users,
  Database,
  Lock,
  FileText,
  Zap
} from 'lucide-react';

const OperationalRiskMonitor = () => {
  const [activeView, setActiveView] = useState('overview');
  const [filterCategory, setFilterCategory] = useState('all');
  const [riskThreshold, setRiskThreshold] = useState('medium');

  // Mock risk data
  const riskCategories = [
    {
      id: 'operational',
      name: 'Operational Risk',
      color: 'blue',
      count: 8,
      avgScore: 3.2,
      trend: 'stable'
    },
    {
      id: 'compliance',
      name: 'Compliance Risk',
      color: 'red',
      count: 5,
      avgScore: 2.8,
      trend: 'improving'
    },
    {
      id: 'technology',
      name: 'Technology Risk',
      color: 'purple',
      count: 12,
      avgScore: 3.5,
      trend: 'increasing'
    },
    {
      id: 'financial',
      name: 'Financial Risk',
      color: 'green',
      count: 6,
      avgScore: 2.9,
      trend: 'stable'
    },
    {
      id: 'vendor',
      name: 'Vendor Risk',
      color: 'orange',
      count: 4,
      avgScore: 3.1,
      trend: 'improving'
    }
  ];

  const riskEvents = [
    {
      id: 'risk_001',
      title: 'Key Personnel Departure Risk',
      category: 'operational',
      severity: 'High',
      probability: 'Medium',
      riskScore: 7.5,
      status: 'active',
      owner: 'HR Team',
      lastReview: '2024-12-28',
      mitigation: 'Succession planning and knowledge transfer protocols',
      impact: 'Portfolio management disruption',
      timeframe: '1-3 months',
      residualRisk: 'Medium'
    },
    {
      id: 'risk_002',
      title: 'Cybersecurity Breach',
      category: 'technology',
      severity: 'Critical',
      probability: 'Low',
      riskScore: 8.2,
      status: 'monitoring',
      owner: 'IT Security',
      lastReview: '2024-12-30',
      mitigation: 'Multi-factor authentication and security training',
      impact: 'Data loss and regulatory penalties',
      timeframe: 'Immediate',
      residualRisk: 'Low'
    },
    {
      id: 'risk_003',
      title: 'Regulatory Compliance Gap',
      category: 'compliance',
      severity: 'Medium',
      probability: 'Medium',
      riskScore: 6.0,
      status: 'mitigating',
      owner: 'Compliance',
      lastReview: '2024-12-29',
      mitigation: 'Enhanced monitoring and reporting procedures',
      impact: 'Regulatory sanctions and reputation damage',
      timeframe: '3-6 months',
      residualRisk: 'Low'
    },
    {
      id: 'risk_004',
      title: 'Third-Party Service Disruption',
      category: 'vendor',
      severity: 'Medium',
      probability: 'High',
      riskScore: 6.8,
      status: 'active',
      owner: 'Operations',
      lastReview: '2024-12-27',
      mitigation: 'Backup service providers and contingency plans',
      impact: 'Operational delays and increased costs',
      timeframe: '1-2 weeks',
      residualRisk: 'Medium'
    },
    {
      id: 'risk_005',
      title: 'Market Liquidity Constraint',
      category: 'financial',
      severity: 'High',
      probability: 'Medium',
      riskScore: 7.2,
      status: 'monitoring',
      owner: 'Investment Team',
      lastReview: '2024-12-31',
      mitigation: 'Diversified funding sources and liquidity buffers',
      impact: 'Capital deployment delays',
      timeframe: '6-12 months',
      residualRisk: 'Medium'
    }
  ];

  const kpiMetrics = [
    {
      id: 'total_risks',
      name: 'Total Active Risks',
      value: riskEvents.filter(r => r.status === 'active').length,
      change: -2,
      trend: 'improving',
      target: 30,
      format: 'number'
    },
    {
      id: 'avg_score',
      name: 'Average Risk Score',
      value: 6.9,
      change: -0.3,
      trend: 'improving',
      target: 6.0,
      format: 'decimal'
    },
    {
      id: 'critical_risks',
      name: 'Critical Risks',
      value: riskEvents.filter(r => r.severity === 'Critical').length,
      change: 0,
      trend: 'stable',
      target: 0,
      format: 'number'
    },
    {
      id: 'mitigation_rate',
      name: 'Mitigation Rate',
      value: 85,
      change: 5,
      trend: 'improving',
      target: 90,
      format: 'percent'
    }
  ];

  const controlsFramework = [
    {
      id: 'cf_001',
      domain: 'Access Management',
      description: 'User access controls and authentication',
      effectiveness: 92,
      lastTested: '2024-12-15',
      nextReview: '2025-03-15',
      status: 'effective',
      controlCount: 8,
      deficiencies: 1
    },
    {
      id: 'cf_002',
      domain: 'Data Protection',
      description: 'Data privacy and security controls',
      effectiveness: 88,
      lastTested: '2024-11-30',
      nextReview: '2025-02-28',
      status: 'effective',
      controlCount: 12,
      deficiencies: 2
    },
    {
      id: 'cf_003',
      domain: 'Financial Reporting',
      description: 'Financial accuracy and reporting controls',
      effectiveness: 95,
      lastTested: '2024-12-20',
      nextReview: '2025-03-20',
      status: 'effective',
      controlCount: 15,
      deficiencies: 0
    },
    {
      id: 'cf_004',
      domain: 'Vendor Management',
      description: 'Third-party risk and vendor controls',
      effectiveness: 78,
      lastTested: '2024-10-15',
      nextReview: '2025-01-15',
      status: 'needs_improvement',
      controlCount: 6,
      deficiencies: 3
    }
  ];

  const views = [
    { id: 'overview', label: 'Risk Overview', icon: Target },
    { id: 'register', label: 'Risk Register', icon: FileText },
    { id: 'controls', label: 'Internal Controls', icon: Shield },
    { id: 'incidents', label: 'Incidents & Issues', icon: AlertTriangle },
    { id: 'analytics', label: 'Risk Analytics', icon: BarChart3 }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical': return 'bg-destructive/10 text-red-800 border-destructive/20';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium': return 'bg-warning/10 text-yellow-800 border-warning/20';
      case 'Low': return 'bg-success/10 text-green-800 border-success/20';
      default: return 'bg-muted text-foreground border-border';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-destructive/10 text-red-800';
      case 'monitoring': return 'bg-primary/10 text-blue-800';
      case 'mitigating': return 'bg-warning/10 text-yellow-800';
      case 'resolved': return 'bg-success/10 text-green-800';
      case 'effective': return 'bg-success/10 text-green-800';
      case 'needs_improvement': return 'bg-warning/10 text-yellow-800';
      case 'ineffective': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return <TrendingDown className="w-4 h-4 text-success" />;
      case 'increasing': return <TrendingUp className="w-4 h-4 text-destructive" />;
      case 'stable': return <Activity className="w-4 h-4 text-muted-foreground" />;
      default: return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const formatValue = (value, format) => {
    switch (format) {
      case 'percent': return `${value}%`;
      case 'decimal': return value.toFixed(1);
      case 'number': return value.toString();
      default: return value.toString();
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiMetrics.map((metric, index) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{metric.name}</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {formatValue(metric.value, metric.format)}
                </p>
                <div className="flex items-center mt-2 text-sm">
                  {getTrendIcon(metric.trend)}
                  <span className={`ml-1 ${metric.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {metric.change >= 0 ? '+' : ''}{formatValue(Math.abs(metric.change), metric.format)}
                  </span>
                  <span className="ml-2 text-muted-foreground">vs last month</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-primary/10 text-primary">
                <Shield size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Risk Category Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-6">Risk Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {riskCategories.map((category) => (
            <div key={category.id} className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">{category.name}</h4>
                {getTrendIcon(category.trend)}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Active Risks:</span>
                  <span className="font-medium text-foreground">{category.count}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Score:</span>
                  <span className="font-medium text-foreground">{category.avgScore.toFixed(1)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                  <div
                    className={`h-2 rounded-full bg-${category.color}-600`}
                    style={{ width: `${(category.avgScore / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Risk Events */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Top Risk Events</h3>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            View All Risks
          </button>
        </div>
        <div className="space-y-4">
          {riskEvents.slice(0, 5).map((risk) => (
            <div key={risk.id} className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-semibold text-foreground">{risk.title}</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(risk.severity)}`}>
                      {risk.severity}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(risk.status)}`}>
                      {risk.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{risk.mitigation}</p>
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <span>Owner: {risk.owner}</span>
                    <span>Risk Score: {risk.riskScore}/10</span>
                    <span>Last Review: {risk.lastReview}</span>
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-lg font-bold text-foreground">{risk.riskScore}</div>
                  <div className="text-xs text-muted-foreground">Risk Score</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <AlertTriangle className="text-destructive mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Report Incident</h4>
          <p className="text-sm text-muted-foreground">Log new risk events and incidents</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <Shield className="text-primary mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Control Testing</h4>
          <p className="text-sm text-muted-foreground">Execute control effectiveness tests</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <BarChart3 className="text-success mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Risk Assessment</h4>
          <p className="text-sm text-muted-foreground">Conduct comprehensive risk evaluations</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <FileText className="text-primary mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Generate Report</h4>
          <p className="text-sm text-muted-foreground">Create risk management reports</p>
        </button>
      </div>
    </div>
  );

  const renderRegister = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Risk Register</h3>
            <div className="flex items-center space-x-3">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="operational">Operational</option>
                <option value="compliance">Compliance</option>
                <option value="technology">Technology</option>
                <option value="financial">Financial</option>
                <option value="vendor">Vendor</option>
              </select>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus size={16} className="mr-2" />
                Add Risk
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Risk Event</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Severity</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Probability</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Risk Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Owner</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {riskEvents
                .filter(risk => filterCategory === 'all' || risk.category === filterCategory)
                .map((risk) => (
                <tr key={risk.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-foreground">{risk.title}</div>
                      <div className="text-sm text-muted-foreground mt-1">{risk.impact}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground capitalize">{risk.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(risk.severity)}`}>
                      {risk.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-foreground">{risk.probability}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-lg font-bold text-foreground">{risk.riskScore}</div>
                    <div className="text-xs text-muted-foreground">/ 10</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{risk.owner}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(risk.status)}`}>
                      {risk.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button className="text-primary hover:text-blue-900">
                        <Eye size={16} />
                      </button>
                      <button className="text-muted-foreground hover:text-foreground">
                        <Edit size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderControls = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Internal Controls Framework</h3>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Plus size={16} className="mr-2" />
            Add Control
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {controlsFramework.map((control) => (
            <motion.div
              key={control.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 border border-border rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-foreground">{control.domain}</h4>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(control.status)}`}>
                  {control.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-muted-foreground mb-4">{control.description}</p>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Effectiveness</span>
                  <span className="text-sm font-medium text-foreground">{control.effectiveness}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      control.effectiveness >= 90 ? 'bg-green-600' :
                      control.effectiveness >= 75 ? 'bg-yellow-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${control.effectiveness}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Controls:</p>
                  <p className="font-medium text-foreground">{control.controlCount}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Deficiencies:</p>
                  <p className={`font-medium ${control.deficiencies === 0 ? 'text-success' : 'text-destructive'}`}>
                    {control.deficiencies}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Last Tested:</p>
                  <p className="font-medium text-foreground">{control.lastTested}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Next Review:</p>
                  <p className="font-medium text-foreground">{control.nextReview}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderIncidents = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Recent Incidents & Issues</h3>
          <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
            <AlertTriangle size={16} className="mr-2" />
            Report Incident
          </button>
        </div>
        <div className="space-y-4">
          {[
            {
              id: 'inc_001',
              title: 'System Outage - Portfolio Management Platform',
              severity: 'High',
              status: 'resolved',
              date: '2024-12-28',
              duration: '2 hours 15 minutes',
              impact: 'Limited access to portfolio data during peak hours',
              resolution: 'Server restart and configuration update'
            },
            {
              id: 'inc_002',
              title: 'Phishing Email Attack',
              severity: 'Medium',
              status: 'investigating',
              date: '2024-12-30',
              duration: 'Ongoing',
              impact: '3 users clicked suspicious links',
              resolution: 'Password resets and security training scheduled'
            },
            {
              id: 'inc_003',
              title: 'Vendor Service Degradation',
              severity: 'Low',
              status: 'monitoring',
              date: '2024-12-29',
              duration: '6 hours',
              impact: 'Slower response times for data feeds',
              resolution: 'Vendor acknowledged issue and implementing fix'
            }
          ].map((incident) => (
            <div key={incident.id} className="p-6 border border-border rounded-lg hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h4 className="font-semibold text-foreground">{incident.title}</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(incident.severity)}`}>
                      {incident.severity}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(incident.status)}`}>
                      {incident.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Date:</p>
                      <p className="font-medium text-foreground">{incident.date}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration:</p>
                      <p className="font-medium text-foreground">{incident.duration}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Impact:</p>
                      <p className="font-medium text-foreground">{incident.impact}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Resolution:</p>
                      <p className="font-medium text-foreground">{incident.resolution}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-muted-foreground rounded-lg hover:bg-muted">
                    <Eye size={16} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-muted-foreground rounded-lg hover:bg-muted">
                    <Edit size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Risk Trend Analysis</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Risk Velocity</span>
              <span className="text-sm font-medium text-destructive">+15% MoM</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Mitigation Rate</span>
              <span className="text-sm font-medium text-success">85%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Response Time</span>
              <span className="text-sm font-medium text-foreground">2.3 days</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">False Positives</span>
              <span className="text-sm font-medium text-warning">12%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Control Effectiveness</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Overall Score</span>
              <span className="text-sm font-medium text-success">88.3%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Testing Coverage</span>
              <span className="text-sm font-medium text-primary">94%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Automation Rate</span>
              <span className="text-sm font-medium text-primary">67%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Control Gaps</span>
              <span className="text-sm font-medium text-destructive">6</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Risk Appetite & Tolerance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Risk Appetite</span>
              <span className="text-sm font-medium text-foreground">Moderate</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current Exposure</span>
              <span className="text-sm font-medium text-warning">78% of limit</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Breach Incidents</span>
              <span className="text-sm font-medium text-success">0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Early Warnings</span>
              <span className="text-sm font-medium text-warning">3</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'overview': return renderOverview();
      case 'register': return renderRegister();
      case 'controls': return renderControls();
      case 'incidents': return renderIncidents();
      case 'analytics': return renderAnalytics();
      default: return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive">
              <Shield size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Operational Risk Monitor</h2>
              <p className="text-muted-foreground">Comprehensive risk monitoring and mitigation system</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center">
              <Download size={16} className="mr-2" />
              Export Report
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <Settings size={16} className="mr-2" />
              Configure
            </button>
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
                  ? 'bg-destructive/10 text-destructive'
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

export default OperationalRiskMonitor;