/**
 * MadLab Medispa Operations Dashboard
 * Phase 5: Comprehensive operational performance monitoring and analytics
 * Created: 2025-08-05
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { Progress } from '../ui/Progress';
import MedispaOperationalAnalytics from '../../services/medispa/operationalAnalytics';

const OperationsDashboard = ({ companyId = null }) => {
  const [analyticsService] = useState(() => new MedispaOperationalAnalytics());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState(companyId);
  
  // Analytics data states
  const [operationalData, setOperationalData] = useState(null);
  const [timeRange, setTimeRange] = useState('ttm'); // ttm, ytd, quarterly

  // Sample data for demonstration
  const [sampleData] = useState({
    companyId: 'sample-ops-001',
    companyName: 'Beverly Hills Aesthetics Group',
    analysisDate: new Date().toISOString(),
    timeRange: 'ttm',
    
    performanceMetrics: {
      totalRevenue: 6100000,
      revenuePerPatient: 2178,
      averageTicketSize: 485,
      totalPatients: 2800,
      newPatientRate: 0.28,
      patientRetentionRate: 0.82,
      repeatVisitRate: 0.65,
      totalTreatments: 6840,
      treatmentsPerPatient: 2.44,
      providerUtilization: 0.75,
      treatmentRoomUtilization: 0.68,
      revenueGrowth: 0.17,
      patientGrowth: 0.14,
      treatmentGrowth: 0.21,
      patientSatisfactionScore: 4.6,
      sameStoreSalesGrowth: 0.123
    },
    
    treatmentAnalysis: {
      injectables: {
        services: 8,
        totalRevenue: 2745000,
        totalTreatments: 3078,
        averagePrice: 892,
        revenueShare: 0.45,
        growthRate: 0.15,
        profitMargin: 0.78,
        seasonalityFactor: 0.08
      },
      laser_treatments: {
        services: 6,
        totalRevenue: 1525000,
        totalTreatments: 1708,
        averagePrice: 893,
        revenueShare: 0.25,
        growthRate: 0.12,
        profitMargin: 0.65,
        seasonalityFactor: 0.12
      },
      body_contouring: {
        services: 4,
        totalRevenue: 1220000,
        totalTreatments: 684,
        averagePrice: 1784,
        revenueShare: 0.20,
        growthRate: 0.08,
        profitMargin: 0.60,
        seasonalityFactor: 0.18
      },
      skincare_facial: {
        services: 5,
        totalRevenue: 610000,
        totalTreatments: 1370,
        averagePrice: 445,
        revenueShare: 0.10,
        growthRate: 0.06,
        profitMargin: 0.55,
        seasonalityFactor: 0.05
      }
    },
    
    patientLifecycle: {
      newPatientsPerMonth: 65,
      patientAcquisitionCost: 185,
      averageVisitsPerPatient: 2.44,
      visitFrequency: 0.85,
      retentionRateByMonth: [
        { month: 'Jan', retentionRate: 0.83 },
        { month: 'Feb', retentionRate: 0.81 },
        { month: 'Mar', retentionRate: 0.84 },
        { month: 'Apr', retentionRate: 0.82 },
        { month: 'May', retentionRate: 0.86 },
        { month: 'Jun', retentionRate: 0.85 }
      ],
      churnRate: 0.18,
      patientLifetimeValue: 4850,
      revenuePerPatient: 2178,
      upsellRate: 0.35,
      crossSellRate: 0.42
    },
    
    benchmarking: {
      revenueBenchmarks: {
        revenuePerPatient: {
          company: 2178,
          industryMedian: 2000,
          industryTop25: 2400,
          percentile: 60
        }
      },
      patientBenchmarks: {
        retentionRate: {
          company: 0.82,
          industryMedian: 0.78,
          industryTop25: 0.84,
          percentile: 75
        },
        treatmentsPerPatient: {
          company: 2.44,
          industryMedian: 2.3,
          industryTop25: 2.7,
          percentile: 55
        }
      },
      productivityBenchmarks: {
        providerUtilization: {
          company: 0.75,
          industryMedian: 0.75,
          industryTop25: 0.81,
          percentile: 50
        },
        treatmentRoomUtilization: {
          company: 0.68,
          industryMedian: 0.71,
          industryTop25: 0.77,
          percentile: 40
        }
      },
      overallScore: 58,
      industryRanking: 'Above Median'
    },
    
    improvementOpportunities: [
      {
        category: 'Operational Efficiency',
        opportunity: 'Optimize treatment room utilization',
        currentValue: 0.68,
        targetValue: 0.77,
        potentialImpact: 395000,
        actionItems: [
          'Optimize scheduling algorithms',
          'Reduce treatment room turnover time',
          'Implement flexible room configurations',
          'Extend operating hours during peak demand'
        ],
        timeframe: '2-4 months',
        priority: 'High'
      },
      {
        category: 'Revenue Optimization',
        opportunity: 'Increase treatment frequency per patient',
        currentValue: 2.44,
        targetValue: 2.7,
        potentialImpact: 285000,
        actionItems: [
          'Develop treatment packages and series',
          'Implement follow-up protocols',
          'Enhance patient education programs',
          'Create maintenance treatment schedules'
        ],
        timeframe: '3-6 months',
        priority: 'High'
      },
      {
        category: 'Provider Productivity',
        opportunity: 'Enhance provider utilization',
        currentValue: 0.75,
        targetValue: 0.81,
        potentialImpact: 225000,
        actionItems: [
          'Optimize provider scheduling',
          'Cross-train providers in multiple services',
          'Implement performance incentive programs',
          'Reduce administrative tasks for providers'
        ],
        timeframe: '3-6 months',
        priority: 'Medium'
      }
    ]
  });

  // Load initial data
  useEffect(() => {
    if (selectedCompanyId) {
      loadOperationalData();
    }
  }, [selectedCompanyId, timeRange]);

  const loadOperationalData = useCallback(async () => {
    if (!selectedCompanyId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // For demonstration, use sample data
      // In production, this would call the actual service
      // const data = await analyticsService.getOperationalPerformance(selectedCompanyId, { timeRange });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setOperationalData(sampleData);
    } catch (err) {
      setError(err.message);
      console.error('Operational data loading failed:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCompanyId, timeRange, analyticsService]);

  const handleRefresh = () => {
    loadOperationalData();
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value, decimals = 1) => {
    if (value === null || value === undefined) return 'N/A';
    return `${(value * 100).toFixed(decimals)}%`;
  };

  const formatNumber = (value, decimals = 1) => {
    if (!value) return 'N/A';
    return Number(value).toLocaleString('en-US', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  const getPerformanceColor = (value, benchmark) => {
    if (!benchmark) return 'text-gray-900 dark:text-white';
    
    if (value >= benchmark.industryTop25) return 'text-success';
    if (value >= benchmark.industryMedian) return 'text-primary';
    return 'text-orange-600';
  };

  const getBenchmarkBadgeColor = (percentile) => {
    if (percentile >= 75) return 'bg-green-100 text-green-800';
    if (percentile >= 50) return 'bg-blue-100 text-blue-800';
    if (percentile >= 25) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner />
        <span className="ml-2">Loading operational analytics...</span>
      </div>
    );
  }

  if (!selectedCompanyId) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Select a Medispa Company
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Choose a company to view operational performance analytics
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Operations Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Comprehensive operational performance monitoring and benchmarking
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border rounded-md text-sm"
          >
            <option value="ttm">TTM</option>
            <option value="ytd">YTD</option>
            <option value="quarterly">Quarterly</option>
          </select>
          <Button onClick={handleRefresh} disabled={loading}>
            Refresh Data
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Performance Overview Cards */}
      {operationalData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(operationalData.performanceMetrics.totalRevenue)}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Total Revenue</p>
                <div className="flex items-center mt-2">
                  <span className="text-success text-sm font-medium">
                    {formatPercentage(operationalData.performanceMetrics.revenueGrowth)} growth
                  </span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-success">
                  {operationalData.performanceMetrics.totalPatients.toLocaleString()}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Total Patients</p>
                <div className="flex items-center mt-2">
                  <span className="text-success text-sm font-medium">
                    {formatPercentage(operationalData.performanceMetrics.patientGrowth)} growth
                  </span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(operationalData.performanceMetrics.revenuePerPatient)}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Revenue per Patient</p>
                <div className="flex items-center mt-2">
                  <Badge className={getBenchmarkBadgeColor(operationalData.benchmarking.revenueBenchmarks.revenuePerPatient.percentile)}>
                    {operationalData.benchmarking.revenueBenchmarks.revenuePerPatient.percentile}th percentile
                  </Badge>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-orange-600">
                  {formatPercentage(operationalData.performanceMetrics.patientRetentionRate)}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Patient Retention</p>
                <div className="flex items-center mt-2">
                  <Badge className={getBenchmarkBadgeColor(operationalData.benchmarking.patientBenchmarks.retentionRate.percentile)}>
                    {operationalData.benchmarking.patientBenchmarks.retentionRate.percentile}th percentile
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Operations Analytics Tabs */}
          <Tabs defaultValue="performance" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="treatments">Treatments</TabsTrigger>
              <TabsTrigger value="patients">Patients</TabsTrigger>
              <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
              <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
            </TabsList>

            {/* Performance Tab */}
            <TabsContent value="performance" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Key Metrics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Key Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Average Ticket Size:</span>
                      <span className="font-semibold">{formatCurrency(operationalData.performanceMetrics.averageTicketSize)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Treatments per Patient:</span>
                      <span className="font-semibold">{formatNumber(operationalData.performanceMetrics.treatmentsPerPatient, 2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Total Treatments:</span>
                      <span className="font-semibold">{operationalData.performanceMetrics.totalTreatments.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Patient Satisfaction:</span>
                      <span className="font-semibold">{formatNumber(operationalData.performanceMetrics.patientSatisfactionScore, 1)} / 5.0</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Same-Store Sales Growth:</span>
                      <span className="font-semibold text-success">{formatPercentage(operationalData.performanceMetrics.sameStoreSalesGrowth)}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Utilization Metrics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Utilization Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600 dark:text-gray-400">Provider Utilization:</span>
                        <span className="font-semibold">{formatPercentage(operationalData.performanceMetrics.providerUtilization)}</span>
                      </div>
                      <Progress value={operationalData.performanceMetrics.providerUtilization * 100} className="w-full" />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600 dark:text-gray-400">Treatment Room Utilization:</span>
                        <span className="font-semibold">{formatPercentage(operationalData.performanceMetrics.treatmentRoomUtilization)}</span>
                      </div>
                      <Progress value={operationalData.performanceMetrics.treatmentRoomUtilization * 100} className="w-full" />
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">New Patient Rate:</span>
                        <span className="font-semibold">{formatPercentage(operationalData.performanceMetrics.newPatientRate)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-gray-600 dark:text-gray-400">Repeat Visit Rate:</span>
                        <span className="font-semibold">{formatPercentage(operationalData.performanceMetrics.repeatVisitRate)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Growth Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Growth Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-success">
                        {formatPercentage(operationalData.performanceMetrics.revenueGrowth)}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Revenue Growth</p>
                      <div className="text-xs text-gray-500 mt-1">vs prior period</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">
                        {formatPercentage(operationalData.performanceMetrics.patientGrowth)}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Patient Growth</p>
                      <div className="text-xs text-gray-500 mt-1">new patient acquisition</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">
                        {formatPercentage(operationalData.performanceMetrics.treatmentGrowth)}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Treatment Volume Growth</p>
                      <div className="text-xs text-gray-500 mt-1">total treatments performed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Treatments Tab */}
            <TabsContent value="treatments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Treatment Category Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {Object.entries(operationalData.treatmentAnalysis).map(([category, data]) => (
                      <div key={category} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-lg capitalize">
                            {category.replace(/_/g, ' ')}
                          </h4>
                          <Badge variant="outline" className="text-lg">
                            {formatPercentage(data.revenueShare)} of revenue
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-primary">
                              {formatCurrency(data.totalRevenue)}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">Total Revenue</p>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-success">
                              {data.totalTreatments.toLocaleString()}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">Total Treatments</p>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">
                              {formatCurrency(data.averagePrice)}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">Average Price</p>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600">
                              {formatPercentage(data.profitMargin)}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">Profit Margin</p>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Services Offered:</span>
                            <span className="font-medium">{data.services}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm mt-1">
                            <span className="text-gray-600 dark:text-gray-400">Growth Rate:</span>
                            <span className="font-medium text-success">{formatPercentage(data.growthRate)}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm mt-1">
                            <span className="text-gray-600 dark:text-gray-400">Seasonality Factor:</span>
                            <span className="font-medium">{formatPercentage(data.seasonalityFactor)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Patients Tab */}
            <TabsContent value="patients" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Patient Acquisition */}
                <Card>
                  <CardHeader>
                    <CardTitle>Patient Acquisition</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">New Patients/Month:</span>
                      <span className="font-semibold">{operationalData.patientLifecycle.newPatientsPerMonth}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Acquisition Cost:</span>
                      <span className="font-semibold">{formatCurrency(operationalData.patientLifecycle.patientAcquisitionCost)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Lifetime Value:</span>
                      <span className="font-semibold text-success">{formatCurrency(operationalData.patientLifecycle.patientLifetimeValue)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">LTV/CAC Ratio:</span>
                      <span className="font-semibold text-primary">
                        {formatNumber(operationalData.patientLifecycle.patientLifetimeValue / operationalData.patientLifecycle.patientAcquisitionCost, 1)}x
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Patient Engagement */}
                <Card>
                  <CardHeader>
                    <CardTitle>Patient Engagement</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Avg Visits/Patient:</span>
                      <span className="font-semibold">{formatNumber(operationalData.patientLifecycle.averageVisitsPerPatient, 2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Visit Frequency:</span>
                      <span className="font-semibold">{formatNumber(operationalData.patientLifecycle.visitFrequency, 2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Upsell Rate:</span>
                      <span className="font-semibold">{formatPercentage(operationalData.patientLifecycle.upsellRate)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Cross-sell Rate:</span>
                      <span className="font-semibold">{formatPercentage(operationalData.patientLifecycle.crossSellRate)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Retention Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Patient Retention by Month</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {operationalData.patientLifecycle.retentionRateByMonth.map((month, index) => (
                      <div key={index} className="text-center">
                        <div className="text-xl font-bold text-primary">
                          {formatPercentage(month.retentionRate)}
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">{month.month}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Overall Retention Rate:</span>
                      <span className="font-semibold text-success">
                        {formatPercentage(operationalData.performanceMetrics.patientRetentionRate)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-gray-600 dark:text-gray-400">Churn Rate:</span>
                      <span className="font-semibold text-destructive">
                        {formatPercentage(operationalData.patientLifecycle.churnRate)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Benchmarks Tab */}
            <TabsContent value="benchmarks" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Industry Benchmarking</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">Overall Performance Score</h3>
                      <Badge className={getBenchmarkBadgeColor(operationalData.benchmarking.overallScore)}>
                        {operationalData.benchmarking.industryRanking}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <Progress value={operationalData.benchmarking.overallScore} className="w-full" />
                      </div>
                      <span className="font-semibold text-2xl">{operationalData.benchmarking.overallScore}/100</span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Revenue Benchmarks */}
                    <div>
                      <h4 className="font-semibold mb-3">Revenue Benchmarks</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <span className="font-medium">Revenue per Patient</span>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              Company: {formatCurrency(operationalData.benchmarking.revenueBenchmarks.revenuePerPatient.company)}
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getBenchmarkBadgeColor(operationalData.benchmarking.revenueBenchmarks.revenuePerPatient.percentile)}>
                              {operationalData.benchmarking.revenueBenchmarks.revenuePerPatient.percentile}th percentile
                            </Badge>
                            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              Industry median: {formatCurrency(operationalData.benchmarking.revenueBenchmarks.revenuePerPatient.industryMedian)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Patient Benchmarks */}
                    <div>
                      <h4 className="font-semibold mb-3">Patient Benchmarks</h4>
                      <div className="space-y-3">
                        {Object.entries(operationalData.benchmarking.patientBenchmarks).map(([metric, benchmark]) => (
                          <div key={metric} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <span className="font-medium capitalize">{metric.replace(/([A-Z])/g, ' $1').trim()}</span>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                Company: {metric.includes('Rate') ? formatPercentage(benchmark.company) : formatNumber(benchmark.company, 2)}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge className={getBenchmarkBadgeColor(benchmark.percentile)}>
                                {benchmark.percentile}th percentile
                              </Badge>
                              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Industry median: {metric.includes('Rate') ? formatPercentage(benchmark.industryMedian) : formatNumber(benchmark.industryMedian, 2)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Productivity Benchmarks */}
                    <div>
                      <h4 className="font-semibold mb-3">Productivity Benchmarks</h4>
                      <div className="space-y-3">
                        {Object.entries(operationalData.benchmarking.productivityBenchmarks).map(([metric, benchmark]) => (
                          <div key={metric} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <span className="font-medium capitalize">{metric.replace(/([A-Z])/g, ' $1').trim()}</span>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                Company: {formatPercentage(benchmark.company)}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge className={getBenchmarkBadgeColor(benchmark.percentile)}>
                                {benchmark.percentile}th percentile
                              </Badge>
                              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Industry median: {formatPercentage(benchmark.industryMedian)}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                Top 25%: {formatPercentage(benchmark.industryTop25)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Opportunities Tab */}
            <TabsContent value="opportunities" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Improvement Opportunities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {operationalData.improvementOpportunities.map((opportunity, index) => (
                      <div key={index} className="border rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <h4 className="font-semibold text-lg">{opportunity.opportunity}</h4>
                            <Badge className={getPriorityColor(opportunity.priority)}>
                              {opportunity.priority} Priority
                            </Badge>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-success">
                              {formatCurrency(opportunity.potentialImpact)}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              Potential Annual Impact
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">Current Performance:</span>
                            <div className="font-semibold">
                              {typeof opportunity.currentValue === 'number' && opportunity.currentValue < 1 
                                ? formatPercentage(opportunity.currentValue)
                                : formatNumber(opportunity.currentValue, 2)
                              }
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">Target Performance:</span>
                            <div className="font-semibold text-success">
                              {typeof opportunity.targetValue === 'number' && opportunity.targetValue < 1 
                                ? formatPercentage(opportunity.targetValue)
                                : formatNumber(opportunity.targetValue, 2)
                              }
                            </div>
                          </div>
                        </div>

                        <div className="mb-4">
                          <span className="text-gray-600 dark:text-gray-400 text-sm mb-2 block">Action Items:</span>
                          <ul className="space-y-1">
                            {opportunity.actionItems.map((item, itemIndex) => (
                              <li key={itemIndex} className="flex items-start space-x-2 text-sm">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">Category:</span>
                            <span className="font-medium ml-2">{opportunity.category}</span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400 text-sm">Timeframe:</span>
                            <span className="font-medium ml-2">{opportunity.timeframe}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default OperationsDashboard;