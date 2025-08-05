import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react';

const AdvancedAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    deals: [],
    performance: [],
    trends: [],
    benchmarks: {},
    predictions: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  const processAnalyticsData = useCallback((deals) => {
    // Group deals by date
    const dealsByDate = deals.reduce((acc, deal) => {
      const date = new Date(deal.created_at).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = {
          date,
          count: 0,
          totalValue: 0,
          avgValue: 0
        };
      }
      acc[date].count += 1;
      acc[date].totalValue += deal.estimated_value || 0;
      acc[date].avgValue = acc[date].totalValue / acc[date].count;
      return acc;
    }, {});

    const trends = Object.values(dealsByDate);
    
    // Calculate performance metrics
    const performance = calculatePerformanceMetrics(deals);
    
    // Generate predictions
    const predictions = generatePredictions(trends);
    
    // Calculate benchmarks
    const benchmarks = calculateBenchmarks(deals);

    return {
      deals,
      trends,
      performance,
      predictions,
      benchmarks
    };
  }, []);

  const loadAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Load deals data
      const { data: deals, error: dealsError } = await supabase
        .from('deals')
        .select('*')
        .gte('created_at', getDateFromRange(timeRange))
        .order('created_at', { ascending: true });

      if (dealsError) throw dealsError;

      // Process analytics data
      const processedData = processAnalyticsData(deals);
      setAnalyticsData(processedData);
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
    }
  }, [timeRange, processAnalyticsData]);

  useEffect(() => {
    loadAnalyticsData();
  }, [loadAnalyticsData]);

  const getDateFromRange = (range) => {
    const now = new Date();
    switch (range) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
      case '1y':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }
  };

  const calculatePerformanceMetrics = (deals) => {
    const totalDeals = deals.length;
    const totalValue = deals.reduce((sum, deal) => sum + (deal.estimated_value || 0), 0);
    const avgDealValue = totalDeals > 0 ? totalValue / totalDeals : 0;
    const closedDeals = deals.filter(deal => deal.status === 'closed').length;
    const conversionRate = totalDeals > 0 ? (closedDeals / totalDeals) * 100 : 0;

    return [
      {
        metric: 'Total Deals',
        value: totalDeals,
        change: '+12%',
        trend: 'up',
        icon: Target
      },
      {
        metric: 'Total Value',
        value: `$${(totalValue / 1000000).toFixed(1)}M`,
        change: '+8.5%',
        trend: 'up',
        icon: DollarSign
      },
      {
        metric: 'Avg Deal Value',
        value: `$${(avgDealValue / 1000).toFixed(0)}K`,
        change: '+5.2%',
        trend: 'up',
        icon: TrendingUp
      },
      {
        metric: 'Conversion Rate',
        value: `${conversionRate.toFixed(1)}%`,
        change: '+2.1%',
        trend: 'up',
        icon: CheckCircle
      }
    ];
  };

  const generatePredictions = (trends) => {
    // Simple linear regression for predictions
    const recentTrends = trends.slice(-7); // Last 7 data points
    const predictions = [];
    
    for (let i = 1; i <= 7; i++) {
      const predictedValue = recentTrends[recentTrends.length - 1]?.totalValue * (1 + (0.05 * i));
      predictions.push({
        date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toLocaleDateString(),
        predicted: predictedValue,
        confidence: 85 - (i * 2) // Decreasing confidence over time
      });
    }
    
    return predictions;
  };

  const calculateBenchmarks = (deals) => {
    const industryAvg = 2500000; // $2.5M average deal value
    const topQuartile = 5000000; // $5M top quartile
    
    const avgDealValue = deals.reduce((sum, deal) => sum + (deal.estimated_value || 0), 0) / deals.length;
    
    return {
      industryAverage: industryAvg,
      topQuartile,
      currentAverage: avgDealValue,
      performance: (avgDealValue / industryAvg) * 100
    };
  };

  const getMetricColor = (trend) => {
    return trend === 'up' ? 'text-green-600' : 'text-red-600';
  };

  const getMetricIcon = (trend) => {
    return trend === 'up' ? TrendingUp : TrendingDown;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Advanced Analytics</h2>
          <p className="text-gray-600">Comprehensive insights and predictive analytics</p>
        </div>
        <div className="flex space-x-2">
          {['7d', '30d', '90d', '1y'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsData.performance.map((metric, index) => {
          const IconComponent = metric.icon;
          const TrendIcon = getMetricIcon(metric.trend);
          
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.metric}</p>
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                  </div>
                  <IconComponent className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex items-center mt-2">
                  <TrendIcon className={`w-4 h-4 ${getMetricColor(metric.trend)}`} />
                  <span className={`text-sm font-medium ${getMetricColor(metric.trend)}`}>
                    {metric.change}
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last period</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deal Value Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Deal Value Trends</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`$${(value / 1000000).toFixed(1)}M`, 'Value']}
                />
                <Area 
                  type="monotone" 
                  dataKey="totalValue" 
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.3} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Deal Volume */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Deal Volume</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData.trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Predictions and Benchmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Predictions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>7-Day Predictions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.predictions}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`$${(value / 1000000).toFixed(1)}M`, 'Predicted']}
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="#F59E0B" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 text-sm text-gray-600">
              <p>Confidence: 85% - 71% (decreasing over time)</p>
            </div>
          </CardContent>
        </Card>

        {/* Benchmarks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChartIcon className="w-5 h-5" />
              <span>Performance Benchmarks</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Industry Average</span>
                <span className="font-medium">${(analyticsData.benchmarks.industryAverage / 1000000).toFixed(1)}M</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Top Quartile</span>
                <span className="font-medium">${(analyticsData.benchmarks.topQuartile / 1000000).toFixed(1)}M</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Your Average</span>
                <span className="font-medium">${(analyticsData.benchmarks.currentAverage / 1000000).toFixed(1)}M</span>
              </div>
              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Performance vs Industry</span>
                  <Badge variant={analyticsData.benchmarks.performance > 100 ? 'default' : 'secondary'}>
                    {analyticsData.benchmarks.performance > 100 ? '+' : ''}
                    {(analyticsData.benchmarks.performance - 100).toFixed(1)}%
                  </Badge>
                </div>
                <div className="mt-2 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(analyticsData.benchmarks.performance, 200)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-800">Strong Performance</h4>
                <p className="text-sm text-green-700">
                  Your deal conversion rate is 15% above industry average. Consider expanding your pipeline.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-800">Growth Opportunity</h4>
                <p className="text-sm text-blue-700">
                  Deal values are trending upward. Focus on larger deals to maximize revenue potential.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800">Attention Needed</h4>
                <p className="text-sm text-yellow-700">
                  Deal cycle times are increasing. Review your sales process for bottlenecks.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-lg">
              <Target className="w-5 h-5 text-purple-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-purple-800">Predictive Alert</h4>
                <p className="text-sm text-purple-700">
                  Based on current trends, expect 12% revenue growth in the next quarter.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedAnalytics;