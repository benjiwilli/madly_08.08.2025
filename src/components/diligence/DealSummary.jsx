import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { Progress } from '../ui/Progress';
import { 
  Building2,
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  MapPin,
  Globe,
  Target,
  Briefcase,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Edit3
} from 'lucide-react';

const DEAL_STAGES = {
  sourcing: { label: 'Sourcing', color: 'bg-gray-100 text-gray-800', progress: 10 },
  screening: { label: 'Initial Screening', color: 'bg-blue-100 text-blue-800', progress: 25 },
  diligence: { label: 'Due Diligence', color: 'bg-yellow-100 text-yellow-800', progress: 50 },
  negotiation: { label: 'Negotiation', color: 'bg-orange-100 text-orange-800', progress: 75 },
  closing: { label: 'Closing', color: 'bg-green-100 text-green-800', progress: 90 },
  closed: { label: 'Closed', color: 'bg-green-200 text-green-900', progress: 100 }
};

const INDUSTRY_SECTORS = {
  technology: { label: 'Technology', color: 'bg-blue-50 border-blue-200' },
  healthcare: { label: 'Healthcare', color: 'bg-green-50 border-green-200' },
  financial: { label: 'Financial Services', color: 'bg-purple-50 border-purple-200' },
  manufacturing: { label: 'Manufacturing', color: 'bg-orange-50 border-orange-200' },
  retail: { label: 'Retail & Consumer', color: 'bg-pink-50 border-pink-200' },
  energy: { label: 'Energy', color: 'bg-yellow-50 border-yellow-200' }
};

export default function DealSummary({ dealId, onUpdate, readonly = false }) {
  const [dealData, setDealData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  const loadDealData = useCallback(() => {
    // Simulate loading deal data from API
    const sampleDeal = {
      id: dealId || 'DEAL-001',
      companyName: 'TechFlow Solutions',
      stage: 'diligence',
      targetValuation: 150000000,
      enterpriseValue: 175000000,
      ebitda: 18000000,
      revenue: 95000000,
      employees: 285,
      founded: 2018,
      location: 'Austin, TX',
      website: 'www.techflowsolutions.com',
      sector: 'technology',
      subsector: 'SaaS',
      businessModel: 'B2B SaaS Platform',
      description: 'Leading provider of workflow automation software for mid-market companies',
      keyMetrics: {
        revenueGrowth: 45,
        ebitdaMargin: 19,
        customerRetention: 92,
        arr: 89000000,
        netRevenueRetention: 118
      },
      dealTeam: {
        leadPartner: 'John Smith',
        dealManager: 'Sarah Johnson',
        analyst: 'Mike Chen',
        investmentCommittee: ['Robert Davis', 'Lisa Wilson', 'David Brown']
      },
      timeline: {
        loi: '2024-07-15',
        ddStart: '2024-07-22',
        ddEnd: '2024-08-30',
        closingTarget: '2024-09-15'
      },
      diligenceProgress: {
        financial: 75,
        legal: 60,
        commercial: 80,
        operational: 45,
        technical: 30
      },
      risks: {
        high: 2,
        medium: 5,
        low: 8
      },
      flags: ['customer-concentration', 'key-person-risk'],
      lastUpdated: '2024-08-05T14:30:00Z'
    };

    setDealData(sampleDeal);
    setLoading(false);
  }, [dealId]);

  useEffect(() => {
    loadDealData();
  }, [loadDealData]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getOverallProgress = () => {
    if (!dealData) return 0;
    const progress = dealData.diligenceProgress;
    const average = Object.values(progress).reduce((sum, val) => sum + val, 0) / Object.values(progress).length;
    return Math.round(average);
  };

  const getRiskSummary = () => {
    if (!dealData) return '';
    const { high, medium, low } = dealData.risks;
    return `${high + medium + low} total (${high} high, ${medium} medium, ${low} low)`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!dealData) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-gray-500">No deal data available</p>
        </CardContent>
      </Card>
    );
  }

  const stage = DEAL_STAGES[dealData.stage];
  const sector = INDUSTRY_SECTORS[dealData.sector];

  return (
    <div className="space-y-6">
      {/* Deal Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <Building2 className="h-6 w-6 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {dealData.companyName}
                </h1>
                {!readonly && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditMode(!editMode)}
                    aria-label={editMode ? "Close edit mode for deal summary" : "Edit deal summary"}
                    title={editMode ? "Close edit mode" : "Edit"}
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{editMode ? "Close edit mode" : "Edit"}</span>
                  </Button>
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-400">{dealData.description}</p>
              <div className="flex items-center space-x-4">
                <Badge className={stage.color}>{stage.label}</Badge>
                <Badge className={sector.color}>{sector.label}</Badge>
                <span className="text-sm text-gray-500">Deal ID: {dealData.id}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-gray-400">Target Valuation</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(dealData.targetValuation)}
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Revenue</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatCurrency(dealData.revenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">EBITDA</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatCurrency(dealData.ebitda)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Employees</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {dealData.employees.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Revenue Growth</p>
                <p className="text-lg font-bold text-orange-700 dark:text-orange-400">
                  {dealData.keyMetrics.revenueGrowth}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Briefcase className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">EBITDA Margin</p>
                <p className="text-lg font-bold text-red-600">
                  {dealData.keyMetrics.ebitdaMargin}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Company Information & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Founded</p>
                <p className="text-gray-900 dark:text-white">{dealData.founded}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Business Model</p>
                <p className="text-gray-900 dark:text-white">{dealData.businessModel}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Location</p>
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="text-gray-900 dark:text-white">{dealData.location}</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Website</p>
              <div className="flex items-center space-x-1">
                <Globe className="h-4 w-4 text-gray-500" />
                <a href={`https://${dealData.website}`} 
                   className="text-blue-600 hover:underline" 
                   target="_blank" 
                   rel="noopener noreferrer">
                  {dealData.website}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deal Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm">LOI Signed</span>
                </div>
                <span className="text-sm text-gray-600">{formatDate(dealData.timeline.loi)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Due Diligence Start</span>
                </div>
                <span className="text-sm text-gray-600">{formatDate(dealData.timeline.ddStart)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm">Due Diligence End</span>
                </div>
                <span className="text-sm text-gray-600">{formatDate(dealData.timeline.ddEnd)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Target Closing</span>
                </div>
                <span className="text-sm text-gray-600">{formatDate(dealData.timeline.closingTarget)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Due Diligence Progress */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Due Diligence Progress</CardTitle>
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-gray-400">Overall Progress</p>
              <p className="text-lg font-bold text-blue-600">{getOverallProgress()}%</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(dealData.diligenceProgress).map(([category, progress]) => (
            <div key={category} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium capitalize text-gray-700 dark:text-gray-300">
                  {category} Due Diligence
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Risk & Flags Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Risk Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {getRiskSummary()}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{dealData.risks.high}</p>
                <p className="text-xs text-gray-500">High Risk</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{dealData.risks.medium}</p>
                <p className="text-xs text-gray-500">Medium Risk</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{dealData.risks.low}</p>
                <p className="text-xs text-gray-500">Low Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deal Team</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Lead Partner</p>
              <p className="text-gray-900 dark:text-white">{dealData.dealTeam.leadPartner}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Deal Manager</p>
              <p className="text-gray-900 dark:text-white">{dealData.dealTeam.dealManager}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Analyst</p>
              <p className="text-gray-900 dark:text-white">{dealData.dealTeam.analyst}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
