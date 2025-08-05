/**
 * Enhanced Features Hub
 * Central hub for accessing all new beta features - collaboration, data integration, mobile, and AI
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Database,
  Smartphone,
  Brain,
  Zap,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Eye,
  MessageSquare,
  Bell,
  Activity,
  Star,
  Share2,
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

// Import the new feature components
import RealtimeCollaborationHub from '../../components/collaboration/RealtimeCollaborationHub';
import DataIntegrationDashboard from '../../components/integration/DataIntegrationDashboard';
import MobileDecisionHub from '../../components/mobile/MobileDecisionHub';
import AIDecisionDashboard from '../../components/ai/AIDecisionDashboard';

const EnhancedFeaturesHub = () => {
  const [activeFeature, setActiveFeature] = useState('overview');
  const [featureStatus, setFeatureStatus] = useState({});
  const [betaFeedback, setBetaFeedback] = useState([]);
  const [usageAnalytics, setUsageAnalytics] = useState({});

  useEffect(() => {
    loadFeatureStatus();
    loadUsageAnalytics();
    loadBetaFeedback();
  }, []);

  const loadFeatureStatus = () => {
    setFeatureStatus({
      collaboration: { status: 'active', users: 47, sessions: 12 },
      dataIntegration: { status: 'active', integrations: 8, syncs: 156 },
      mobile: { status: 'active', installs: 89, usage: '73%' },
      aiDecisionSupport: { status: 'active', analyses: 234, accuracy: '87%' }
    });
  };

  const loadUsageAnalytics = () => {
    setUsageAnalytics({
      totalUsers: 127,
      activeFeatures: 4,
      averageEngagement: '84%',
      satisfactionScore: 4.7,
      weeklyGrowth: '12%'
    });
  };

  const loadBetaFeedback = () => {
    setBetaFeedback([
      {
        id: 1,
        feature: 'Real-time Collaboration',
        user: 'Sarah Chen',
        rating: 5,
        comment: 'Game-changing for our deal team coordination. Love the live editing!',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
      {
        id: 2,
        feature: 'AI Decision Support',
        user: 'Michael Rodriguez',
        rating: 4,
        comment: 'AI insights are very helpful, but would like more customization options.',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000)
      },
      {
        id: 3,
        feature: 'Mobile Decision Hub',
        user: 'Jennifer Walsh',
        rating: 5,
        comment: 'Perfect for making quick decisions on the go. Offline mode is excellent.',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000)
      }
    ]);
  };

  const features = [
    {
      id: 'collaboration',
      name: 'Real-time Collaboration',
      description: 'Live editing, presence awareness, and team coordination tools',
      icon: Users,
      color: 'bg-blue-500',
      status: featureStatus.collaboration?.status || 'pending',
      metrics: [
        { label: 'Active Users', value: featureStatus.collaboration?.users || 0 },
        { label: 'Live Sessions', value: featureStatus.collaboration?.sessions || 0 }
      ],
      capabilities: [
        'Live document editing',
        'Real-time presence indicators',
        'Voice and video calls',
        'Comment threading',
        'AI-powered suggestions'
      ]
    },
    {
      id: 'dataIntegration',
      name: 'Data Integration Hub',
      description: 'Connect CRM, market data, and external APIs for unified intelligence',
      icon: Database,
      color: 'bg-green-500',
      status: featureStatus.dataIntegration?.status || 'pending',
      metrics: [
        { label: 'Integrations', value: featureStatus.dataIntegration?.integrations || 0 },
        { label: 'Daily Syncs', value: featureStatus.dataIntegration?.syncs || 0 }
      ],
      capabilities: [
        'CRM synchronization',
        'Market data feeds',
        'Real-time streaming',
        'Data transformation',
        'Automated workflows'
      ]
    },
    {
      id: 'mobile',
      name: 'Mobile Decision Hub',
      description: 'On-the-go decision making with offline capabilities',
      icon: Smartphone,
      color: 'bg-purple-500',
      status: featureStatus.mobile?.status || 'pending',
      metrics: [
        { label: 'App Installs', value: featureStatus.mobile?.installs || 0 },
        { label: 'Mobile Usage', value: featureStatus.mobile?.usage || '0%' }
      ],
      capabilities: [
        'Swipe-based decisions',
        'Offline functionality',
        'Voice recording',
        'Location awareness',
        'Push notifications'
      ]
    },
    {
      id: 'aiDecisionSupport',
      name: 'AI Decision Support',
      description: 'Machine learning powered deal scoring and recommendations',
      icon: Brain,
      color: 'bg-orange-500',
      status: featureStatus.aiDecisionSupport?.status || 'pending',
      metrics: [
        { label: 'AI Analyses', value: featureStatus.aiDecisionSupport?.analyses || 0 },
        { label: 'Model Accuracy', value: featureStatus.aiDecisionSupport?.accuracy || '0%' }
      ],
      capabilities: [
        'ML-based deal scoring',
        'Risk assessment',
        'Market predictions',
        'Portfolio optimization',
        'Real-time monitoring'
      ]
    }
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'testing': return <Clock className="w-4 h-4 text-orange-600" />;
      case 'pending': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-900';
      case 'testing': return 'bg-amber-100 text-amber-900';
      case 'pending': return 'bg-red-100 text-red-900';
      default: return 'bg-gray-100 text-gray-900';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6" role="region" aria-label="Overview metrics and features">
      {/* Beta Program Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Key statistics">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{usageAnalytics.totalUsers}</p>
              </div>
              <Users className="h-8 w-8 text-blue-700" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-700 mr-1" />
              <span className="text-green-700">{usageAnalytics.weeklyGrowth} weekly growth</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Active Features</p>
                <p className="text-2xl font-bold text-gray-900">{usageAnalytics.activeFeatures}</p>
              </div>
              <Zap className="h-8 w-8 text-yellow-700" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <CheckCircle className="h-4 w-4 text-blue-700 mr-1" />
              <span className="text-blue-700">All systems operational</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Engagement</p>
                <p className="text-2xl font-bold text-gray-900">{usageAnalytics.averageEngagement}</p>
              </div>
              <Activity className="h-8 w-8 text-green-700" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Star className="h-4 w-4 text-yellow-700 mr-1" />
              <span className="text-yellow-700">Excellent user adoption</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Satisfaction</p>
                <p className="text-2xl font-bold text-gray-900">{usageAnalytics.satisfactionScore}/5</p>
              </div>
              <Star className="h-8 w-8 text-purple-700" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-purple-700 mr-1" />
              <span className="text-purple-700">Above target</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" role="region" aria-label="Feature cards">
        {features.map((feature) => (
          <Card key={feature.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`${feature.color} text-white p-3 rounded-lg`} aria-hidden="true">
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">{feature.name}</h2>
                    <p className="text-sm text-gray-700">{feature.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(feature.status)}
                  <Badge className={getStatusColor(feature.status)}>
                    {feature.status}
                  </Badge>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                {feature.metrics.map((metric, index) => (
                  <div key={index} className="text-center p-2 bg-gray-100 rounded">
                    <div className="text-lg font-bold text-gray-900">{metric.value}</div>
                    <div className="text-xs text-gray-800 dark:text-gray-300">{metric.label}</div>
                  </div>
                ))}
              </div>

              {/* Capabilities */}
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Key Capabilities:</h3>
                <div className="space-y-1">
                  {feature.capabilities.slice(0, 3).map((capability, index) => (
                    <div key={index} className="flex items-center text-sm text-gray-800">
                      <CheckCircle className="w-3 h-3 text-green-700 mr-2" />
                      {capability}
                    </div>
                  ))}
                  {feature.capabilities.length > 3 && (
                    <div className="text-xs text-gray-800">
                      +{feature.capabilities.length - 3} more capabilities
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveFeature(feature.id)}
                  aria-label={`Explore ${feature.name}`}
                  aria-current={activeFeature === feature.id ? 'page' : undefined}
                  disabled={activeFeature === feature.id}
                  className="focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  Explore
                </Button>
                <Button size="sm" aria-label={`Launch ${feature.name}`} className="focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                  <ArrowRight className="w-4 h-4 mr-1" />
                  Launch
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Beta Feedback */}
      <Card role="region" aria-label="Recent beta feedback">
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageSquare className="w-5 h-5 mr-2" />
            Recent Beta Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {betaFeedback.map((feedback) => (
              <div key={feedback.id} className="border-l-4 border-blue-500 pl-4 py-2">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{feedback.user}</span>
                    <Badge variant="outline">{feedback.feature}</Badge>
                  </div>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < feedback.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">{feedback.comment}</p>
                <p className="text-xs text-gray-500">{feedback.timestamp.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFeatureView = () => {
    const currentFeature = features.find(f => f.id === activeFeature);
    if (!currentFeature) return null;

    // Sample deal data for demonstrations
    const sampleDealData = {
      id: 'DEAL-001',
      name: 'HealthTech Acquisition',
      target_company: 'MedFlow Systems',
      deal_size_usd: 125000000,
      expected_irr: 22,
      financial: {
        revenue: 50000000,
        ebitda: 12500000,
        netIncome: 8750000,
        totalAssets: 75000000,
        totalDebt: 25000000
      },
      market: {
        marketSize: 15000000000,
        growthRate: 0.12,
        competitiveIntensity: 0.6,
        marketShare: 0.03
      },
      operational: {
        efficiency: 0.8,
        scalability: 0.9,
        technologyScore: 0.85,
        managementScore: 0.75
      }
    };

    switch (activeFeature) {
      case 'collaboration':
        return (
          <RealtimeCollaborationHub
            workspaceId="demo-workspace"
            dealId="DEAL-001"
            userId="user-123"
            userName="Demo User"
          />
        );
      
      case 'dataIntegration':
        return <DataIntegrationDashboard />;
      
      case 'mobile':
        return (
          <MobileDecisionHub
            deals={[sampleDealData]}
            currentUser={{ id: 'user-123', name: 'Demo User' }}
            onDecision={(decision) => console.log('Decision:', decision)}
          />
        );
      
      case 'aiDecisionSupport':
        return (
          <AIDecisionDashboard
            dealId="DEAL-001"
            dealData={sampleDealData}
            onDecisionUpdate={(update) => console.log('Decision update:', update)}
          />
        );
      
      default:
        return <div>Feature not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" role="region" aria-label="Enhanced Features Hub container">
      {/* Section header inside content (not a landmark banner to avoid nesting within app banner) */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b" aria-label="Enhanced Features Hub header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              {activeFeature !== 'overview' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveFeature('overview')}
                  aria-label="Back to overview"
                  className="focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                  ← Back to Overview
                </Button>
              )}
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  {activeFeature === 'overview' ? 'Enhanced Features Hub' : 
                   features.find(f => f.id === activeFeature)?.name}
                </h1>
                <p className="text-sm text-gray-800 dark:text-gray-300">
                  {activeFeature === 'overview' ? 'Beta testing platform for advanced capabilities' :
                   features.find(f => f.id === activeFeature)?.description}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2" role="toolbar" aria-label="Page actions">
              <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-300">BETA</Badge>
              <Button 
                variant="outline" 
                size="sm" 
                aria-label="Open feedback panel"
                className="focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                onClick={() => console.info('[hub] Feedback clicked')}
              >
                <Bell className="w-4 h-4 mr-1" aria-hidden="true" />
                <span className="sr-only">Feedback</span>
                Feedback
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                aria-label="Share this page"
                className="focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                onClick={() => console.info('[hub] Share clicked')}
              >
                <Share2 className="w-4 h-4 mr-1" aria-hidden="true" />
                <span className="sr-only">Share</span>
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content region inside the app's single main landmark */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="region" aria-labelledby="enhanced-features-heading">
        <h1 id="enhanced-features-heading" className="sr-only">Enhanced Features Hub</h1>
        {activeFeature === 'overview' ? renderOverview() : renderFeatureView()}
      </div>
    </div>
  );
};

export default EnhancedFeaturesHub;
