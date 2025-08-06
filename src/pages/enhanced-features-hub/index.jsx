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

import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../../components/ui';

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
      color: 'bg-primary',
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
      color: 'bg-success',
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
      color: 'bg-primary',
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
      color: 'bg-warning',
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
      case 'active': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'testing': return <Clock className="w-4 h-4 text-warning" />;
      case 'pending': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-success/15 text-success';
      case 'testing': return 'bg-warning/15 text-warning';
      case 'pending': return 'bg-destructive/15 text-destructive';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto padding-rhythm-lg">
        {/* Page Header */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Enhanced Features Hub</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Beta testing platform for advanced capabilities and next-generation tools
          </p>
        </header>

        {/* Main Content */}
        <main className="space-y-6">
          {/* Overview Metrics - Sticky Header */}
          <div className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle">
            <div className="padding-rhythm-md">
              <div className="grid grid-cols-2 md:grid-cols-4 grid-rhythm-md">
                <div className="surface-elevated padding-rhythm-md rounded-lg border border-border/50 bg-primary/5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-medium text-primary/90 uppercase tracking-wide">Total Users</p>
                      <p className="text-2xl font-bold text-foreground">{usageAnalytics.totalUsers}</p>
                    </div>
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <div className="flex items-center text-xs">
                    <TrendingUp className="h-3 w-3 text-success mr-1" />
                    <span className="text-success">{usageAnalytics.weeklyGrowth} weekly growth</span>
                  </div>
                </div>

                <div className="surface-elevated padding-rhythm-md rounded-lg border border-border/50 bg-warning/5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-medium text-warning uppercase tracking-wide">Active Features</p>
                      <p className="text-2xl font-bold text-foreground">{usageAnalytics.activeFeatures}</p>
                    </div>
                    <Zap className="h-8 w-8 text-warning" />
                  </div>
                  <div className="flex items-center text-xs">
                    <CheckCircle className="h-3 w-3 text-primary mr-1" />
                    <span className="text-primary">All systems operational</span>
                  </div>
                </div>

                <div className="surface-elevated padding-rhythm-md rounded-lg border border-border/50 bg-success/5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-medium text-success uppercase tracking-wide">Engagement</p>
                      <p className="text-2xl font-bold text-foreground">{usageAnalytics.averageEngagement}</p>
                    </div>
                    <Activity className="h-8 w-8 text-success" />
                  </div>
                  <div className="flex items-center text-xs">
                    <Star className="h-3 w-3 text-warning mr-1" />
                    <span className="text-warning">Excellent user adoption</span>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/50 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-medium text-primary uppercase tracking-wide">Satisfaction</p>
                      <p className="text-2xl font-bold text-foreground">{usageAnalytics.satisfactionScore}/5</p>
                    </div>
                    <Star className="h-8 w-8 text-primary" />
                  </div>
                  <div className="flex items-center text-xs">
                    <TrendingUp className="h-3 w-3 text-primary mr-1" />
                    <span className="text-primary">Above target</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {features.map((feature) => (
              <div key={feature.id} className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle hover:shadow-lg transition-all duration-200">
                <div className="p-6">
                  {/* Feature Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`${feature.color} text-white p-3 rounded-lg shadow-sm`}>
                        <feature.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{feature.name}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(feature.status)}
                      <Badge className={getStatusColor(feature.status)}>
                        {feature.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {feature.metrics.map((metric, index) => (
                      <div key={index} className="bg-muted/50 p-3 rounded-lg border border-border">
                        <div className="text-lg font-bold text-foreground">{metric.value}</div>
                        <div className="text-xs text-muted-foreground">{metric.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Capabilities */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-foreground mb-2">Key Capabilities:</h4>
                    <div className="space-y-1">
                      {feature.capabilities.slice(0, 3).map((capability, index) => (
                        <div key={index} className="flex items-center text-sm text-foreground">
                          <CheckCircle className="w-3 h-3 text-success mr-2 flex-shrink-0" />
                          <span className="truncate">{capability}</span>
                        </div>
                      ))}
                      {feature.capabilities.length > 3 && (
                        <div className="text-xs text-muted-foreground">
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
                      disabled={activeFeature === feature.id}
                      className="flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Explore
                    </Button>
                    <Button 
                      size="sm" 
                      className="flex items-center gap-2 bg-primary hover:bg-primary/90"
                    >
                      <ArrowRight className="w-4 h-4" />
                      Launch
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Beta Feedback Section */}
          <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Recent Beta Feedback</h3>
              </div>
              <div className="space-y-4">
                {betaFeedback.map((feedback) => (
                  <div key={feedback.id} className="border-l-4 border-blue-500 pl-4 py-3 bg-primary/5 dark:bg-blue-950/20 rounded-r-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">{feedback.user}</span>
                        <Badge variant="outline" className="text-xs">
                          {feedback.feature}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < feedback.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{feedback.comment}</p>
                    <div className="text-xs text-muted-foreground">
                      {feedback.timestamp.toLocaleDateString()} at {feedback.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EnhancedFeaturesHub;
