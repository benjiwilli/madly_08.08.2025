import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Lock, 
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  Eye,
  Database,
  Wifi,
  Smartphone,
  Monitor,
  Server,
  Cloud,
  Bug,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Clock,
  Users,
  Building,
  Globe,
  TrendingUp,
  TrendingDown,
  BarChart3,
  FileText,
  Settings,
  Download,
  Bell,
  Search,
  Filter,
  Calendar,
  Target,
  AlertCircle
} from 'lucide-react';

const THREAT_LEVELS = {
  CRITICAL: { color: 'text-red-800', bg: 'bg-destructive/10', icon: AlertTriangle },
  HIGH: { color: 'text-destructive', bg: 'bg-destructive/5', icon: ShieldAlert },
  MEDIUM: { color: 'text-warning', bg: 'bg-warning/5', icon: AlertCircle },
  LOW: { color: 'text-success', bg: 'bg-success/5', icon: ShieldCheck },
  MINIMAL: { color: 'text-primary', bg: 'bg-primary/5', icon: Shield }
};

const INCIDENT_STATUS = {
  ACTIVE: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'Active' },
  INVESTIGATING: { color: 'text-warning', bg: 'bg-warning/5', label: 'Investigating' },
  CONTAINED: { color: 'text-primary', bg: 'bg-primary/5', label: 'Contained' },
  RESOLVED: { color: 'text-success', bg: 'bg-success/5', label: 'Resolved' },
  CLOSED: { color: 'text-muted-foreground', bg: 'bg-muted/50', label: 'Closed' }
};

export default function CyberRiskManagement() {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');

  // Sample cyber risk data
  const cyberRiskData = useMemo(() => ({
    overallScore: {
      score: 82,
      level: 'MEDIUM',
      change: +2.1,
      trend: 'improving',
      lastAssessment: '2024-01-15'
    },
    threatIntelligence: {
      activeThreats: 15,
      newThreats: 3,
      mitigatedThreats: 8,
      threatLevel: 'MEDIUM',
      lastUpdate: '2024-01-16 09:30'
    },
    securityIncidents: [
      {
        id: 'INC-2024-001',
        title: 'Phishing Attack Detected',
        severity: 'MEDIUM',
        status: 'INVESTIGATING',
        company: 'TechCorp Inc.',
        description: 'Suspicious email campaign targeting employee credentials',
        detected: '2024-01-16 08:45',
        affectedSystems: 3,
        dataAtRisk: 'Email credentials',
        investigator: 'SOC Team'
      },
      {
        id: 'INC-2024-002',
        title: 'Vulnerability Scan Alert',
        severity: 'HIGH',
        status: 'CONTAINED',
        company: 'FinanceGroup',
        description: 'Critical vulnerability found in web application',
        detected: '2024-01-15 14:20',
        affectedSystems: 1,
        dataAtRisk: 'Customer data',
        investigator: 'Security Team'
      },
      {
        id: 'INC-2024-003',
        title: 'Anomalous Network Traffic',
        severity: 'LOW',
        status: 'RESOLVED',
        company: 'ManufacturingCo',
        description: 'Unusual data transfer patterns detected',
        detected: '2024-01-14 22:15',
        affectedSystems: 2,
        dataAtRisk: 'None identified',
        investigator: 'Network Team'
      }
    ],
    vulnerabilities: [
      {
        id: 'CVE-2024-0001',
        title: 'SQL Injection in Customer Portal',
        severity: 'HIGH',
        cvssScore: 8.2,
        company: 'RetailChain',
        system: 'Customer Portal',
        status: 'OPEN',
        discovered: '2024-01-12',
        dueDate: '2024-01-26',
        description: 'SQL injection vulnerability allows unauthorized data access'
      },
      {
        id: 'CVE-2024-0002',
        title: 'Outdated SSL Certificate',
        severity: 'MEDIUM',
        cvssScore: 5.4,
        company: 'GreenEnergy Ltd.',
        system: 'Internal Portal',
        status: 'IN_PROGRESS',
        discovered: '2024-01-10',
        dueDate: '2024-01-24',
        description: 'SSL certificate expired, may impact secure communications'
      },
      {
        id: 'CVE-2024-0003',
        title: 'Unpatched Operating System',
        severity: 'CRITICAL',
        cvssScore: 9.1,
        company: 'TechCorp Inc.',
        system: 'Production Server',
        status: 'OPEN',
        discovered: '2024-01-08',
        dueDate: '2024-01-22',
        description: 'Critical security patches missing on production systems'
      }
    ],
    companyScores: [
      {
        name: 'TechCorp Inc.',
        score: 78,
        level: 'MEDIUM',
        incidents: 2,
        vulnerabilities: 4,
        lastAssessment: '2024-01-14',
        trend: 'stable'
      },
      {
        name: 'GreenEnergy Ltd.',
        score: 85,
        level: 'LOW',
        incidents: 0,
        vulnerabilities: 2,
        lastAssessment: '2024-01-12',
        trend: 'improving'
      },
      {
        name: 'FinanceGroup',
        score: 81,
        level: 'MEDIUM',
        incidents: 1,
        vulnerabilities: 3,
        lastAssessment: '2024-01-15',
        trend: 'improving'
      },
      {
        name: 'ManufacturingCo',
        score: 73,
        level: 'MEDIUM',
        incidents: 1,
        vulnerabilities: 5,
        lastAssessment: '2024-01-13',
        trend: 'declining'
      },
      {
        name: 'RetailChain',
        score: 79,
        level: 'MEDIUM',
        incidents: 0,
        vulnerabilities: 3,
        lastAssessment: '2024-01-11',
        trend: 'stable'
      }
    ],
    metrics: {
      meanTimeToDetection: 4.2, // hours
      meanTimeToResponse: 0.8, // hours
      meanTimeToResolve: 18.5, // hours
      falsePositiveRate: 12, // percentage
      patchingCompliance: 89, // percentage
      securityTrainingCompletion: 94, // percentage
      backupSuccess: 98, // percentage
      encryptionCoverage: 92 // percentage
    },
    controls: [
      {
        category: 'Identity & Access',
        score: 85,
        controls: [
          { name: 'Multi-Factor Authentication', status: 'IMPLEMENTED', coverage: 98 },
          { name: 'Privileged Access Management', status: 'IMPLEMENTED', coverage: 95 },
          { name: 'Regular Access Reviews', status: 'IMPLEMENTED', coverage: 90 }
        ]
      },
      {
        category: 'Network Security',
        score: 82,
        controls: [
          { name: 'Firewalls', status: 'IMPLEMENTED', coverage: 100 },
          { name: 'Intrusion Detection', status: 'IMPLEMENTED', coverage: 88 },
          { name: 'Network Segmentation', status: 'PARTIAL', coverage: 75 }
        ]
      },
      {
        category: 'Data Protection',
        score: 88,
        controls: [
          { name: 'Encryption at Rest', status: 'IMPLEMENTED', coverage: 95 },
          { name: 'Encryption in Transit', status: 'IMPLEMENTED', coverage: 92 },
          { name: 'Data Loss Prevention', status: 'IMPLEMENTED', coverage: 85 }
        ]
      },
      {
        category: 'Incident Response',
        score: 79,
        controls: [
          { name: 'Response Plan', status: 'IMPLEMENTED', coverage: 100 },
          { name: 'Security Monitoring', status: 'IMPLEMENTED', coverage: 90 },
          { name: 'Forensic Capabilities', status: 'PARTIAL', coverage: 65 }
        ]
      }
    ]
  }), []);

  const getThreatLevelInfo = (level) => {
    return THREAT_LEVELS[level] || THREAT_LEVELS.MEDIUM;
  };

  const getIncidentStatusInfo = (status) => {
    return INCIDENT_STATUS[status] || INCIDENT_STATUS.INVESTIGATING;
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Security Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Security Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-2xl font-bold">{cyberRiskData.overallScore.score}</span>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-success" />
                    <span className="text-xs text-success">+{cyberRiskData.overallScore.change}</span>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-full bg-primary/5">
                <Shield className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Incidents</p>
                <p className="text-2xl font-bold text-destructive">
                  {cyberRiskData.securityIncidents.filter(i => i.status === 'ACTIVE' || i.status === 'INVESTIGATING').length}
                </p>
              </div>
              <div className="p-3 rounded-full bg-destructive/5">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Vulnerabilities</p>
                <p className="text-2xl font-bold text-warning">
                  {cyberRiskData.vulnerabilities.filter(v => v.status === 'OPEN').length}
                </p>
              </div>
              <div className="p-3 rounded-full bg-warning/5">
                <Bug className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Threat Level</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-semibold">{cyberRiskData.threatIntelligence.threatLevel}</span>
                  <Badge className={getThreatLevelInfo(cyberRiskData.threatIntelligence.threatLevel).color}>
                    {cyberRiskData.threatIntelligence.threatLevel}
                  </Badge>
                </div>
              </div>
              <div className="p-3 rounded-full bg-orange-50">
                <ShieldAlert className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Security Incidents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-destructive" />
            Active Security Incidents
            <Badge variant="destructive">
              {cyberRiskData.securityIncidents.filter(i => i.status !== 'RESOLVED' && i.status !== 'CLOSED').length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {cyberRiskData.securityIncidents.map(incident => {
              const statusInfo = getIncidentStatusInfo(incident.status);
              const severityInfo = getThreatLevelInfo(incident.severity);
              
              return (
                <div key={incident.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                  <div className="mt-1">
                    <div className={`p-2 rounded-full ${severityInfo.bg}`}>
                      <AlertTriangle className={`w-4 h-4 ${severityInfo.color}`} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{incident.title}</h4>
                      <Badge size="sm" className={`${severityInfo.color} ${severityInfo.bg}`}>
                        {incident.severity}
                      </Badge>
                      <Badge size="sm" className={`${statusInfo.color} ${statusInfo.bg}`}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{incident.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-muted-foreground">
                      <span>ID: {incident.id}</span>
                      <span>Company: {incident.company}</span>
                      <span>Detected: {formatDateTime(incident.detected)}</span>
                      <span>Investigator: {incident.investigator}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Company Security Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            Portfolio Company Security Scores
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {cyberRiskData.companyScores.map((company, index) => {
              const levelInfo = getThreatLevelInfo(company.level);
              
              return (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">{company.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Last assessed: {company.lastAssessment}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Score</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold">{company.score}</span>
                        <Badge size="sm" className={`${levelInfo.color} ${levelInfo.bg}`}>
                          {company.level}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Incidents</p>
                      <p className="text-xl font-bold text-destructive">{company.incidents}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Vulnerabilities</p>
                      <p className="text-xl font-bold text-warning">{company.vulnerabilities}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Trend</p>
                      <div className="flex items-center justify-center">
                        {company.trend === 'improving' && <TrendingUp className="w-4 h-4 text-success" />}
                        {company.trend === 'declining' && <TrendingDown className="w-4 h-4 text-destructive" />}
                        {company.trend === 'stable' && <span className="w-4 h-4 text-muted-foreground">—</span>}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Security Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Key Security Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <Clock className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Mean Time to Detection</p>
              <p className="text-xl font-bold">{cyberRiskData.metrics.meanTimeToDetection}h</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <Zap className="w-6 h-6 text-success mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Mean Time to Response</p>
              <p className="text-xl font-bold">{cyberRiskData.metrics.meanTimeToResponse}h</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <Target className="w-6 h-6 text-warning mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Mean Time to Resolve</p>
              <p className="text-xl font-bold">{cyberRiskData.metrics.meanTimeToResolve}h</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <CheckCircle className="w-6 h-6 text-success mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Patching Compliance</p>
              <p className="text-xl font-bold">{cyberRiskData.metrics.patchingCompliance}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderVulnerabilities = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Vulnerability Management</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Run Scan
          </Button>
        </div>
      </div>

      {cyberRiskData.vulnerabilities.map(vulnerability => {
        const severityInfo = getThreatLevelInfo(vulnerability.severity);
        const isOverdue = new Date(vulnerability.dueDate) < new Date();
        
        return (
          <Card key={vulnerability.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-full ${severityInfo.bg}`}>
                    <Bug className={`w-5 h-5 ${severityInfo.color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{vulnerability.title}</h4>
                      <Badge size="sm" className={`${severityInfo.color} ${severityInfo.bg}`}>
                        {vulnerability.severity}
                      </Badge>
                      <Badge size="sm" variant="outline">
                        CVSS: {vulnerability.cvssScore}
                      </Badge>
                      {isOverdue && (
                        <Badge size="sm" variant="destructive">
                          Overdue
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{vulnerability.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">ID:</span>
                        <span className="ml-1 font-mono">{vulnerability.id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Company:</span>
                        <span className="ml-1">{vulnerability.company}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">System:</span>
                        <span className="ml-1">{vulnerability.system}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Due:</span>
                        <span className={`ml-1 ${isOverdue ? 'text-destructive font-semibold' : ''}`}>
                          {vulnerability.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Assign
                  </Button>
                  <Button size="sm" variant="default">
                    Remediate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderControls = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cyberRiskData.controls.map((category, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{category.category}</span>
                <Badge variant={category.score >= 85 ? 'default' : category.score >= 70 ? 'secondary' : 'destructive'}>
                  {category.score}%
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {category.controls.map((control, controlIndex) => (
                  <div key={controlIndex} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{control.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className={`w-2 h-2 rounded-full ${
                          control.status === 'IMPLEMENTED' ? 'bg-green-600' : 
                          control.status === 'PARTIAL' ? 'bg-yellow-600' : 'bg-red-600'
                        }`} />
                        <span className="text-xs text-muted-foreground">{control.status}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{control.coverage}%</p>
                      <div className="w-16 bg-gray-200 rounded-full h-1.5 mt-1">
                        <div 
                          className={`h-1.5 rounded-full ${
                            control.coverage >= 90 ? 'bg-green-600' : 
                            control.coverage >= 70 ? 'bg-yellow-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${control.coverage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', component: renderOverview },
    { id: 'vulnerabilities', label: 'Vulnerabilities', component: renderVulnerabilities },
    { id: 'controls', label: 'Security Controls', component: renderControls }
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-2 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <select 
          value={selectedCompany} 
          onChange={(e) => setSelectedCompany(e.target.value)}
          className="border border-border rounded px-3 py-2 text-sm"
        >
          <option value="all">All Companies</option>
          {cyberRiskData.companyScores.map(company => (
            <option key={company.name} value={company.name}>{company.name}</option>
          ))}
        </select>
        
        <select 
          value={selectedTimeframe} 
          onChange={(e) => setSelectedTimeframe(e.target.value)}
          className="border border-border rounded px-3 py-2 text-sm"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </select>

        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Configure
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Tab Content */}
      {tabs.find(tab => tab.id === activeTab)?.component()}
    </div>
  );
}