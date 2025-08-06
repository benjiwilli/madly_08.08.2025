import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Plus,
  Edit,
  Eye,
  Calendar,
  User,
  FileText,
  BarChart3,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  Award,
  Target,
  Clock,
  Download,
  Filter,
  Search
} from 'lucide-react';

const QualityAssessment = () => {
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('6months');
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [assessmentData] = useState({
    overallScore: 4.2,
    totalAssessments: 156,
    completedThisMonth: 12,
    pendingReviews: 8,
    categories: [
      {
        name: 'Quality of Work',
        score: 4.3,
        weight: 30,
        trend: 'up',
        change: 0.2
      },
      {
        name: 'Timeliness',
        score: 4.1,
        weight: 25,
        trend: 'up',
        change: 0.1
      },
      {
        name: 'Communication',
        score: 4.0,
        weight: 20,
        trend: 'down',
        change: -0.1
      },
      {
        name: 'Cost Effectiveness',
        score: 4.4,
        weight: 15,
        trend: 'up',
        change: 0.3
      },
      {
        name: 'Innovation',
        score: 3.9,
        weight: 10,
        trend: 'stable',
        change: 0.0
      }
    ],
    recentAssessments: [
      {
        id: 1,
        provider: 'Legal Partners LLC',
        category: 'Legal Services',
        project: 'M&A Due Diligence',
        assessor: 'Sarah Johnson',
        date: '2024-01-20',
        overallScore: 4.8,
        scores: {
          quality: 5,
          timeliness: 4,
          communication: 5,
          cost: 5,
          innovation: 4
        },
        comments: 'Exceptional work quality and attention to detail. Delivered ahead of schedule.',
        status: 'Completed'
      },
      {
        id: 2,
        provider: 'Tech Solutions Pro',
        category: 'IT Services',
        project: 'Cloud Migration',
        assessor: 'Mike Davis',
        date: '2024-01-18',
        overallScore: 4.2,
        scores: {
          quality: 4,
          timeliness: 4,
          communication: 4,
          cost: 4,
          innovation: 5
        },
        comments: 'Good technical execution but communication could be improved.',
        status: 'Completed'
      },
      {
        id: 3,
        provider: 'Strategic Consulting Group',
        category: 'Consulting',
        project: 'Process Optimization',
        assessor: 'Lisa Wilson',
        date: '2024-01-15',
        overallScore: 3.6,
        scores: {
          quality: 4,
          timeliness: 3,
          communication: 3,
          cost: 4,
          innovation: 4
        },
        comments: 'Delivered good results but missed several deadlines. Need better project management.',
        status: 'Completed'
      }
    ],
    topPerformers: [
      {
        name: 'Legal Partners LLC',
        category: 'Legal Services',
        score: 4.8,
        assessments: 12,
        trend: 'up',
        change: 0.3
      },
      {
        name: 'Financial Advisory Group',
        category: 'Finance',
        score: 4.6,
        assessments: 8,
        trend: 'up',
        change: 0.2
      },
      {
        name: 'Tech Solutions Pro',
        category: 'IT Services',
        score: 4.4,
        assessments: 15,
        trend: 'stable',
        change: 0.0
      }
    ],
    improvementAreas: [
      {
        name: 'Facilities Management Inc',
        category: 'Facilities',
        score: 3.2,
        assessments: 6,
        trend: 'down',
        change: -0.4,
        issues: ['Timeliness', 'Communication']
      },
      {
        name: 'Basic IT Support',
        category: 'IT Services',
        score: 3.4,
        assessments: 5,
        trend: 'down',
        change: -0.2,
        issues: ['Quality', 'Innovation']
      }
    ]
  });

  const providers = ['all', 'Legal Partners LLC', 'Tech Solutions Pro', 'Strategic Consulting Group', 'Facilities Management Inc'];
  const categories = ['all', 'Legal Services', 'IT Services', 'Consulting', 'Facilities', 'Finance'];
  const timeRanges = [
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '12months', label: 'Last 12 Months' }
  ];

  const getScoreColor = (score) => {
    if (score >= 4.5) return 'text-success';
    if (score >= 4.0) return 'text-warning';
    if (score >= 3.5) return 'text-warning';
    return 'text-destructive';
  };

  const getScoreBgColor = (score) => {
    if (score >= 4.5) return 'bg-success/10';
    if (score >= 4.0) return 'bg-warning/10';
    if (score >= 3.5) return 'bg-orange-100';
    return 'bg-destructive/10';
  };

  const StarRating = ({ rating, size = 'sm' }) => {
    const starSize = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';
    
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
        <span className={`ml-1 ${size === 'lg' ? 'text-lg' : 'text-sm'} font-medium text-muted-foreground`}>
          {rating.toFixed(1)}
        </span>
      </div>
    );
  };

  const CategoryScoreCard = ({ category }) => (
    <div className="bg-white p-4 rounded-lg border border-border">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-medium text-foreground">{category.name}</h4>
          <p className="text-sm text-muted-foreground">{category.weight}% weight</p>
        </div>
        <div className="text-right">
          <StarRating rating={category.score} />
          <div className="flex items-center mt-1">
            {category.trend === 'up' ? (
              <TrendingUp className="h-3 w-3 text-success mr-1" />
            ) : category.trend === 'down' ? (
              <TrendingDown className="h-3 w-3 text-destructive mr-1" />
            ) : (
              <div className="w-3 h-3 bg-gray-400 rounded-full mr-1" />
            )}
            <span className={`text-xs ${
              category.trend === 'up' ? 'text-success' :
              category.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
            }`}>
              {category.change > 0 ? '+' : ''}{category.change}
            </span>
          </div>
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full"
          style={{ width: `${(category.score / 5) * 100}%` }}
        />
      </div>
    </div>
  );

  const AssessmentCard = ({ assessment }) => (
    <div className="bg-white p-6 rounded-lg border border-border hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-foreground">{assessment.project}</h3>
          <p className="text-sm text-muted-foreground">{assessment.provider}</p>
          <p className="text-xs text-muted-foreground">{assessment.category}</p>
        </div>
        <div className="text-right">
          <StarRating rating={assessment.overallScore} size="lg" />
          <p className="text-xs text-muted-foreground mt-1">Overall Score</p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 mb-4">
        {Object.entries(assessment.scores).map(([key, score]) => (
          <div key={key} className="text-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getScoreBgColor(score)} ${getScoreColor(score)} mx-auto`}>
              {score}
            </div>
            <p className="text-xs text-muted-foreground mt-1 capitalize">{key}</p>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <p className="text-sm text-foreground">{assessment.comments}</p>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center">
          <User className="h-4 w-4 mr-1" />
          <span>{assessment.assessor}</span>
        </div>
        <div className="flex items-center">
          <Calendar className="h-4 w-4 mr-1" />
          <span>{assessment.date}</span>
        </div>
      </div>
    </div>
  );

  const PerformerCard = ({ performer, type = 'top' }) => (
    <div className={`p-4 rounded-lg border ${
      type === 'top' ? 'bg-success/5 border-success/20' : 'bg-destructive/5 border-destructive/20'
    }`}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h4 className="font-medium text-foreground">{performer.name}</h4>
          <p className="text-sm text-muted-foreground">{performer.category}</p>
        </div>
        <div className="text-right">
          <StarRating rating={performer.score} />
          <p className="text-xs text-muted-foreground">{performer.assessments} assessments</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {performer.trend === 'up' ? (
            <TrendingUp className="h-4 w-4 text-success mr-1" />
          ) : performer.trend === 'down' ? (
            <TrendingDown className="h-4 w-4 text-destructive mr-1" />
          ) : (
            <div className="w-4 h-4 bg-gray-400 rounded-full mr-1" />
          )}
          <span className={`text-sm ${
            performer.trend === 'up' ? 'text-success' :
            performer.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
          }`}>
            {performer.change > 0 ? '+' : ''}{performer.change} pts
          </span>
        </div>
        {type === 'improvement' && performer.issues && (
          <div className="flex flex-wrap gap-1">
            {performer.issues.slice(0, 2).map((issue, index) => (
              <span key={index} className="px-1 py-0.5 bg-destructive/10 text-destructive text-xs rounded">
                {issue}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center space-x-4">
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {providers.map(provider => (
              <option key={provider} value={provider}>
                {provider === 'all' ? 'All Providers' : provider}
              </option>
            ))}
          </select>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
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
        </div>
        <div className="flex items-center space-x-2">
          <button className="inline-flex items-center px-3 py-2 border border-border rounded-lg text-sm font-medium text-foreground bg-white hover:bg-muted/50">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => setShowAssessmentModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Assessment
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Overall Score</p>
              <StarRating rating={assessmentData.overallScore} size="lg" />
            </div>
            <Award className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Assessments</p>
              <p className="text-2xl font-bold text-foreground">{assessmentData.totalAssessments}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-success" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">This Month</p>
              <p className="text-2xl font-bold text-foreground">{assessmentData.completedThisMonth}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Reviews</p>
              <p className="text-2xl font-bold text-foreground">{assessmentData.pendingReviews}</p>
            </div>
            <Clock className="h-8 w-8 text-warning" />
          </div>
        </div>
      </div>

      {/* Assessment Categories */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Target className="h-5 w-5 text-primary mr-2" />
            Assessment Categories
          </h3>
          <button className="text-primary hover:text-primary text-sm font-medium">
            Configure Weights
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assessmentData.categories.map((category, index) => (
            <CategoryScoreCard key={index} category={category} />
          ))}
        </div>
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
          <div className="space-y-3">
            {assessmentData.topPerformers.map((performer, index) => (
              <PerformerCard key={index} performer={performer} type="top" />
            ))}
          </div>
        </div>

        {/* Needs Improvement */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <AlertTriangle className="h-5 w-5 text-destructive mr-2" />
              Needs Improvement
            </h3>
            <button className="text-primary hover:text-primary text-sm font-medium">
              Create Action Plans
            </button>
          </div>
          <div className="space-y-3">
            {assessmentData.improvementAreas.map((performer, index) => (
              <PerformerCard key={index} performer={performer} type="improvement" />
            ))}
          </div>
        </div>
      </div>

      {/* Recent Assessments */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <MessageSquare className="h-5 w-5 text-primary mr-2" />
            Recent Assessments
          </h3>
          <button className="text-primary hover:text-primary text-sm font-medium">
            View All
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {assessmentData.recentAssessments.map((assessment) => (
            <AssessmentCard key={assessment.id} assessment={assessment} />
          ))}
        </div>
      </div>

      {/* Assessment Modal Placeholder */}
      <AnimatePresence>
        {showAssessmentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowAssessmentModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">New Quality Assessment</h2>
                <button
                  onClick={() => setShowAssessmentModal(false)}
                  className="text-gray-400 hover:text-muted-foreground"
                >
                  <Plus className="h-6 w-6 transform rotate-45" />
                </button>
              </div>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Service Provider
                    </label>
                    <select className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="">Select provider</option>
                      {providers.filter(p => p !== 'all').map(provider => (
                        <option key={provider} value={provider}>{provider}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Project/Service
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter project name"
                    />
                  </div>
                </div>
                <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                  <Star className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-muted-foreground">Assessment form would be implemented here</p>
                  <p className="text-sm text-gray-400">Including rating scales for each category</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QualityAssessment;