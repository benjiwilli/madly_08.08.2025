import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Scale, 
  FileText, 
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Globe,
  Building2,
  Users,
  Calendar,
  Download,
  Upload,
  Settings,
  Eye,
  Filter,
  Search,
  Bell,
  Shield,
  BookOpen,
  Gavel,
  Database,
  RefreshCw
} from 'lucide-react';

const JURISDICTIONS = {
  US: { label: 'United States', flag: '🇺🇸', regulations: ['SEC', 'CFTC', 'FINRA'] },
  EU: { label: 'European Union', flag: '🇪🇺', regulations: ['AIFMD', 'MiFID II', 'GDPR'] },
  UK: { label: 'United Kingdom', flag: '🇬🇧', regulations: ['FCA', 'PRA', 'UKSLA'] },
  APAC: { label: 'Asia Pacific', flag: '🌏', regulations: ['SFC', 'ASIC', 'JFSA'] }
};

const COMPLIANCE_STATUS = {
  COMPLIANT: { color: 'text-success', bg: 'bg-success/5', label: 'Compliant' },
  WARNING: { color: 'text-warning', bg: 'bg-warning/5', label: 'Warning' },
  NON_COMPLIANT: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'Non-Compliant' },
  PENDING: { color: 'text-primary', bg: 'bg-primary/5', label: 'Pending Review' }
};

const REGULATION_TYPES = {
  REPORTING: { label: 'Reporting Requirements', icon: FileText },
  DISCLOSURE: { label: 'Disclosure Rules', icon: Eye },
  CAPITAL: { label: 'Capital Requirements', icon: Building2 },
  CONDUCT: { label: 'Conduct Rules', icon: Users },
  PRIVACY: { label: 'Privacy & Data', icon: Shield },
  OPERATIONAL: { label: 'Operational Risk', icon: Settings }
};

export default function RegulatoryComplianceCenter() {
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const [complianceData, setComplianceData] = useState({
    overallStatus: {
      compliantPercentage: 94,
      totalRequirements: 156,
      compliant: 147,
      warnings: 6,
      nonCompliant: 3,
      lastAudit: new Date('2024-10-15')
    },
    upcomingDeadlines: [
      {
        id: 1,
        requirement: 'SEC Form ADV Annual Update',
        jurisdiction: 'US',
        type: 'REPORTING',
        dueDate: new Date('2024-12-31'),
        status: 'PENDING',
        priority: 'HIGH',
        assignee: 'Legal Team',
        completionPercentage: 75
      },
      {
        id: 2,
        requirement: 'AIFMD Quarterly Report',
        jurisdiction: 'EU',
        type: 'REPORTING',
        dueDate: new Date('2024-11-15'),
        status: 'WARNING',
        priority: 'CRITICAL',
        assignee: 'Compliance Officer',
        completionPercentage: 45
      },
      {
        id: 3,
        requirement: 'FCA CASS Resolution Pack',
        jurisdiction: 'UK',
        type: 'OPERATIONAL',
        dueDate: new Date('2024-11-30'),
        status: 'COMPLIANT',
        priority: 'MEDIUM',
        assignee: 'Operations Team',
        completionPercentage: 100
      },
      {
        id: 4,
        requirement: 'GDPR Data Impact Assessment',
        jurisdiction: 'EU',
        type: 'PRIVACY',
        dueDate: new Date('2024-12-15'),
        status: 'PENDING',
        priority: 'HIGH',
        assignee: 'Data Protection Officer',
        completionPercentage: 30
      }
    ],
    jurisdictionCompliance: [
      { jurisdiction: 'US', compliant: 48, total: 52, percentage: 92 },
      { jurisdiction: 'EU', compliant: 41, total: 45, percentage: 91 },
      { jurisdiction: 'UK', compliant: 35, total: 37, percentage: 95 },
      { jurisdiction: 'APAC', compliant: 23, total: 22, percentage: 100 }
    ],
    recentAlerts: [
      {
        id: 1,
        type: 'REGULATORY_CHANGE',
        severity: 'HIGH',
        title: 'New SEC Climate Disclosure Rules',
        description: 'SEC adopted new climate-related disclosure requirements',
        effectiveDate: new Date('2025-01-01'),
        jurisdiction: 'US',
        impact: 'All registered investment advisers',
        actionRequired: 'Update disclosure procedures'
      },
      {
        id: 2,
        type: 'DEADLINE_APPROACHING',
        severity: 'CRITICAL',
        title: 'AIFMD Report Due Soon',
        description: 'Quarterly AIFMD report submission due in 5 days',
        effectiveDate: new Date('2024-11-15'),
        jurisdiction: 'EU',
        impact: 'European fund operations',
        actionRequired: 'Complete and submit report'
      },
      {
        id: 3,
        type: 'COMPLIANCE_BREACH',
        severity: 'MEDIUM',
        title: 'Position Limit Exceeded',
        description: 'Portfolio position exceeded regulatory limit by 2%',
        effectiveDate: new Date(),
        jurisdiction: 'UK',
        impact: 'UK investment activities',
        actionRequired: 'Reduce position or seek exemption'
      }
    ],
    auditTrail: [
      {
        id: 1,
        action: 'Form ADV Updated',
        user: 'Sarah Chen',
        timestamp: new Date(Date.now() - 86400000),
        details: 'Updated investment strategy disclosure'
      },
      {
        id: 2,
        action: 'GDPR Assessment Completed',
        user: 'Michael Rodriguez',
        timestamp: new Date(Date.now() - 172800000),
        details: 'Data protection impact assessment for new system'
      },
      {
        id: 3,
        action: 'Risk Limit Breach Reported',
        user: 'System Automated',
        timestamp: new Date(Date.now() - 259200000),
        details: 'Automatically reported VaR limit breach to regulator'
      }
    ]
  });

  const getDaysUntilDeadline = (dueDate) => {
    const days = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const getDeadlineColor = (days) => {
    if (days < 0) return 'text-red-800';
    if (days <= 5) return 'text-destructive';
    if (days <= 14) return 'text-warning';
    return 'text-success';
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      CRITICAL: 'destructive',
      HIGH: 'secondary',
      MEDIUM: 'outline',
      LOW: 'default'
    };
    return <Badge variant={variants[priority] || 'default'}>{priority}</Badge>;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLIANT': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'WARNING': return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'NON_COMPLIANT': return <XCircle className="w-4 h-4 text-destructive" />;
      case 'PENDING': return <Clock className="w-4 h-4 text-primary" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredDeadlines = complianceData.upcomingDeadlines.filter(deadline => {
    const jurisdictionMatch = selectedJurisdiction === 'ALL' || deadline.jurisdiction === selectedJurisdiction;
    const typeMatch = selectedType === 'ALL' || deadline.type === selectedType;
    const statusMatch = filterStatus === 'ALL' || deadline.status === filterStatus;
    const searchMatch = searchTerm === '' || 
      deadline.requirement.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deadline.assignee.toLowerCase().includes(searchTerm.toLowerCase());
    return jurisdictionMatch && typeMatch && statusMatch && searchMatch;
  });

  return (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5" />
              Multi-Jurisdiction Compliance Center
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="text-sm text-muted-foreground">
                Last Audit: {complianceData.overallStatus.lastAudit.toLocaleDateString()}
              </div>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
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
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Overall Compliance</p>
              <p className="text-2xl font-bold text-success">{complianceData.overallStatus.compliantPercentage}%</p>
              <p className="text-xs text-muted-foreground mt-1">
                {complianceData.overallStatus.compliant}/{complianceData.overallStatus.totalRequirements} requirements
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Compliant</p>
              <p className="text-2xl font-bold text-success">{complianceData.overallStatus.compliant}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Warnings</p>
              <p className="text-2xl font-bold text-warning">{complianceData.overallStatus.warnings}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Non-Compliant</p>
              <p className="text-2xl font-bold text-destructive">{complianceData.overallStatus.nonCompliant}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Alerts</p>
              <p className="text-2xl font-bold text-destructive">{complianceData.recentAlerts.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jurisdiction Compliance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Jurisdiction Compliance Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {complianceData.jurisdictionCompliance.map((jurisdiction, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{JURISDICTIONS[jurisdiction.jurisdiction].flag}</span>
                    <h4 className="font-medium">{JURISDICTIONS[jurisdiction.jurisdiction].label}</h4>
                  </div>
                  <span className={`text-lg font-bold ${
                    jurisdiction.percentage >= 95 ? 'text-success' :
                    jurisdiction.percentage >= 90 ? 'text-warning' : 'text-destructive'
                  }`}>
                    {jurisdiction.percentage}%
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Compliant:</span>
                    <span className="font-medium">{jurisdiction.compliant}/{jurisdiction.total}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        jurisdiction.percentage >= 95 ? 'bg-green-600' :
                        jurisdiction.percentage >= 90 ? 'bg-yellow-600' : 'bg-red-600'
                      }`}
                      style={{ width: `${jurisdiction.percentage}%` }}
                    ></div>
                  </div>
                  <div className="space-y-1">
                    {JURISDICTIONS[jurisdiction.jurisdiction].regulations.map((reg, regIndex) => (
                      <Badge key={regIndex} variant="outline" size="sm">{reg}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Deadlines */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Upcoming Compliance Deadlines
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-2 top-2.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search deadlines..."
                  className="pl-8 pr-3 py-2 text-sm border border-border rounded"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedJurisdiction}
                onChange={(e) => setSelectedJurisdiction(e.target.value)}
              >
                <option value="ALL">All Jurisdictions</option>
                {Object.entries(JURISDICTIONS).map(([key, jurisdiction]) => (
                  <option key={key} value={key}>{jurisdiction.label}</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="ALL">All Types</option>
                {Object.entries(REGULATION_TYPES).map(([key, type]) => (
                  <option key={key} value={key}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredDeadlines.map(deadline => {
              const daysUntil = getDaysUntilDeadline(deadline.dueDate);
              const TypeIcon = REGULATION_TYPES[deadline.type].icon;
              
              return (
                <div key={deadline.id} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-muted/50">
                        <TypeIcon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{deadline.requirement}</h4>
                          {getStatusIcon(deadline.status)}
                          {getPriorityBadge(deadline.priority)}
                          <Badge variant="outline" size="sm">
                            {JURISDICTIONS[deadline.jurisdiction].flag} {JURISDICTIONS[deadline.jurisdiction].label}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                          <div>
                            <span className="text-muted-foreground">Due Date:</span>
                            <p className="font-medium">{deadline.dueDate.toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Days Remaining:</span>
                            <p className={`font-medium ${getDeadlineColor(daysUntil)}`}>
                              {daysUntil < 0 ? 'Overdue' : `${daysUntil} days`}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Assignee:</span>
                            <p className="font-medium">{deadline.assignee}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Type:</span>
                            <p className="font-medium">{REGULATION_TYPES[deadline.type].label}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Completion Progress:</span>
                            <span className="font-medium">{deadline.completionPercentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                deadline.completionPercentage >= 75 ? 'bg-green-600' :
                                deadline.completionPercentage >= 50 ? 'bg-yellow-600' : 'bg-red-600'
                              }`}
                              style={{ width: `${deadline.completionPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm">
                        Update
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Recent Compliance Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceData.recentAlerts.map(alert => (
              <div key={alert.id} className={`p-4 border-l-4 rounded-lg ${
                alert.severity === 'CRITICAL' ? 'border-l-red-800 bg-destructive/5' :
                alert.severity === 'HIGH' ? 'border-l-red-600 bg-destructive/5' :
                'border-l-yellow-600 bg-warning/5'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{alert.title}</h4>
                      <Badge variant={alert.severity === 'CRITICAL' || alert.severity === 'HIGH' ? 'destructive' : 'secondary'} size="sm">
                        {alert.severity}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        {JURISDICTIONS[alert.jurisdiction].flag} {alert.jurisdiction}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{alert.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Effective Date:</span>
                        <p className="font-medium">{alert.effectiveDate.toLocaleDateString()}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Impact:</span>
                        <p className="font-medium">{alert.impact}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Action Required:</span>
                        <p className="font-medium">{alert.actionRequired}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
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
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Audit Trail */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Compliance Audit Trail
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {complianceData.auditTrail.map(entry => (
              <div key={entry.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/5">
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">{entry.action}</h4>
                    <p className="text-sm text-muted-foreground">{entry.details}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{entry.user}</p>
                  <p className="text-sm text-muted-foreground">{entry.timestamp.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}