import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Leaf, 
  Users, 
  Scale, 
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Eye,
  Download,
  Filter,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building,
  Globe,
  Zap,
  FileText,
  BarChart3,
  Target,
  Thermometer,
  Droplets,
  Wind,
  Recycle,
  Heart,
  Shield,
  UserCheck,
  Gavel
} from 'lucide-react';

const ESG_SCORE_RANGES = {
  EXCELLENT: { min: 80, max: 100, color: 'text-green-600', bg: 'bg-green-50' },
  GOOD: { min: 60, max: 79, color: 'text-blue-600', bg: 'bg-blue-50' },
  FAIR: { min: 40, max: 59, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  POOR: { min: 20, max: 39, color: 'text-orange-600', bg: 'bg-orange-50' },
  CRITICAL: { min: 0, max: 19, color: 'text-red-600', bg: 'bg-red-50' }
};

export default function ESGRiskMonitoring() {
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [timeframe, setTimeframe] = useState('12m');
  const [activeTab, setActiveTab] = useState('overview');

  // Sample ESG data
  const esgData = useMemo(() => ({
    portfolioScore: {
      overall: 78,
      environmental: 82,
      social: 75,
      governance: 77,
      trend: 'up',
      change: '+3.2'
    },
    companies: [
      {
        id: 1,
        name: 'TechCorp Inc.',
        sector: 'Technology',
        overall: 85,
        environmental: 88,
        social: 82,
        governance: 85,
        issues: 0,
        lastAssessment: '2024-01-15'
      },
      {
        id: 2,
        name: 'GreenEnergy Ltd.',
        sector: 'Energy',
        overall: 92,
        environmental: 96,
        social: 89,
        governance: 91,
        issues: 0,
        lastAssessment: '2024-01-10'
      },
      {
        id: 3,
        name: 'ManufacturingCo',
        sector: 'Manufacturing',
        overall: 65,
        environmental: 58,
        social: 70,
        governance: 68,
        issues: 2,
        lastAssessment: '2024-01-08'
      },
      {
        id: 4,
        name: 'RetailChain',
        sector: 'Retail',
        overall: 72,
        environmental: 68,
        social: 78,
        governance: 70,
        issues: 1,
        lastAssessment: '2024-01-12'
      },
      {
        id: 5,
        name: 'FinanceGroup',
        sector: 'Financial',
        overall: 79,
        environmental: 74,
        social: 81,
        governance: 82,
        issues: 0,
        lastAssessment: '2024-01-14'
      }
    ],
    environmentalMetrics: {
      carbonFootprint: {
        total: 125000, // tons CO2e
        reduction: -8.5, // % year over year
        target: -15,
        status: 'on-track'
      },
      renewableEnergy: {
        percentage: 68,
        increase: 12,
        target: 75,
        status: 'on-track'
      },
      wasteReduction: {
        percentage: 45,
        increase: 8,
        target: 50,
        status: 'behind'
      },
      waterUsage: {
        efficiency: 78,
        improvement: 5,
        target: 80,
        status: 'on-track'
      }
    },
    socialMetrics: {
      diversityInclusion: {
        womenInLeadership: 42,
        ethnicDiversity: 38,
        payEquity: 96,
        status: 'good'
      },
      employeeSafety: {
        injuryRate: 0.8,
        improvement: -15,
        target: 0.5,
        status: 'on-track'
      },
      communityImpact: {
        investmentMillion: 12.5,
        beneficiaries: 45000,
        programs: 23,
        status: 'excellent'
      }
    },
    governanceMetrics: {
      boardIndependence: 75,
      womenOnBoard: 35,
      auditScore: 88,
      complianceScore: 94,
      ethicsScore: 91
    },
    alerts: [
      {
        id: 1,
        company: 'ManufacturingCo',
        type: 'environmental',
        severity: 'MEDIUM',
        title: 'Carbon Emission Increase',
        description: 'Q4 emissions exceeded target by 12%',
        date: '2024-01-15',
        status: 'open'
      },
      {
        id: 2,
        company: 'RetailChain',
        type: 'social',
        severity: 'LOW',
        title: 'Diversity Report Overdue',
        description: 'Annual diversity report submission delayed',
        date: '2024-01-12',
        status: 'open'
      }
    ],
    upcomingReports: [
      { company: 'TechCorp Inc.', type: 'Annual ESG Report', due: '2024-02-15' },
      { company: 'GreenEnergy Ltd.', type: 'Carbon Disclosure', due: '2024-02-20' },
      { company: 'FinanceGroup', type: 'Social Impact Report', due: '2024-02-28' }
    ]
  }), []);

  const getESGRating = (score) => {
    for (const [rating, range] of Object.entries(ESG_SCORE_RANGES)) {
      if (score >= range.min && score <= range.max) {
        return { rating, ...range };
      }
    }
    return { rating: 'UNKNOWN', ...ESG_SCORE_RANGES.POOR };
  };

  const renderScoreCard = (title, score, icon, trend = null) => {
    const rating = getESGRating(score);
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{title}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-bold">{score}</span>
                <Badge className={`${rating.color} ${rating.bg}`}>
                  {rating.rating}
                </Badge>
              </div>
              {trend && (
                <div className="flex items-center gap-1 mt-1">
                  {trend.direction === 'up' ? (
                    <TrendingUp className="w-3 h-3 text-green-600" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-red-600" />
                  )}
                  <span className={`text-xs ${trend.direction === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {trend.value}
                  </span>
                </div>
              )}
            </div>
            <div className={`p-3 rounded-full ${rating.bg}`}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderEnvironmentalMetrics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Thermometer className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Carbon Footprint</p>
                <p className="text-xl font-bold">{esgData.environmentalMetrics.carbonFootprint.total.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">tons CO2e</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingDown className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">{esgData.environmentalMetrics.carbonFootprint.reduction}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Renewable Energy</p>
                <p className="text-xl font-bold">{esgData.environmentalMetrics.renewableEnergy.percentage}%</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">+{esgData.environmentalMetrics.renewableEnergy.increase}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Recycle className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Waste Reduction</p>
                <p className="text-xl font-bold">{esgData.environmentalMetrics.wasteReduction.percentage}%</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">+{esgData.environmentalMetrics.wasteReduction.increase}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Droplets className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Water Efficiency</p>
                <p className="text-xl font-bold">{esgData.environmentalMetrics.waterUsage.efficiency}%</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">+{esgData.environmentalMetrics.waterUsage.improvement}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Environmental Targets Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Environmental Targets Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Carbon Reduction Target</span>
                <span className="text-sm text-muted-foreground">
                  {Math.abs(esgData.environmentalMetrics.carbonFootprint.reduction)}% / {Math.abs(esgData.environmentalMetrics.carbonFootprint.target)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ 
                    width: `${(Math.abs(esgData.environmentalMetrics.carbonFootprint.reduction) / Math.abs(esgData.environmentalMetrics.carbonFootprint.target)) * 100}%` 
                  }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Renewable Energy Target</span>
                <span className="text-sm text-muted-foreground">
                  {esgData.environmentalMetrics.renewableEnergy.percentage}% / {esgData.environmentalMetrics.renewableEnergy.target}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ 
                    width: `${(esgData.environmentalMetrics.renewableEnergy.percentage / esgData.environmentalMetrics.renewableEnergy.target) * 100}%` 
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Waste Reduction Target</span>
                <span className="text-sm text-muted-foreground">
                  {esgData.environmentalMetrics.wasteReduction.percentage}% / {esgData.environmentalMetrics.wasteReduction.target}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full" 
                  style={{ 
                    width: `${(esgData.environmentalMetrics.wasteReduction.percentage / esgData.environmentalMetrics.wasteReduction.target) * 100}%` 
                  }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSocialMetrics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Diversity & Inclusion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Women in Leadership</span>
                  <span className="font-semibold">{esgData.socialMetrics.diversityInclusion.womenInLeadership}%</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Ethnic Diversity</span>
                  <span className="font-semibold">{esgData.socialMetrics.diversityInclusion.ethnicDiversity}%</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Pay Equity Score</span>
                  <span className="font-semibold">{esgData.socialMetrics.diversityInclusion.payEquity}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Employee Safety
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Injury Rate</p>
                <p className="text-2xl font-bold">{esgData.socialMetrics.employeeSafety.injuryRate}</p>
                <div className="flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-green-600">{esgData.socialMetrics.employeeSafety.improvement}%</span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                Target: {esgData.socialMetrics.employeeSafety.target}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Community Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Investment</p>
                <p className="text-xl font-bold">${esgData.socialMetrics.communityImpact.investmentMillion}M</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Beneficiaries</p>
                <p className="text-xl font-bold">{esgData.socialMetrics.communityImpact.beneficiaries.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Programs</p>
                <p className="text-xl font-bold">{esgData.socialMetrics.communityImpact.programs}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderGovernanceMetrics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Gavel className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Board Independence</p>
            <p className="text-2xl font-bold">{esgData.governanceMetrics.boardIndependence}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Women on Board</p>
            <p className="text-2xl font-bold">{esgData.governanceMetrics.womenOnBoard}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Audit Score</p>
            <p className="text-2xl font-bold">{esgData.governanceMetrics.auditScore}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Compliance Score</p>
            <p className="text-2xl font-bold">{esgData.governanceMetrics.complianceScore}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <UserCheck className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Ethics Score</p>
            <p className="text-2xl font-bold">{esgData.governanceMetrics.ethicsScore}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Portfolio ESG Scores */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {renderScoreCard(
          'Overall ESG Score',
          esgData.portfolioScore.overall,
          <Leaf className="w-6 h-6 text-green-600" />,
          { direction: 'up', value: esgData.portfolioScore.change }
        )}
        {renderScoreCard(
          'Environmental',
          esgData.portfolioScore.environmental,
          <Globe className="w-6 h-6 text-green-600" />
        )}
        {renderScoreCard(
          'Social',
          esgData.portfolioScore.social,
          <Users className="w-6 h-6 text-blue-600" />
        )}
        {renderScoreCard(
          'Governance',
          esgData.portfolioScore.governance,
          <Scale className="w-6 h-6 text-purple-600" />
        )}
      </div>

      {/* ESG Alerts */}
      {esgData.alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              ESG Risk Alerts
              <Badge variant="destructive">{esgData.alerts.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {esgData.alerts.map(alert => (
                <div key={alert.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                  <div className="mt-1">
                    {alert.type === 'environmental' && <Globe className="w-4 h-4 text-green-600" />}
                    {alert.type === 'social' && <Users className="w-4 h-4 text-blue-600" />}
                    {alert.type === 'governance' && <Scale className="w-4 h-4 text-purple-600" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{alert.title}</h4>
                      <Badge size="sm" variant={alert.severity === 'HIGH' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{alert.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Company: {alert.company}</span>
                      <span>Date: {alert.date}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    Review
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Company ESG Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Company ESG Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {esgData.companies.map(company => {
              const overallRating = getESGRating(company.overall);
              return (
                <div key={company.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-gray-600" />
                    <div>
                      <h4 className="font-medium">{company.name}</h4>
                      <p className="text-sm text-muted-foreground">{company.sector}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{company.overall}</span>
                        <Badge className={`${overallRating.color} ${overallRating.bg}`} size="sm">
                          {overallRating.rating}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        E:{company.environmental} S:{company.social} G:{company.governance}
                      </div>
                    </div>
                    {company.issues > 0 && (
                      <Badge variant="destructive" size="sm">
                        {company.issues} Issues
                      </Badge>
                    )}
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

      {/* Upcoming Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Upcoming ESG Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {esgData.upcomingReports.map((report, index) => (
              <div key={index} className="flex items-center justify-between p-2 border border-border rounded">
                <div>
                  <p className="font-medium">{report.company}</p>
                  <p className="text-sm text-muted-foreground">{report.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Due: {report.due}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', component: renderOverview },
    { id: 'environmental', label: 'Environmental', component: renderEnvironmentalMetrics },
    { id: 'social', label: 'Social', component: renderSocialMetrics },
    { id: 'governance', label: 'Governance', component: renderGovernanceMetrics }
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
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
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
          {esgData.companies.map(company => (
            <option key={company.id} value={company.id}>{company.name}</option>
          ))}
        </select>
        
        <select 
          value={timeframe} 
          onChange={(e) => setTimeframe(e.target.value)}
          className="border border-border rounded px-3 py-2 text-sm"
        >
          <option value="3m">Last 3 Months</option>
          <option value="6m">Last 6 Months</option>
          <option value="12m">Last 12 Months</option>
          <option value="2y">Last 2 Years</option>
        </select>

        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Generate Summary
          </Button>
        </div>
      </div>

      {/* Tab Content */}
      {tabs.find(tab => tab.id === activeTab)?.component()}
    </div>
  );
}