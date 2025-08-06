import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Shield, 
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  FileText,
  Building,
  Users,
  Lock,
  Zap,
  Heart,
  Car,
  Home,
  Briefcase,
  Globe,
  Eye,
  Download,
  Settings,
  Bell,
  Target,
  BarChart3,
  Activity,
  AlertCircle,
  XCircle,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';

const INSURANCE_TYPES = {
  DO: { name: 'Directors & Officers', icon: Users, color: 'text-primary' },
  CYBER: { name: 'Cyber Liability', icon: Lock, color: 'text-destructive' },
  KEY_PERSON: { name: 'Key Person', icon: Heart, color: 'text-success' },
  GENERAL: { name: 'General Liability', icon: Shield, color: 'text-primary' },
  PROPERTY: { name: 'Property Insurance', icon: Home, color: 'text-warning' },
  PROFESSIONAL: { name: 'Professional Indemnity', icon: Briefcase, color: 'text-teal-600' },
  EMPLOYMENT: { name: 'Employment Practices', icon: Users, color: 'text-primary' }
};

const POLICY_STATUS = {
  ACTIVE: { color: 'text-success', bg: 'bg-success/5', label: 'Active' },
  EXPIRING: { color: 'text-warning', bg: 'bg-warning/5', label: 'Expiring Soon' },
  EXPIRED: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'Expired' },
  PENDING: { color: 'text-primary', bg: 'bg-primary/5', label: 'Pending Renewal' },
  CANCELLED: { color: 'text-muted-foreground', bg: 'bg-muted/50', label: 'Cancelled' }
};

const CLAIM_STATUS = {
  OPEN: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'Open' },
  INVESTIGATING: { color: 'text-warning', bg: 'bg-warning/5', label: 'Under Investigation' },
  APPROVED: { color: 'text-success', bg: 'bg-success/5', label: 'Approved' },
  DENIED: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'Denied' },
  SETTLED: { color: 'text-primary', bg: 'bg-primary/5', label: 'Settled' },
  CLOSED: { color: 'text-muted-foreground', bg: 'bg-muted/50', label: 'Closed' }
};

export default function InsuranceManagement() {
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [selectedInsuranceType, setSelectedInsuranceType] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');

  // Sample insurance data
  const insuranceData = useMemo(() => ({
    portfolioSummary: {
      totalPremiums: 4500000, // $4.5M annually
      totalCoverage: 250000000, // $250M total coverage
      activePolicies: 28,
      expiringPolicies: 5,
      openClaims: 3,
      averageCoverageRatio: 0.88,
      renewalSuccess: 0.96,
      claimsRatio: 0.12
    },
    policies: [
      {
        id: 'POL-DO-001',
        company: 'TechCorp Inc.',
        type: 'DO',
        carrier: 'AIG Insurance',
        premium: 125000,
        coverage: 25000000,
        deductible: 100000,
        effectiveDate: '2023-06-01',
        expiryDate: '2024-06-01',
        status: 'EXPIRING',
        lastReview: '2024-01-10',
        riskRating: 'MEDIUM',
        broker: 'Willis Towers Watson'
      },
      {
        id: 'POL-CYB-002',
        company: 'FinanceGroup',
        type: 'CYBER',
        carrier: 'Chubb Insurance',
        premium: 180000,
        coverage: 15000000,
        deductible: 250000,
        effectiveDate: '2023-09-15',
        expiryDate: '2024-09-15',
        status: 'ACTIVE',
        lastReview: '2024-01-08',
        riskRating: 'HIGH',
        broker: 'Marsh McLennan'
      },
      {
        id: 'POL-KP-003',
        company: 'TechCorp Inc.',
        type: 'KEY_PERSON',
        carrier: 'MetLife',
        premium: 85000,
        coverage: 10000000,
        deductible: 0,
        effectiveDate: '2023-12-01',
        expiryDate: '2024-12-01',
        status: 'ACTIVE',
        lastReview: '2024-01-15',
        riskRating: 'LOW',
        broker: 'AON'
      },
      {
        id: 'POL-GL-004',
        company: 'ManufacturingCo',
        type: 'GENERAL',
        carrier: 'Zurich Insurance',
        premium: 95000,
        coverage: 5000000,
        deductible: 50000,
        effectiveDate: '2023-08-01',
        expiryDate: '2024-08-01',
        status: 'ACTIVE',
        lastReview: '2024-01-12',
        riskRating: 'MEDIUM',
        broker: 'Willis Towers Watson'
      },
      {
        id: 'POL-PR-005',
        company: 'GreenEnergy Ltd.',
        type: 'PROPERTY',
        carrier: 'Liberty Mutual',
        premium: 110000,
        coverage: 8000000,
        deductible: 75000,
        effectiveDate: '2023-10-01',
        expiryDate: '2024-10-01',
        status: 'ACTIVE',
        lastReview: '2024-01-14',
        riskRating: 'LOW',
        broker: 'Gallagher'
      }
    ],
    claims: [
      {
        id: 'CLM-2024-001',
        company: 'TechCorp Inc.',
        policyId: 'POL-DO-001',
        type: 'DO',
        description: 'Securities litigation claim against board members',
        claimAmount: 2500000,
        reserveAmount: 3000000,
        deductible: 100000,
        dateReported: '2024-01-05',
        dateOccurred: '2023-12-15',
        status: 'INVESTIGATING',
        adjuster: 'John Smith - AIG',
        legalCounsel: 'Wilson & Associates',
        estimatedSettlement: 1800000
      },
      {
        id: 'CLM-2023-015',
        company: 'FinanceGroup',
        policyId: 'POL-CYB-002',
        type: 'CYBER',
        description: 'Data breach incident affecting customer records',
        claimAmount: 850000,
        reserveAmount: 1200000,
        deductible: 250000,
        dateReported: '2023-11-20',
        dateOccurred: '2023-11-18',
        status: 'SETTLED',
        adjuster: 'Sarah Johnson - Chubb',
        legalCounsel: 'CyberLaw Partners',
        estimatedSettlement: 650000
      },
      {
        id: 'CLM-2023-022',
        company: 'ManufacturingCo',
        policyId: 'POL-GL-004',
        type: 'GENERAL',
        description: 'Product liability claim for defective equipment',
        claimAmount: 450000,
        reserveAmount: 600000,
        deductible: 50000,
        dateReported: '2023-12-10',
        dateOccurred: '2023-12-01',
        status: 'APPROVED',
        adjuster: 'Mike Davis - Zurich',
        legalCounsel: 'Product Defense LLC',
        estimatedSettlement: 400000
      }
    ],
    upcomingRenewals: [
      {
        company: 'TechCorp Inc.',
        policyId: 'POL-DO-001',
        type: 'DO',
        expiryDate: '2024-06-01',
        daysUntilExpiry: 125,
        currentPremium: 125000,
        projectedPremium: 145000,
        rateChange: 16,
        broker: 'Willis Towers Watson',
        priority: 'HIGH'
      },
      {
        company: 'FinanceGroup',
        policyId: 'POL-CYB-002',
        type: 'CYBER',
        expiryDate: '2024-09-15',
        daysUntilExpiry: 231,
        currentPremium: 180000,
        projectedPremium: 198000,
        rateChange: 10,
        broker: 'Marsh McLennan',
        priority: 'MEDIUM'
      }
    ],
    coverageAnalysis: {
      gapAnalysis: [
        {
          company: 'RetailChain',
          type: 'CYBER',
          currentCoverage: 0,
          recommendedCoverage: 10000000,
          gap: 10000000,
          priority: 'HIGH',
          reason: 'Increasing cyber threats in retail sector'
        },
        {
          company: 'GreenEnergy Ltd.',
          type: 'DO',
          currentCoverage: 0,
          recommendedCoverage: 20000000,
          gap: 20000000,
          priority: 'MEDIUM',
          reason: 'Public company exposure requires D&O coverage'
        }
      ],
      adequacyRatios: [
        { company: 'TechCorp Inc.', ratio: 0.92, status: 'ADEQUATE' },
        { company: 'FinanceGroup', ratio: 0.85, status: 'ADEQUATE' },
        { company: 'ManufacturingCo', ratio: 0.78, status: 'BORDERLINE' },
        { company: 'GreenEnergy Ltd.', ratio: 0.65, status: 'INADEQUATE' },
        { company: 'RetailChain', ratio: 0.45, status: 'INADEQUATE' }
      ]
    },
    metrics: {
      totalPremiumsPaid: 4750000,
      totalClaimsPaid: 2850000,
      lossRatio: 0.60,
      retentionRatio: 0.95,
      averageClaimSize: 950000,
      claimsFrequency: 0.11,
      premiumTrend: 8.5, // % increase year over year
      coverageTrend: 12.3 // % increase in total coverage
    }
  }), []);

  const formatCurrency = (value) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpiryStatus = (expiryDate) => {
    const daysUntil = getDaysUntilExpiry(expiryDate);
    if (daysUntil <= 0) return 'EXPIRED';
    if (daysUntil <= 90) return 'EXPIRING';
    return 'ACTIVE';
  };

  const getStatusInfo = (status) => {
    return POLICY_STATUS[status] || POLICY_STATUS.ACTIVE;
  };

  const getClaimStatusInfo = (status) => {
    return CLAIM_STATUS[status] || CLAIM_STATUS.OPEN;
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Portfolio Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Premiums</p>
                <p className="text-2xl font-bold">{formatCurrency(insuranceData.portfolioSummary.totalPremiums)}</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-success" />
                  <span className="text-xs text-success">+{insuranceData.metrics.premiumTrend}%</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-primary/5">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Coverage</p>
                <p className="text-2xl font-bold">{formatCurrency(insuranceData.portfolioSummary.totalCoverage)}</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-success" />
                  <span className="text-xs text-success">+{insuranceData.metrics.coverageTrend}%</span>
                </div>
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
                <p className="text-sm text-muted-foreground">Active Policies</p>
                <p className="text-2xl font-bold">{insuranceData.portfolioSummary.activePolicies}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {insuranceData.portfolioSummary.expiringPolicies} expiring soon
                </p>
              </div>
              <div className="p-3 rounded-full bg-purple-50">
                <FileText className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Claims</p>
                <p className="text-2xl font-bold text-destructive">{insuranceData.portfolioSummary.openClaims}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Loss ratio: {(insuranceData.metrics.lossRatio * 100).toFixed(0)}%
                </p>
              </div>
              <div className="p-3 rounded-full bg-destructive/5">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Coverage Gaps Alert */}
      {insuranceData.coverageAnalysis.gapAnalysis.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Coverage Gap Analysis
              <Badge variant="destructive">{insuranceData.coverageAnalysis.gapAnalysis.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {insuranceData.coverageAnalysis.gapAnalysis.map((gap, index) => (
                <div key={index} className="flex items-start gap-3 p-3 border border-destructive/20 bg-destructive/5 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{gap.company} - {INSURANCE_TYPES[gap.type].name}</h4>
                      <Badge size="sm" variant="destructive">
                        {gap.priority} Priority
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{gap.reason}</p>
                    <p className="text-sm">
                      <span className="font-medium">Recommended Coverage:</span> {formatCurrency(gap.recommendedCoverage)}
                    </p>
                  </div>
                  <Button size="sm" variant="outline">
                    Get Quote
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Renewals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Upcoming Policy Renewals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {insuranceData.upcomingRenewals.map((renewal, index) => {
              const isUrgent = renewal.daysUntilExpiry <= 90;
              
              return (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${isUrgent ? 'bg-destructive/5' : 'bg-primary/5'}`}>
                      <Calendar className={`w-4 h-4 ${isUrgent ? 'text-destructive' : 'text-primary'}`} />
                    </div>
                    <div>
                      <h4 className="font-medium">{renewal.company}</h4>
                      <p className="text-sm text-muted-foreground">
                        {INSURANCE_TYPES[renewal.type].name} • {renewal.broker}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      Expires: {formatDate(renewal.expiryDate)}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${isUrgent ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {renewal.daysUntilExpiry} days
                      </span>
                      {renewal.rateChange > 0 && (
                        <Badge size="sm" variant="secondary">
                          +{renewal.rateChange}%
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(renewal.currentPremium)} → {formatCurrency(renewal.projectedPremium)}
                    </p>
                  </div>
                  <Button size="sm" variant="outline">
                    Start Renewal
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Coverage Adequacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Portfolio Coverage Adequacy
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {insuranceData.coverageAnalysis.adequacyRatios.map((item, index) => {
              const getAdequacyColor = (status) => {
                switch (status) {
                  case 'ADEQUATE': return 'text-success bg-success/5';
                  case 'BORDERLINE': return 'text-warning bg-warning/5';
                  case 'INADEQUATE': return 'text-destructive bg-destructive/5';
                  default: return 'text-muted-foreground bg-muted/50';
                }
              };
              
              return (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-muted-foreground" />
                    <h4 className="font-medium">{item.company}</h4>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Coverage Ratio</p>
                      <p className="text-xl font-bold">{(item.ratio * 100).toFixed(0)}%</p>
                    </div>
                    <Badge className={getAdequacyColor(item.status)}>
                      {item.status}
                    </Badge>
                    <Button size="sm" variant="outline">
                      Review
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPolicies = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Insurance Policies</h3>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Policy
        </Button>
      </div>

      {insuranceData.policies.map(policy => {
        const typeInfo = INSURANCE_TYPES[policy.type];
        const statusInfo = getStatusInfo(getExpiryStatus(policy.expiryDate));
        const daysUntilExpiry = getDaysUntilExpiry(policy.expiryDate);
        const Icon = typeInfo.icon;
        
        return (
          <Card key={policy.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/5">
                    <Icon className={`w-5 h-5 ${typeInfo.color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{typeInfo.name}</h4>
                      <Badge size="sm" className={`${statusInfo.color} ${statusInfo.bg}`}>
                        {statusInfo.label}
                      </Badge>
                      <Badge size="sm" variant="outline">
                        {policy.riskRating}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{policy.company} • {policy.carrier}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Policy ID:</span>
                        <span className="ml-1 font-mono">{policy.id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Coverage:</span>
                        <span className="ml-1 font-semibold">{formatCurrency(policy.coverage)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Premium:</span>
                        <span className="ml-1 font-semibold">{formatCurrency(policy.premium)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Expires:</span>
                        <span className={`ml-1 ${daysUntilExpiry <= 90 ? 'font-semibold text-destructive' : ''}`}>
                          {formatDate(policy.expiryDate)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Broker: {policy.broker} • Deductible: {formatCurrency(policy.deductible)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderClaims = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Insurance Claims</h3>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          File Claim
        </Button>
      </div>

      {insuranceData.claims.map(claim => {
        const typeInfo = INSURANCE_TYPES[claim.type];
        const statusInfo = getClaimStatusInfo(claim.status);
        const Icon = typeInfo.icon;
        
        return (
          <Card key={claim.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-destructive/5">
                    <Icon className={`w-5 h-5 ${typeInfo.color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{claim.description}</h4>
                      <Badge size="sm" className={`${statusInfo.color} ${statusInfo.bg}`}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {claim.company} • {typeInfo.name} • Policy: {claim.policyId}
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Claim ID:</span>
                        <span className="ml-1 font-mono">{claim.id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Claim Amount:</span>
                        <span className="ml-1 font-semibold">{formatCurrency(claim.claimAmount)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Reserve:</span>
                        <span className="ml-1 font-semibold">{formatCurrency(claim.reserveAmount)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Est. Settlement:</span>
                        <span className="ml-1 font-semibold">{formatCurrency(claim.estimatedSettlement)}</span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Reported: {formatDate(claim.dateReported)} • 
                      Occurred: {formatDate(claim.dateOccurred)} • 
                      Adjuster: {claim.adjuster}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    Documents
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', component: renderOverview },
    { id: 'policies', label: 'Policies', component: renderPolicies },
    { id: 'claims', label: 'Claims', component: renderClaims }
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
          {[...new Set(insuranceData.policies.map(p => p.company))].map(company => (
            <option key={company} value={company}>{company}</option>
          ))}
        </select>
        
        <select 
          value={selectedInsuranceType} 
          onChange={(e) => setSelectedInsuranceType(e.target.value)}
          className="border border-border rounded px-3 py-2 text-sm"
        >
          <option value="all">All Insurance Types</option>
          {Object.entries(INSURANCE_TYPES).map(([key, value]) => (
            <option key={key} value={key}>{value.name}</option>
          ))}
        </select>

        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </Button>
        </div>
      </div>

      {/* Tab Content */}
      {tabs.find(tab => tab.id === activeTab)?.component()}
    </div>
  );
}