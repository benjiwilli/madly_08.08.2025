import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Scale, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Building,
  Globe,
  Users,
  Gavel,
  Shield,
  Search,
  Filter,
  Download,
  Calendar,
  Bell,
  Eye,
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  Settings,
  AlertCircle,
  BookOpen,
  CreditCard,
  Database,
  Lock
} from 'lucide-react';

const COMPLIANCE_STATUS = {
  COMPLIANT: { color: 'text-success', bg: 'bg-success/5', icon: CheckCircle },
  NON_COMPLIANT: { color: 'text-destructive', bg: 'bg-destructive/5', icon: XCircle },
  PENDING: { color: 'text-warning', bg: 'bg-warning/5', icon: Clock },
  UNDER_REVIEW: { color: 'text-primary', bg: 'bg-primary/5', icon: Eye }
};

export default function RegulatoryCompliance() {
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('all');
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [timeframe, setTimeframe] = useState('12m');

  // Sample compliance data
  const complianceData = useMemo(() => ({
    overallStatus: {
      score: 94,
      status: 'COMPLIANT',
      violations: 0,
      checksCompleted: 247,
      totalChecks: 260,
      coverage: 95,
      lastAssessment: '2024-01-15'
    },
    frameworks: [
      {
        id: 'gdpr',
        name: 'GDPR',
        description: 'General Data Protection Regulation',
        jurisdiction: 'EU',
        status: 'COMPLIANT',
        score: 96,
        lastReview: '2024-01-10',
        nextReview: '2024-04-10',
        requirements: 23,
        compliant: 23,
        violations: 0,
        priority: 'HIGH'
      },
      {
        id: 'sox',
        name: 'SOX',
        description: 'Sarbanes-Oxley Act',
        jurisdiction: 'US',
        status: 'COMPLIANT',
        score: 98,
        lastReview: '2024-01-08',
        nextReview: '2024-04-08',
        requirements: 45,
        compliant: 45,
        violations: 0,
        priority: 'HIGH'
      },
      {
        id: 'mifid',
        name: 'MiFID II',
        description: 'Markets in Financial Instruments Directive',
        jurisdiction: 'EU',
        status: 'UNDER_REVIEW',
        score: 88,
        lastReview: '2024-01-05',
        nextReview: '2024-02-05',
        requirements: 67,
        compliant: 59,
        violations: 0,
        priority: 'MEDIUM'
      },
      {
        id: 'basel',
        name: 'Basel III',
        description: 'Banking Supervision Framework',
        jurisdiction: 'Global',
        status: 'COMPLIANT',
        score: 92,
        lastReview: '2024-01-12',
        nextReview: '2024-07-12',
        requirements: 34,
        compliant: 31,
        violations: 0,
        priority: 'HIGH'
      },
      {
        id: 'aml',
        name: 'AML/KYC',
        description: 'Anti-Money Laundering / Know Your Customer',
        jurisdiction: 'Multi',
        status: 'COMPLIANT',
        score: 95,
        lastReview: '2024-01-14',
        nextReview: '2024-03-14',
        requirements: 28,
        compliant: 27,
        violations: 0,
        priority: 'HIGH'
      },
      {
        id: 'ccpa',
        name: 'CCPA',
        description: 'California Consumer Privacy Act',
        jurisdiction: 'US',
        status: 'PENDING',
        score: 78,
        lastReview: '2024-01-01',
        nextReview: '2024-02-01',
        requirements: 19,
        compliant: 15,
        violations: 0,
        priority: 'MEDIUM'
      }
    ],
    jurisdictions: [
      { code: 'US', name: 'United States', frameworks: 3, status: 'COMPLIANT' },
      { code: 'EU', name: 'European Union', frameworks: 2, status: 'COMPLIANT' },
      { code: 'Global', name: 'Global Standards', frameworks: 1, status: 'COMPLIANT' },
      { code: 'Multi', name: 'Multi-Jurisdictional', frameworks: 1, status: 'COMPLIANT' }
    ],
    investmentLimits: {
      singleInvestment: {
        limit: 10, // percentage
        current: 8.5,
        status: 'COMPLIANT',
        headroom: 1.5
      },
      sectorConcentration: {
        limit: 25,
        current: 35, // Over limit
        status: 'NON_COMPLIANT',
        excess: 10
      },
      geographicConcentration: {
        limit: 60,
        current: 58,
        status: 'COMPLIANT',
        headroom: 2
      },
      leverageRatio: {
        limit: 3.0,
        current: 2.1,
        status: 'COMPLIANT',
        headroom: 0.9
      }
    },
    diversificationRules: {
      minimumInvestments: {
        requirement: 15,
        current: 45,
        status: 'COMPLIANT'
      },
      maximumSinglePosition: {
        requirement: 15, // max percentage
        current: 8.5,
        status: 'COMPLIANT'
      },
      sectorDiversification: {
        requirement: 5, // minimum sectors
        current: 6,
        status: 'COMPLIANT'
      }
    },
    upcomingReviews: [
      {
        framework: 'MiFID II',
        type: 'Quarterly Review',
        due: '2024-02-05',
        daysUntil: 10,
        responsible: 'Compliance Team',
        priority: 'HIGH'
      },
      {
        framework: 'CCPA',
        type: 'Privacy Assessment',
        due: '2024-02-01',
        daysUntil: 6,
        responsible: 'Legal Team',
        priority: 'MEDIUM'
      },
      {
        framework: 'GDPR',
        type: 'Data Protection Review',
        due: '2024-04-10',
        daysUntil: 75,
        responsible: 'IT Security',
        priority: 'HIGH'
      }
    ],
    violations: [],
    alerts: [
      {
        id: 1,
        type: 'limit_breach',
        severity: 'HIGH',
        title: 'Sector Concentration Limit Exceeded',
        description: 'Technology sector exposure (35%) exceeds regulatory limit of 25%',
        framework: 'Investment Limits',
        date: '2024-01-15',
        status: 'open',
        action_required: true
      },
      {
        id: 2,
        type: 'review_due',
        severity: 'MEDIUM',
        title: 'MiFID II Review Due Soon',
        description: 'Quarterly compliance review due in 10 days',
        framework: 'MiFID II',
        date: '2024-01-16',
        status: 'open',
        action_required: false
      }
    ]
  }), []);

  const getStatusInfo = (status) => {
    return COMPLIANCE_STATUS[status] || COMPLIANCE_STATUS.PENDING;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDaysUntilDue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Compliance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Score</p>
                <p className="text-2xl font-bold text-success">{complianceData.overallStatus.score}</p>
              </div>
              <div className="p-3 rounded-full bg-success/5">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Violations</p>
                <p className="text-2xl font-bold text-success">{complianceData.overallStatus.violations}</p>
              </div>
              <div className="p-3 rounded-full bg-success/5">
                <Shield className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Coverage</p>
                <p className="text-2xl font-bold">{complianceData.overallStatus.coverage}%</p>
              </div>
              <div className="p-3 rounded-full bg-primary/5">
                <Target className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Checks Completed</p>
                <p className="text-2xl font-bold">{complianceData.overallStatus.checksCompleted}/{complianceData.overallStatus.totalChecks}</p>
              </div>
              <div className="p-3 rounded-full bg-purple-50">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      {complianceData.alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-destructive" />
              Compliance Alerts
              <Badge variant="destructive">{complianceData.alerts.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {complianceData.alerts.map(alert => (
                <div key={alert.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                  <div className="mt-1">
                    {alert.severity === 'HIGH' ? (
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-warning" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{alert.title}</h4>
                      <Badge size="sm" variant={alert.severity === 'HIGH' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                      {alert.action_required && (
                        <Badge size="sm" variant="destructive">
                          Action Required
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{alert.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Framework: {alert.framework}</span>
                      <span>Date: {alert.date}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    {alert.action_required ? 'Take Action' : 'Review'}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Investment Limits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Investment Limits Compliance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-3">Position Limits</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Single Investment Limit</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{complianceData.investmentLimits.singleInvestment.current}% / {complianceData.investmentLimits.singleInvestment.limit}%</span>
                      <CheckCircle className="w-4 h-4 text-success" />
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ 
                        width: `${(complianceData.investmentLimits.singleInvestment.current / complianceData.investmentLimits.singleInvestment.limit) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Sector Concentration</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{complianceData.investmentLimits.sectorConcentration.current}% / {complianceData.investmentLimits.sectorConcentration.limit}%</span>
                      <XCircle className="w-4 h-4 text-destructive" />
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full" 
                      style={{ 
                        width: `${Math.min(100, (complianceData.investmentLimits.sectorConcentration.current / complianceData.investmentLimits.sectorConcentration.limit) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Geographic Concentration</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{complianceData.investmentLimits.geographicConcentration.current}% / {complianceData.investmentLimits.geographicConcentration.limit}%</span>
                      <CheckCircle className="w-4 h-4 text-success" />
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ 
                        width: `${(complianceData.investmentLimits.geographicConcentration.current / complianceData.investmentLimits.geographicConcentration.limit) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Diversification Rules</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <span className="text-sm">Minimum Investments</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{complianceData.diversificationRules.minimumInvestments.current} / {complianceData.diversificationRules.minimumInvestments.requirement}</span>
                    <CheckCircle className="w-4 h-4 text-success" />
                  </div>
                </div>

                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <span className="text-sm">Max Single Position</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{complianceData.diversificationRules.maximumSinglePosition.current}% / {complianceData.diversificationRules.maximumSinglePosition.requirement}%</span>
                    <CheckCircle className="w-4 h-4 text-success" />
                  </div>
                </div>

                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <span className="text-sm">Sector Diversification</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{complianceData.diversificationRules.sectorDiversification.current} / {complianceData.diversificationRules.sectorDiversification.requirement}</span>
                    <CheckCircle className="w-4 h-4 text-success" />
                  </div>
                </div>

                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <span className="text-sm">Leverage Ratio</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{complianceData.investmentLimits.leverageRatio.current} / {complianceData.investmentLimits.leverageRatio.limit}</span>
                    <CheckCircle className="w-4 h-4 text-success" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Reviews */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Upcoming Compliance Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {complianceData.upcomingReviews.map((review, index) => {
              const daysUntil = getDaysUntilDue(review.due);
              const isUrgent = daysUntil <= 14;
              
              return (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${isUrgent ? 'bg-destructive/5' : 'bg-primary/5'}`}>
                      <Calendar className={`w-4 h-4 ${isUrgent ? 'text-destructive' : 'text-primary'}`} />
                    </div>
                    <div>
                      <h4 className="font-medium">{review.framework} - {review.type}</h4>
                      <p className="text-sm text-muted-foreground">Responsible: {review.responsible}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">Due: {review.due}</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${isUrgent ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {daysUntil} days
                      </span>
                      <Badge size="sm" variant={review.priority === 'HIGH' ? 'destructive' : 'secondary'}>
                        {review.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFrameworks = () => (
    <div className="space-y-4">
      {complianceData.frameworks.map(framework => {
        const statusInfo = getStatusInfo(framework.status);
        const StatusIcon = statusInfo.icon;
        
        return (
          <Card key={framework.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-full ${statusInfo.bg}`}>
                    <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{framework.name}</h3>
                      <Badge size="sm" className={`${statusInfo.color} ${statusInfo.bg}`}>
                        {framework.status.replace('_', ' ')}
                      </Badge>
                      <Badge size="sm" variant="outline">
                        {framework.jurisdiction}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{framework.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Score:</span>
                        <span className="ml-1 font-semibold">{framework.score}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Requirements:</span>
                        <span className="ml-1 font-semibold">{framework.compliant}/{framework.requirements}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Last Review:</span>
                        <span className="ml-1">{formatDate(framework.lastReview)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Next Review:</span>
                        <span className="ml-1">{formatDate(framework.nextReview)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    Generate Report
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center gap-4">
        <select 
          value={selectedJurisdiction} 
          onChange={(e) => setSelectedJurisdiction(e.target.value)}
          className="border border-border rounded px-3 py-2 text-sm"
        >
          <option value="all">All Jurisdictions</option>
          {complianceData.jurisdictions.map(jurisdiction => (
            <option key={jurisdiction.code} value={jurisdiction.code}>
              {jurisdiction.name}
            </option>
          ))}
        </select>
        
        <select 
          value={selectedFramework} 
          onChange={(e) => setSelectedFramework(e.target.value)}
          className="border border-border rounded px-3 py-2 text-sm"
        >
          <option value="all">All Frameworks</option>
          {complianceData.frameworks.map(framework => (
            <option key={framework.id} value={framework.id}>
              {framework.name}
            </option>
          ))}
        </select>

        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Configure
          </Button>
        </div>
      </div>

      {/* Tab Content */}
      {selectedFramework === 'all' ? renderOverview() : renderFrameworks()}
    </div>
  );
}