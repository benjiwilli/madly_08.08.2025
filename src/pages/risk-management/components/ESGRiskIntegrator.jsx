import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Leaf, 
  Users, 
  Building2,
  Globe,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  BarChart3,
  PieChart,
  Activity,
  Eye,
  Download,
  Settings,
  Filter,
  Calendar,
  Award,
  Zap,
  Droplets,
  Wind,
  Sun,
  Scale,
  Shield,
  Heart,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';

const ESG_CATEGORIES = {
  ENVIRONMENTAL: {
    label: 'Environmental',
    icon: Leaf,
    color: 'text-success',
    bg: 'bg-success/5',
    subcategories: ['Carbon Emissions', 'Water Usage', 'Waste Management', 'Energy Efficiency']
  },
  SOCIAL: {
    label: 'Social',
    icon: Users,
    color: 'text-primary',
    bg: 'bg-primary/5',
    subcategories: ['Employee Welfare', 'Community Impact', 'Product Safety', 'Supply Chain']
  },
  GOVERNANCE: {
    label: 'Governance',
    icon: Building2,
    color: 'text-primary',
    bg: 'bg-purple-50',
    subcategories: ['Board Composition', 'Executive Compensation', 'Audit Quality', 'Shareholder Rights']
  }
};

const RISK_LEVELS = {
  LOW: { color: 'text-success', bg: 'bg-success/5', label: 'Low Risk', score: 1 },
  MEDIUM: { color: 'text-warning', bg: 'bg-warning/5', label: 'Medium Risk', score: 2 },
  HIGH: { color: 'text-destructive', bg: 'bg-destructive/5', label: 'High Risk', score: 3 },
  CRITICAL: { color: 'text-red-800', bg: 'bg-destructive/10', label: 'Critical Risk', score: 4 }
};

const ESG_FRAMEWORKS = {
  SASB: { label: 'SASB Standards', coverage: 0.85 },
  GRI: { label: 'GRI Standards', coverage: 0.92 },
  TCFD: { label: 'TCFD Recommendations', coverage: 0.78 },
  UN_SDG: { label: 'UN SDGs', coverage: 0.88 },
  EU_TAXONOMY: { label: 'EU Taxonomy', coverage: 0.73 }
};

export default function ESGRiskIntegrator() {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [timeframe, setTimeframe] = useState('1Y');
  const [selectedFramework, setSelectedFramework] = useState('ALL');

  const [esgData, setEsgData] = useState({
    overallScore: {
      composite: 76,
      environmental: 82,
      social: 74,
      governance: 71,
      trend: 'up',
      change: 3,
      percentile: 85
    },
    portfolioMetrics: {
      totalAssets: 45,
      compliantAssets: 39,
      complianceRate: 0.87,
      averageScore: 76,
      carbonIntensity: 142.5,
      diversityRatio: 0.43
    },
    riskAssessment: [
      {
        category: 'ENVIRONMENTAL',
        subcategory: 'Carbon Emissions',
        riskLevel: 'HIGH',
        score: 58,
        trend: 'down',
        portfolioExposure: 0.35,
        financialImpact: 8500000,
        mitigationStatus: 'IN_PROGRESS'
      },
      {
        category: 'ENVIRONMENTAL',
        subcategory: 'Water Usage',
        riskLevel: 'MEDIUM',
        score: 74,
        trend: 'stable',
        portfolioExposure: 0.22,
        financialImpact: 3200000,
        mitigationStatus: 'PLANNED'
      },
      {
        category: 'SOCIAL',
        subcategory: 'Employee Welfare',
        riskLevel: 'LOW',
        score: 85,
        trend: 'up',
        portfolioExposure: 0.18,
        financialImpact: 1800000,
        mitigationStatus: 'COMPLETED'
      },
      {
        category: 'SOCIAL',
        subcategory: 'Supply Chain',
        riskLevel: 'HIGH',
        score: 62,
        trend: 'down',
        portfolioExposure: 0.28,
        financialImpact: 6700000,
        mitigationStatus: 'NOT_STARTED'
      },
      {
        category: 'GOVERNANCE',
        subcategory: 'Board Composition',
        riskLevel: 'MEDIUM',
        score: 71,
        trend: 'up',
        portfolioExposure: 0.15,
        financialImpact: 2100000,
        mitigationStatus: 'IN_PROGRESS'
      }
    ],
    portfolioCompanies: [
      {
        name: 'TechCorp Holdings',
        overallScore: 88,
        environmental: 92,
        social: 85,
        governance: 87,
        riskLevel: 'LOW',
        carbonFootprint: 45.2,
        recentChanges: ['+5 ESG score', 'New sustainability officer']
      },
      {
        name: 'FinTech Solutions',
        overallScore: 72,
        environmental: 68,
        social: 78,
        governance: 70,
        riskLevel: 'MEDIUM',
        carbonFootprint: 32.8,
        recentChanges: ['Diversity initiative launched', '-2 governance score']
      },
      {
        name: 'Healthcare Innovations',
        overallScore: 81,
        environmental: 85,
        social: 79,
        governance: 80,
        riskLevel: 'LOW',
        carbonFootprint: 28.5,
        recentChanges: ['Carbon neutral commitment', '+3 environmental score']
      },
      {
        name: 'Energy Ventures',
        overallScore: 54,
        environmental: 48,
        social: 61,
        governance: 53,
        riskLevel: 'HIGH',
        carbonFootprint: 285.7,
        recentChanges: ['Regulatory investigation', '-8 overall score']
      }
    ],
    alerts: [
      {
        id: 1,
        type: 'REGULATORY_RISK',
        severity: 'HIGH',
        title: 'New EU Taxonomy Compliance Required',
        description: 'Updated EU taxonomy regulations affect 65% of portfolio',
        affectedCompanies: 12,
        deadline: new Date('2024-12-31'),
        financialImpact: 12000000
      },
      {
        id: 2,
        type: 'REPUTATION_RISK',
        severity: 'MEDIUM',
        title: 'Supply Chain Controversy',
        description: 'Portfolio company linked to supply chain ESG concerns',
        affectedCompanies: 1,
        deadline: new Date('2024-11-30'),
        financialImpact: 3500000
      },
      {
        id: 3,
        type: 'OPPORTUNITY',
        severity: 'LOW',
        title: 'Green Bond Opportunity',
        description: 'Portfolio company eligible for green bond financing',
        affectedCompanies: 3,
        deadline: new Date('2025-01-15'),
        financialImpact: -5200000
      }
    ],
    benchmarks: {
      industry: 72,
      peers: 78,
      bestInClass: 91,
      marketAverage: 68
    },
    climateMetrics: {
      scope1Emissions: 12450,
      scope2Emissions: 8920,
      scope3Emissions: 45670,
      carbonIntensity: 142.5,
      temperatureAlignment: 2.1,
      physicalRiskExposure: 0.23,
      transitionRiskExposure: 0.45
    }
  });

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <ArrowUp className="w-4 h-4 text-success" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-destructive" />;
      case 'stable': return <Minus className="w-4 h-4 text-muted-foreground" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'LOW': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'MEDIUM': return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'HIGH': return <XCircle className="w-4 h-4 text-destructive" />;
      case 'CRITICAL': return <XCircle className="w-4 h-4 text-red-800" />;
      default: return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const getMitigationBadge = (status) => {
    const variants = {
      COMPLETED: 'default',
      IN_PROGRESS: 'secondary',
      PLANNED: 'outline',
      NOT_STARTED: 'destructive'
    };
    const labels = {
      COMPLETED: 'Completed',
      IN_PROGRESS: 'In Progress',
      PLANNED: 'Planned',
      NOT_STARTED: 'Not Started'
    };
    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  };

  const formatCurrency = (value) => {
    if (value < 0) {
      return `-$${Math.abs(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000000).toFixed(1)}M`;
  };

  return (
    <div className="space-y-6">
      {/* ESG Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Leaf className="w-5 h-5" />
              ESG Risk Integration Dashboard
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {Object.entries(ESG_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>{category.label}</option>
                ))}
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
                <option value="1Y">1 Year</option>
              </select>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-2xl font-bold">{esgData.overallScore.composite}</span>
                {getTrendIcon(esgData.overallScore.trend)}
              </div>
              <p className="text-sm text-muted-foreground">Overall ESG Score</p>
              <p className="text-xs text-muted-foreground mt-1">
                {esgData.overallScore.percentile}th percentile
              </p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Leaf className="w-6 h-6 text-success" />
                <span className="text-2xl font-bold text-success">{esgData.overallScore.environmental}</span>
              </div>
              <p className="text-sm text-muted-foreground">Environmental</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="w-6 h-6 text-primary" />
                <span className="text-2xl font-bold text-primary">{esgData.overallScore.social}</span>
              </div>
              <p className="text-sm text-muted-foreground">Social</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Building2 className="w-6 h-6 text-primary" />
                <span className="text-2xl font-bold text-primary">{esgData.overallScore.governance}</span>
              </div>
              <p className="text-sm text-muted-foreground">Governance</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Portfolio ESG Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Portfolio ESG Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Total Assets</p>
              <p className="text-2xl font-bold">{esgData.portfolioMetrics.totalAssets}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">ESG Compliant</p>
              <p className="text-2xl font-bold text-success">{esgData.portfolioMetrics.compliantAssets}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Compliance Rate</p>
              <p className="text-2xl font-bold text-success">{Math.round(esgData.portfolioMetrics.complianceRate * 100)}%</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Avg ESG Score</p>
              <p className="text-2xl font-bold">{esgData.portfolioMetrics.averageScore}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Carbon Intensity</p>
              <p className="text-2xl font-bold text-warning">{esgData.portfolioMetrics.carbonIntensity}</p>
              <p className="text-xs text-muted-foreground">tCO2e/revenue</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Diversity Ratio</p>
              <p className="text-2xl font-bold text-primary">{Math.round(esgData.portfolioMetrics.diversityRatio * 100)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ESG Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            ESG Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {esgData.riskAssessment.map((risk, index) => {
              const CategoryIcon = ESG_CATEGORIES[risk.category].icon;
              return (
                <div key={index} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${ESG_CATEGORIES[risk.category].bg}`}>
                        <CategoryIcon className={`w-4 h-4 ${ESG_CATEGORIES[risk.category].color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{risk.subcategory}</h4>
                          {getRiskIcon(risk.riskLevel)}
                          <Badge variant={risk.riskLevel === 'HIGH' ? 'destructive' : risk.riskLevel === 'MEDIUM' ? 'secondary' : 'default'} size="sm">
                            {risk.riskLevel}
                          </Badge>
                          {getMitigationBadge(risk.mitigationStatus)}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">ESG Score:</span>
                            <div className="flex items-center gap-1">
                              <span className={`font-medium ${getScoreColor(risk.score)}`}>{risk.score}</span>
                              {getTrendIcon(risk.trend)}
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Portfolio Exposure:</span>
                            <p className="font-medium">{Math.round(risk.portfolioExposure * 100)}%</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Financial Impact:</span>
                            <p className="font-medium text-destructive">{formatCurrency(risk.financialImpact)}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Category:</span>
                            <p className="font-medium">{ESG_CATEGORIES[risk.category].label}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                      <Button size="sm">
                        Mitigate
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Companies ESG Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Portfolio Companies ESG Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {esgData.portfolioCompanies.map((company, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium">{company.name}</h4>
                    {getRiskIcon(company.riskLevel)}
                    <Badge variant={company.riskLevel === 'HIGH' ? 'destructive' : company.riskLevel === 'MEDIUM' ? 'secondary' : 'default'} size="sm">
                      {company.riskLevel} Risk
                    </Badge>
                  </div>
                  <span className={`text-xl font-bold ${getScoreColor(company.overallScore)}`}>
                    {company.overallScore}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-3">
                  <div>
                    <span className="text-sm text-muted-foreground">Environmental:</span>
                    <p className={`font-medium ${getScoreColor(company.environmental)}`}>{company.environmental}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Social:</span>
                    <p className={`font-medium ${getScoreColor(company.social)}`}>{company.social}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Governance:</span>
                    <p className={`font-medium ${getScoreColor(company.governance)}`}>{company.governance}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Carbon Footprint:</span>
                    <p className="font-medium">{company.carbonFootprint} tCO2e</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Recent Changes:</span>
                    <div className="flex flex-wrap gap-1">
                      {company.recentChanges.map((change, changeIndex) => (
                        <Badge key={changeIndex} variant="outline" size="sm">{change}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 text-xs text-muted-foreground">E</div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${company.environmental}%` }}
                    ></div>
                  </div>
                  <div className="w-16 text-xs text-muted-foreground">S</div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${company.social}%` }}
                    ></div>
                  </div>
                  <div className="w-16 text-xs text-muted-foreground">G</div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${company.governance}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ESG Alerts & Climate Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              ESG Risk Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {esgData.alerts.map(alert => (
                <div key={alert.id} className={`p-4 border-l-4 rounded-lg ${
                  alert.severity === 'HIGH' ? 'border-l-red-600 bg-destructive/5' :
                  alert.severity === 'MEDIUM' ? 'border-l-yellow-600 bg-warning/5' :
                  'border-l-green-600 bg-success/5'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{alert.title}</h4>
                        <Badge variant={alert.severity === 'HIGH' ? 'destructive' : alert.severity === 'MEDIUM' ? 'secondary' : 'default'} size="sm">
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-muted-foreground">Affected Companies:</span>
                          <p className="font-medium">{alert.affectedCompanies}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Financial Impact:</span>
                          <p className={`font-medium ${alert.financialImpact < 0 ? 'text-success' : 'text-destructive'}`}>
                            {formatCurrency(alert.financialImpact)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Climate Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Scope 1 Emissions:</span>
                  <p className="font-medium">{esgData.climateMetrics.scope1Emissions.toLocaleString()} tCO2e</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Scope 2 Emissions:</span>
                  <p className="font-medium">{esgData.climateMetrics.scope2Emissions.toLocaleString()} tCO2e</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Scope 3 Emissions:</span>
                  <p className="font-medium">{esgData.climateMetrics.scope3Emissions.toLocaleString()} tCO2e</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Carbon Intensity:</span>
                  <p className="font-medium">{esgData.climateMetrics.carbonIntensity} tCO2e/revenue</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Temperature Alignment:</span>
                  <p className={`font-medium ${esgData.climateMetrics.temperatureAlignment <= 2.0 ? 'text-success' : 'text-destructive'}`}>
                    {esgData.climateMetrics.temperatureAlignment}°C
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Physical Risk Exposure:</span>
                  <p className="font-medium">{Math.round(esgData.climateMetrics.physicalRiskExposure * 100)}%</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Transition Risk Exposure:</span>
                  <span className="font-medium">{Math.round(esgData.climateMetrics.transitionRiskExposure * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-600 h-2 rounded-full"
                    style={{ width: `${esgData.climateMetrics.transitionRiskExposure * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Benchmarks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            ESG Benchmarks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Industry Average</p>
              <p className="text-2xl font-bold text-muted-foreground">{esgData.benchmarks.industry}</p>
              <div className="mt-2">
                <Badge variant="outline" size="sm">
                  {esgData.overallScore.composite > esgData.benchmarks.industry ? '+' : ''}
                  {esgData.overallScore.composite - esgData.benchmarks.industry}
                </Badge>
              </div>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Peer Average</p>
              <p className="text-2xl font-bold text-primary">{esgData.benchmarks.peers}</p>
              <div className="mt-2">
                <Badge variant="outline" size="sm">
                  {esgData.overallScore.composite > esgData.benchmarks.peers ? '+' : ''}
                  {esgData.overallScore.composite - esgData.benchmarks.peers}
                </Badge>
              </div>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Best in Class</p>
              <p className="text-2xl font-bold text-success">{esgData.benchmarks.bestInClass}</p>
              <div className="mt-2">
                <Badge variant="outline" size="sm">
                  {esgData.overallScore.composite > esgData.benchmarks.bestInClass ? '+' : ''}
                  {esgData.overallScore.composite - esgData.benchmarks.bestInClass}
                </Badge>
              </div>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Market Average</p>
              <p className="text-2xl font-bold text-primary">{esgData.benchmarks.marketAverage}</p>
              <div className="mt-2">
                <Badge variant="outline" size="sm">
                  {esgData.overallScore.composite > esgData.benchmarks.marketAverage ? '+' : ''}
                  {esgData.overallScore.composite - esgData.benchmarks.marketAverage}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}