/**
 * Relationship Insights Component
 * Provides analytics, relationship mapping, and strategic insights for CRM data
 */

import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  BarChart3,
  PieChart,
  Target,
  Star,
  Activity,
  Calendar,
  Eye,
  Download,
  Filter,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Minus,
  Network,
  Brain,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageSquare,
  DollarSign,
  Percent,
  Award,
  Zap,
  MapPin,
  Building
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const RelationshipInsights = () => {
  const [activeView, setActiveView] = useState('overview');
  const [timeRange, setTimeRange] = useState('30d');

  // Sample relationship insights data
  const [insightsData] = useState({
    overview: {
      totalContacts: 1247,
      activeRelationships: 89,
      engagementScore: 8.7,
      networkGrowth: 12.5,
      dealConversion: 23.4,
      lastUpdated: new Date()
    },
    relationshipScores: [
      {
        id: 1,
        name: 'Dr. Lisa Park',
        company: 'MedFlow Systems',
        dealName: 'HealthTech Acquisition',
        score: 9.2,
        trend: 'up',
        lastInteraction: '2024-08-05',
        interactionCount: 47,
        connectionStrength: 'Strong',
        influence: 'High',
        decisionMaker: true,
        riskLevel: 'Low',
        nextAction: 'Schedule follow-up call',
        insights: [
          'High engagement in recent meetings',
          'Positive sentiment in email responses',
          'Key decision maker influence'
        ]
      },
      {
        id: 2,
        name: 'James Wilson',
        company: 'MedFlow Systems',
        dealName: 'HealthTech Acquisition',
        score: 7.8,
        trend: 'stable',
        lastInteraction: '2024-08-03',
        interactionCount: 23,
        connectionStrength: 'Medium',
        influence: 'Medium',
        decisionMaker: false,
        riskLevel: 'Medium',
        nextAction: 'Send technical overview',
        insights: [
          'Requires more technical details',
          'Shows interest in implementation',
          'Secondary influencer role'
        ]
      },
      {
        id: 3,
        name: 'Sarah Kim',
        company: 'CloudOps Pro',
        dealName: 'SaaS Platform Investment',
        score: 8.9,
        trend: 'up',
        lastInteraction: '2024-08-04',
        interactionCount: 34,
        connectionStrength: 'Strong',
        influence: 'High',
        decisionMaker: true,
        riskLevel: 'Low',
        nextAction: 'Investment terms discussion',
        insights: [
          'Very responsive to communications',
          'Strong alignment with our thesis',
          'Ready to move forward'
        ]
      }
    ],
    networkAnalysis: {
      clusters: [
        {
          id: 1,
          name: 'Healthcare Technology',
          contacts: 45,
          avgScore: 7.8,
          totalValue: 245000000,
          keyConnections: ['Dr. Lisa Park', 'Michael Chen', 'Jennifer Walsh'],
          growth: 15.2
        },
        {
          id: 2,
          name: 'SaaS & Cloud',
          contacts: 67,
          avgScore: 8.1,
          totalValue: 189000000,
          keyConnections: ['Sarah Kim', 'David Rodriguez', 'Alex Thompson'],
          growth: 22.1
        },
        {
          id: 3,
          name: 'Financial Services',
          contacts: 34,
          avgScore: 6.9,
          totalValue: 156000000,
          keyConnections: ['Robert Chen', 'Maria Garcia', 'John Smith'],
          growth: 8.7
        }
      ]
    },
    engagementMetrics: {
      emailResponses: {
        thisMonth: 89,
        lastMonth: 76,
        change: 17.1
      },
      meetingAttendance: {
        thisMonth: 95.2,
        lastMonth: 91.8,
        change: 3.4
      },
      followUpRate: {
        thisMonth: 78.5,
        lastMonth: 82.1,
        change: -3.6
      },
      referralGeneration: {
        thisMonth: 12,
        lastMonth: 8,
        change: 50.0
      }
    },
    aiInsights: [
      {
        id: 1,
        type: 'opportunity',
        priority: 'high',
        title: 'Strong Healthcare Network Momentum',
        description: 'Your healthcare network shows 15% growth with high engagement scores. Consider hosting a healthcare innovation roundtable.',
        actionItems: [
          'Plan healthcare industry event',
          'Invite top 10 healthcare contacts',
          'Prepare thought leadership content'
        ],
        confidence: 92
      },
      {
        id: 2,
        type: 'risk',
        priority: 'medium',
        title: 'Declining FinTech Engagement',
        description: 'Financial services contacts show 8% decline in engagement. Several key relationships need attention.',
        actionItems: [
          'Review recent FinTech interactions',
          'Schedule check-in calls',
          'Update market insights'
        ],
        confidence: 87
      },
      {
        id: 3,
        type: 'optimization',
        priority: 'low',
        title: 'Email Response Pattern Analysis',
        description: 'Tuesday afternoon emails show 34% higher response rates. Optimize sending schedule.',
        actionItems: [
          'Adjust email campaign timing',
          'Test Tuesday 2-4 PM window',
          'Monitor response rates'
        ],
        confidence: 78
      }
    ],
    trends: {
      networkGrowth: [
        { month: 'Jan', value: 1089 },
        { month: 'Feb', value: 1124 },
        { month: 'Mar', value: 1156 },
        { month: 'Apr', value: 1178 },
        { month: 'May', value: 1203 },
        { month: 'Jun', value: 1235 },
        { month: 'Jul', value: 1247 }
      ],
      engagementScores: [
        { month: 'Jan', value: 8.1 },
        { month: 'Feb', value: 8.3 },
        { month: 'Mar', value: 8.2 },
        { month: 'Apr', value: 8.5 },
        { month: 'May', value: 8.6 },
        { month: 'Jun', value: 8.8 },
        { month: 'Jul', value: 8.7 }
      ]
    }
  });

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <ArrowUp className="w-4 h-4 text-green-600" />;
      case 'down':
        return <ArrowDown className="w-4 h-4 text-red-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 8.5) return 'text-green-600';
    if (score >= 7.0) return 'text-orange-600';
    return 'text-red-600';
  };

  const getRiskColor = (risk) => {
    const colors = {
      'Low': 'bg-green-100 text-green-800',
      'Medium': 'bg-orange-100 text-orange-800',
      'High': 'bg-red-100 text-red-800'
    };
    return colors[risk] || 'bg-gray-100 text-gray-800';
  };

  const getInfluenceColor = (influence) => {
    const colors = {
      'High': 'bg-purple-100 text-purple-800',
      'Medium': 'bg-blue-100 text-blue-800',
      'Low': 'bg-gray-100 text-gray-800'
    };
    return colors[influence] || 'bg-gray-100 text-gray-800';
  };

  const getConnectionStrengthColor = (strength) => {
    const colors = {
      'Strong': 'bg-green-100 text-green-800',
      'Medium': 'bg-orange-100 text-orange-800',
      'Weak': 'bg-red-100 text-red-800'
    };
    return colors[strength] || 'bg-gray-100 text-gray-800';
  };

  const getInsightTypeIcon = (type) => {
    switch (type) {
      case 'opportunity':
        return <Lightbulb className="w-5 h-5 text-yellow-600" />;
      case 'risk':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'optimization':
        return <Zap className="w-5 h-5 text-blue-600" />;
      default:
        return <Brain className="w-5 h-5 text-gray-600" />;
    }
  };

  const getInsightPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-200',
      medium: 'bg-orange-100 text-orange-800 border-orange-200',
      low: 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatChangePercent = (change) => {
    const sign = change > 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}%`;
  };

  const getChangeColor = (change) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Contacts</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insightsData.overview.totalContacts}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">+{insightsData.overview.networkGrowth}% growth</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Relationships</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insightsData.overview.activeRelationships}
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">High engagement</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Engagement Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(insightsData.overview.engagementScore)}`}>
                  {insightsData.overview.engagementScore}/10
                </p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Award className="h-4 w-4 text-yellow-600 mr-1" />
              <span className="text-yellow-600">Excellent</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Deal Conversion</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insightsData.overview.dealConversion}%
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <DollarSign className="h-4 w-4 text-purple-600 mr-1" />
              <span className="text-purple-600">Above average</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-lg font-bold text-gray-900">
                  {insightsData.overview.lastUpdated.toLocaleDateString()}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-gray-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Clock className="h-4 w-4 text-gray-600 mr-1" />
              <span className="text-gray-600">Real-time</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant={activeView === 'overview' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('overview')}
              >
                <BarChart3 className="w-4 h-4 mr-1" />
                Overview
              </Button>
              <Button
                variant={activeView === 'relationships' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('relationships')}
              >
                <Users className="w-4 h-4 mr-1" />
                Relationships
              </Button>
              <Button
                variant={activeView === 'network' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('network')}
              >
                <Network className="w-4 h-4 mr-1" />
                Network
              </Button>
              <Button
                variant={activeView === 'insights' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setActiveView('insights')}
              >
                <Brain className="w-4 h-4 mr-1" />
                AI Insights
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-1" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Engagement Metrics */}
      {activeView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Engagement Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="font-medium text-gray-900">Email Responses</div>
                      <div className="text-sm text-gray-600">This month</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      {insightsData.engagementMetrics.emailResponses.thisMonth}
                    </div>
                    <div className={`text-sm ${getChangeColor(insightsData.engagementMetrics.emailResponses.change)}`}>
                      {formatChangePercent(insightsData.engagementMetrics.emailResponses.change)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-green-600" />
                    <div>
                      <div className="font-medium text-gray-900">Meeting Attendance</div>
                      <div className="text-sm text-gray-600">Success rate</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      {insightsData.engagementMetrics.meetingAttendance.thisMonth}%
                    </div>
                    <div className={`text-sm ${getChangeColor(insightsData.engagementMetrics.meetingAttendance.change)}`}>
                      {formatChangePercent(insightsData.engagementMetrics.meetingAttendance.change)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-gray-900">Follow-up Rate</div>
                      <div className="text-sm text-gray-600">Completion rate</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      {insightsData.engagementMetrics.followUpRate.thisMonth}%
                    </div>
                    <div className={`text-sm ${getChangeColor(insightsData.engagementMetrics.followUpRate.change)}`}>
                      {formatChangePercent(insightsData.engagementMetrics.followUpRate.change)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-orange-600" />
                    <div>
                      <div className="font-medium text-gray-900">Referral Generation</div>
                      <div className="text-sm text-gray-600">New referrals</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      {insightsData.engagementMetrics.referralGeneration.thisMonth}
                    </div>
                    <div className={`text-sm ${getChangeColor(insightsData.engagementMetrics.referralGeneration.change)}`}>
                      {formatChangePercent(insightsData.engagementMetrics.referralGeneration.change)}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Network Growth Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Network Growth Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Network growth visualization</p>
                  <p className="text-sm text-gray-500">Chart would render here</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Relationship Scores */}
      {activeView === 'relationships' && (
        <div className="space-y-4">
          {insightsData.relationshipScores.map((contact) => (
            <Card key={contact.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{contact.name}</h3>
                          {contact.decisionMaker && (
                            <Badge className="bg-purple-100 text-purple-800">
                              <Star className="w-3 h-3 mr-1" />
                              Decision Maker
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center">
                            <Building className="w-4 h-4 mr-1" />
                            {contact.company}
                          </span>
                          <span><strong>Deal:</strong> {contact.dealName}</span>
                          <span><strong>Interactions:</strong> {contact.interactionCount}</span>
                          <span><strong>Last Contact:</strong> {new Date(contact.lastInteraction).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-2 mb-3">
                          <Badge className={getConnectionStrengthColor(contact.connectionStrength)}>
                            {contact.connectionStrength} Connection
                          </Badge>
                          <Badge className={getInfluenceColor(contact.influence)}>
                            {contact.influence} Influence
                          </Badge>
                          <Badge className={getRiskColor(contact.riskLevel)}>
                            {contact.riskLevel} Risk
                          </Badge>
                        </div>
                        <div className="mb-3">
                          <h4 className="font-medium text-gray-900 mb-2">Key Insights:</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {contact.insights.map((insight, index) => (
                              <li key={index} className="flex items-start">
                                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                {insight}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Target className="w-4 h-4 text-blue-600" />
                          <span className="text-blue-600 font-medium">Next Action:</span>
                          <span className="text-gray-700">{contact.nextAction}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`text-3xl font-bold ${getScoreColor(contact.score)}`}>
                        {contact.score}
                      </span>
                      {getTrendIcon(contact.trend)}
                    </div>
                    <div className="text-sm text-gray-600">Relationship Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Network Analysis */}
      {activeView === 'network' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {insightsData.networkAnalysis.clusters.map((cluster) => (
            <Card key={cluster.id}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Network className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{cluster.name}</h3>
                    <p className="text-sm text-gray-600">{cluster.contacts} contacts</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Avg Score:</span>
                    <span className={`font-medium ${getScoreColor(cluster.avgScore)}`}>
                      {cluster.avgScore}/10
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Value:</span>
                    <span className="font-medium text-gray-900">
                      ${(cluster.totalValue / 1000000).toFixed(0)}M
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Growth:</span>
                    <span className={`font-medium ${getChangeColor(cluster.growth)}`}>
                      {formatChangePercent(cluster.growth)}
                    </span>
                  </div>
                </div>
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Key Connections:</h4>
                  <div className="space-y-1">
                    {cluster.keyConnections.map((connection, index) => (
                      <div key={index} className="text-sm text-gray-600 flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {connection}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* AI Insights */}
      {activeView === 'insights' && (
        <div className="space-y-4">
          {insightsData.aiInsights.map((insight) => (
            <Card key={insight.id} className={`border-l-4 ${getInsightPriorityColor(insight.priority)}`}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  {getInsightTypeIcon(insight.type)}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{insight.title}</h3>
                      <Badge className={getPriorityColor(insight.priority)}>
                        {insight.priority} priority
                      </Badge>
                      <Badge variant="outline">
                        <Percent className="w-3 h-3 mr-1" />
                        {insight.confidence}% confidence
                      </Badge>
                    </div>
                    <p className="text-gray-700 mb-4">{insight.description}</p>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Recommended Actions:</h4>
                      <ul className="space-y-1">
                        {insight.actionItems.map((action, index) => (
                          <li key={index} className="flex items-start text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 mr-2 mt-0.5 text-green-600" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="primary" size="sm">
                      Take Action
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const getPriorityColor = (priority) => {
  const colors = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-orange-100 text-orange-800',
    low: 'bg-green-100 text-green-800'
  };
  return colors[priority] || 'bg-gray-100 text-gray-800';
};

export default RelationshipInsights;
