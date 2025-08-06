import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Clock,
  CheckCircle,
  AlertTriangle,
  Star,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Target,
  Award,
  ThumbsUp,
  MessageSquare
} from 'lucide-react';

const PerformanceTracker = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('3months');
  const [selectedMetric, setSelectedMetric] = useState('overall');

  const [performanceData] = useState({
    summary: {
      totalProviders: 156,
      averagePerformance: 87.3,
      onTimeDelivery: 89.2,
      qualityScore: 91.4,
      responsiveness: 85.8,
      costEfficiency: 92.1
    },
    topPerformers: [
      {
        id: 1,
        name: 'Legal Partners LLC',
        category: 'Legal',
        score: 95.2,
        trend: 'up',
        change: 3.2,
        metrics: {
          onTime: 98,
          quality: 96,
          responsiveness: 94,
          cost: 93
        }
      },
      {
        id: 2,
        name: 'Tech Solutions Pro',
        category: 'IT Services',
        score: 93.8,
        trend: 'up',
        change: 1.8,
        metrics: {
          onTime: 94,
          quality: 96,
          responsiveness: 92,
          cost: 93
        }
      },
      {
        id: 3,
        name: 'Strategic Consulting Group',
        category: 'Consulting',
        score: 88.7,
        trend: 'down',
        change: -2.1,
        metrics: {
          onTime: 87,
          quality: 91,
          responsiveness: 86,
          cost: 91
        }
      }
    ],
    improvementNeeded: [
      {
        id: 4,
        name: 'Facilities Management Inc',
        category: 'Facilities',
        score: 78.9,
        trend: 'down',
        change: -4.3,
        issues: ['Late deliveries', 'Quality concerns', 'Poor communication'],
        lastReview: '2024-01-15'
      },
      {
        id: 5,
        name: 'Basic IT Support',
        category: 'IT Services',
        score: 76.2,
        trend: 'stable',
        change: 0.5,
        issues: ['Response time', 'Technical expertise'],
        lastReview: '2024-01-10'
      }
    ],
    recentReviews: [
      {
        id: 1,
        provider: 'Legal Partners LLC',
        reviewer: 'Sarah Johnson',
        rating: 5,
        comment: 'Exceptional service quality and timely delivery. Highly recommended.',
        date: '2024-01-20',
        project: 'M&A Documentation Review'
      },
      {
        id: 2,
        provider: 'Tech Solutions Pro',
        reviewer: 'Mike Davis',
        rating: 4,
        comment: 'Good technical expertise, but communication could be improved.',
        date: '2024-01-18',
        project: 'Cloud Migration'
      },
      {
        id: 3,
        provider: 'Strategic Consulting Group',
        reviewer: 'Lisa Wilson',
        rating: 3,
        comment: 'Delivered results but missed several deadlines.',
        date: '2024-01-15',
        project: 'Process Optimization'
      }
    ]
  });

  const timeRanges = [
    { value: '1month', label: 'Last Month' },
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '1year', label: 'Last Year' }
  ];

  const metrics = [
    { value: 'overall', label: 'Overall Performance' },
    { value: 'ontime', label: 'On-Time Delivery' },
    { value: 'quality', label: 'Quality Score' },
    { value: 'responsiveness', label: 'Responsiveness' },
    { value: 'cost', label: 'Cost Efficiency' }
  ];

  const PerformanceCard = ({ title, value, change, icon: Icon, trend }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-lg shadow-sm border border-border"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}%</p>
        </div>
        <Icon className="h-8 w-8 text-primary" />
      </div>
      <div className="mt-2 flex items-center">
        {trend === 'up' ? (
          <TrendingUp className="h-4 w-4 text-success mr-1" />
        ) : trend === 'down' ? (
          <TrendingDown className="h-4 w-4 text-destructive mr-1" />
        ) : (
          <RefreshCw className="h-4 w-4 text-muted-foreground mr-1" />
        )}
        <span className={`text-sm ${
          trend === 'up' ? 'text-success' : 
          trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
        }`}>
          {change > 0 ? '+' : ''}{change}% from last period
        </span>
      </div>
    </motion.div>
  );

  const ProviderPerformanceRow = ({ provider }) => (
    <div className="bg-white p-4 rounded-lg border border-border hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-medium text-foreground">{provider.name}</h4>
          <p className="text-sm text-muted-foreground">{provider.category}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-lg font-bold text-foreground">{provider.score}%</span>
          {provider.trend === 'up' ? (
            <TrendingUp className="h-4 w-4 text-success" />
          ) : provider.trend === 'down' ? (
            <TrendingDown className="h-4 w-4 text-destructive" />
          ) : (
            <RefreshCw className="h-4 w-4 text-muted-foreground" />
          )}
          <span className={`text-sm ${
            provider.trend === 'up' ? 'text-success' : 
            provider.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
          }`}>
            {provider.change > 0 ? '+' : ''}{provider.change}%
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-3">
        {Object.entries(provider.metrics).map(([key, value]) => (
          <div key={key} className="text-center">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${value}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground capitalize">{key}</p>
            <p className="text-sm font-medium">{value}%</p>
          </div>
        ))}
      </div>
    </div>
  );

  const ReviewCard = ({ review }) => (
    <div className="bg-white p-4 rounded-lg border border-border">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-medium text-foreground">{review.provider}</h4>
          <p className="text-sm text-muted-foreground">{review.project}</p>
        </div>
        <div className="flex items-center">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${
                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
      <p className="text-sm text-foreground mb-3">{review.comment}</p>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Reviewed by {review.reviewer}</span>
        <span>{review.date}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center space-x-4">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {timeRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
          <select
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {metrics.map(metric => (
              <option key={metric.value} value={metric.value}>
                {metric.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <button className="inline-flex items-center px-3 py-2 border border-border rounded-lg text-sm font-medium text-foreground bg-white hover:bg-muted/50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-3 py-2 border border-border rounded-lg text-sm font-medium text-foreground bg-white hover:bg-muted/50">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <PerformanceCard
          title="Overall Performance"
          value={performanceData.summary.averagePerformance}
          change={2.3}
          icon={Target}
          trend="up"
        />
        <PerformanceCard
          title="On-Time Delivery"
          value={performanceData.summary.onTimeDelivery}
          change={1.8}
          icon={Clock}
          trend="up"
        />
        <PerformanceCard
          title="Quality Score"
          value={performanceData.summary.qualityScore}
          change={0.9}
          icon={Award}
          trend="up"
        />
        <PerformanceCard
          title="Responsiveness"
          value={performanceData.summary.responsiveness}
          change={-1.2}
          icon={MessageSquare}
          trend="down"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <Award className="h-5 w-5 text-success mr-2" />
              Top Performers
            </h3>
            <button className="text-primary hover:text-primary text-sm font-medium">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {performanceData.topPerformers.map((provider) => (
              <ProviderPerformanceRow key={provider.id} provider={provider} />
            ))}
          </div>
        </div>

        {/* Improvement Needed */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <AlertTriangle className="h-5 w-5 text-warning mr-2" />
              Needs Improvement
            </h3>
            <button className="text-primary hover:text-primary text-sm font-medium">
              Take Action
            </button>
          </div>
          <div className="space-y-4">
            {performanceData.improvementNeeded.map((provider) => (
              <div key={provider.id} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-foreground">{provider.name}</h4>
                    <p className="text-sm text-muted-foreground">{provider.category}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-orange-700">{provider.score}%</span>
                    <div className="flex items-center">
                      <TrendingDown className="h-4 w-4 text-destructive mr-1" />
                      <span className="text-sm text-destructive">{provider.change}%</span>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <p className="text-sm text-muted-foreground mb-1">Key Issues:</p>
                  <div className="flex flex-wrap gap-1">
                    {provider.issues.map((issue, index) => (
                      <span key={index} className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-md">
                        {issue}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Last review: {provider.lastReview}</span>
                  <button className="text-warning hover:text-orange-700 text-sm font-medium">
                    Schedule Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reviews */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <ThumbsUp className="h-5 w-5 text-primary mr-2" />
            Recent Reviews
          </h3>
          <button className="text-primary hover:text-primary text-sm font-medium">
            Add Review
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {performanceData.recentReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>

      {/* Performance Trends Chart Placeholder */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 text-primary mr-2" />
          Performance Trends
        </h3>
        <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-muted-foreground">Performance trend chart would be rendered here</p>
            <p className="text-sm text-gray-400">Integration with charting library needed</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceTracker;