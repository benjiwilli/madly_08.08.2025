/**
 * Intelligent Recommendations Engine
 * Provides contextual suggestions, smart recommendations, and personalized insights
 * Based on user behavior, deal patterns, and market intelligence
 */

import { 
  calculateConfidenceScore, 
  advancedDealScoring, 
  suggestComparisons, 
  generateActionableInsights,
  predictDealOutcome,
  analyzeFeatureImportance
} from './ai-ml.js';
import { getAnalyticsInsights, getAnalyticsPatterns } from './analytics.js';

// Recommendation types
const RECOMMENDATION_TYPES = {
  DEAL_ACTION: 'deal_action',
  WORKFLOW_OPTIMIZATION: 'workflow_optimization',
  DASHBOARD_WIDGET: 'dashboard_widget',
  COLLABORATION: 'collaboration',
  PROCESS_IMPROVEMENT: 'process_improvement',
  MARKET_INSIGHT: 'market_insight',
  RISK_MITIGATION: 'risk_mitigation'
};

// Priority levels
const PRIORITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
};

class RecommendationEngine {
  constructor() {
    this.userProfiles = new Map();
    this.dealHistories = new Map();
    this.marketData = new Map();
    this.recommendationCache = new Map();
    this.feedbackData = new Map();
    
    this.initializeEngine();
  }
  
  initializeEngine() {
    // Set up default recommendation rules
    this.rules = new Map([
      ['deal_risk_high', this.createRiskMitigationRule()],
      ['performance_decline', this.createPerformanceRule()],
      ['workflow_inefficiency', this.createWorkflowRule()],
      ['collaboration_opportunity', this.createCollaborationRule()],
      ['market_opportunity', this.createMarketRule()]
    ]);
  }
  
  // Main recommendation generation
  async generateRecommendations(context = {}) {
    const {
      userId = 'anonymous',
      dealId = null,
      type = 'all',
      limit = 10,
      includeExplanations = true
    } = context;
    
    const recommendations = [];
    const startTime = performance.now();
    
    try {
      // Get user profile and behavior patterns
      const userProfile = this.getUserProfile(userId);
      
      // Generate different types of recommendations
      if (type === 'all' || type === RECOMMENDATION_TYPES.DEAL_ACTION) {
        const dealRecs = await this.generateDealRecommendations(dealId, userProfile, context);
        recommendations.push(...dealRecs);
      }
      
      if (type === 'all' || type === RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION) {
        const workflowRecs = await this.generateWorkflowRecommendations(userProfile, context);
        recommendations.push(...workflowRecs);
      }
      
      if (type === 'all' || type === RECOMMENDATION_TYPES.DASHBOARD_WIDGET) {
        const dashboardRecs = await this.generateDashboardRecommendations(userProfile, context);
        recommendations.push(...dashboardRecs);
      }
      
      if (type === 'all' || type === RECOMMENDATION_TYPES.COLLABORATION) {
        const collabRecs = await this.generateCollaborationRecommendations(userProfile, context);
        recommendations.push(...collabRecs);
      }
      
      if (type === 'all' || type === RECOMMENDATION_TYPES.MARKET_INSIGHT) {
        const marketRecs = await this.generateMarketRecommendations(userProfile, context);
        recommendations.push(...marketRecs);
      }
      
      // Score and rank recommendations
      const rankedRecommendations = this.rankRecommendations(recommendations, userProfile, context);
      
      // Apply limit and add explanations
      const finalRecommendations = rankedRecommendations
        .slice(0, limit)
        .map(rec => ({
          ...rec,
          explanation: includeExplanations ? this.generateExplanation(rec, userProfile, context) : null,
          generatedAt: Date.now(),
          processingTime: performance.now() - startTime
        }));
      
      // Cache results
      const cacheKey = this.generateCacheKey(context);
      this.recommendationCache.set(cacheKey, {
        recommendations: finalRecommendations,
        timestamp: Date.now(),
        context
      });
      
      return finalRecommendations;
      
    } catch (error) {
      console.error('Error generating recommendations:', error);
      return [];
    }
  }
  
  // Deal-specific recommendations
  async generateDealRecommendations(dealId, userProfile, context) {
    try {
      if (!dealId || !context?.dealData) return [];
      
      const recommendations = [];
      const dealData = context.dealData;
    
    // Risk-based recommendations
    const dealScore = advancedDealScoring(dealData, context.marketData);
    if (dealScore.score < 70) {
      recommendations.push({
        id: `deal_risk_${dealId}_${Date.now()}`,
        type: RECOMMENDATION_TYPES.RISK_MITIGATION,
        priority: dealScore.score < 50 ? PRIORITY_LEVELS.CRITICAL : PRIORITY_LEVELS.HIGH,
        title: 'Address Deal Risk Factors',
        description: `Deal score of ${dealScore.score} indicates significant risks requiring attention`,
        action: {
          type: 'review_risk_factors',
          dealId,
          riskAreas: this.identifyRiskAreas(dealScore.dimensions)
        },
        confidence: dealScore.confidence,
        impact: 'high',
        effort: 'medium'
      });
    }
    
    // Timeline recommendations with safe array access
    try {
      const insights = generateActionableInsights(dealData, context);
      const insightsList = insights?.insights || [];
      insightsList.forEach(insight => {
        if (insight?.type === 'prediction' && insight?.priority === 'high') {
          recommendations.push({
            id: `deal_timeline_${dealId}_${Date.now()}`,
            type: RECOMMENDATION_TYPES.DEAL_ACTION,
            priority: PRIORITY_LEVELS.HIGH,
            title: 'Timeline Risk Mitigation',
            description: insight.description || 'Timeline optimization needed',
            action: {
              type: 'accelerate_timeline',
              dealId,
              suggestedActions: [insight.action || 'Review timeline']
            },
            confidence: insight?.confidence || 0.5,
            impact: 'high',
            effort: 'high'
          });
        }
      });
    } catch (err) {
      console.warn('Timeline recommendations generation failed:', err);
    }
    
    // Comparison recommendations with safe array access
    try {
      if (context?.similarDeals?.length > 0) {
        const comparisons = suggestComparisons(dealData, context.similarDeals);
        if (comparisons?.length > 0) {
          recommendations.push({
          id: `deal_comparison_${dealId}_${Date.now()}`,
          type: RECOMMENDATION_TYPES.MARKET_INSIGHT,
          priority: PRIORITY_LEVELS.MEDIUM,
          title: 'Analyze Similar Deals',
          description: `Compare with ${comparisons.length} similar deals to identify best practices`,
            action: {
              type: 'view_comparisons',
              dealId,
              comparisons: comparisons.slice(0, 3)
            },
            confidence: calculateConfidenceScore({}, { sampleSize: comparisons.length }),
            impact: 'medium',
            effort: 'low'
          });
        }
      }
    } catch (err) {
      console.warn('Comparison recommendations generation failed:', err);
    }
    
    return recommendations;
  } catch (err) {
    console.error('getDealRecommendations failed:', err);
    return [];
  }
}

  // Workflow optimization recommendations  
  async generateWorkflowRecommendations(userProfile, context) {
    const recommendations = [];
    
    try {
      // Analyze user behavior patterns
      const behaviorPatterns = this.analyzeUserBehavior(userProfile, context);
      
      // Efficiency recommendations
    if (behaviorPatterns?.avgTaskTime > (behaviorPatterns?.benchmarkTime || 0) * 1.2) {
      recommendations.push({
        id: `workflow_efficiency_${Date.now()}`,
        type: RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION,
        priority: PRIORITY_LEVELS.MEDIUM,
        title: 'Optimize Task Workflow',
        description: `Current average task time is ${((behaviorPatterns.avgTaskTime / behaviorPatterns.benchmarkTime - 1) * 100).toFixed(0)}% above benchmark`,
        action: {
          type: 'optimize_workflow',
          recommendations: this.generateWorkflowOptimizations(behaviorPatterns)
        },
        confidence: calculateConfidenceScore({}, { 
          sampleSize: behaviorPatterns.taskCount,
          dataQuality: 0.8,
          recency: 0.9,
          consistency: 0.7
        }),
        impact: 'high',
        effort: 'medium'
      });
    }
    
    // Automation opportunities
    const automationOpportunities = this.identifyAutomationOpportunities(userProfile, context);
    automationOpportunities.forEach(opportunity => {
      recommendations.push({
        id: `automation_${opportunity.type}_${Date.now()}`,
        type: RECOMMENDATION_TYPES.PROCESS_IMPROVEMENT,
        priority: PRIORITY_LEVELS.MEDIUM,
        title: `Automate ${opportunity.name}`,
        description: opportunity.description,
        action: {
          type: 'enable_automation',
          feature: opportunity.feature,
          potentialSavings: opportunity.timeSavings
        },
        confidence: opportunity.confidence,
        impact: opportunity.impact,
        effort: opportunity.effort
      });
    });
    
    return recommendations;
  } catch (err) {
    console.error('generateWorkflowRecommendations failed:', err);
    return [];
  }
}
  
  // Dashboard widget recommendations
  async generateDashboardRecommendations(userProfile, context) {
    const recommendations = [];
    
    // Analyze current dashboard usage
    const dashboardAnalytics = getAnalyticsInsights('dashboard_main');
    const patterns = getAnalyticsPatterns('dashboard_main');
    
    // Widget usage recommendations
    if (userProfile.widgetInteractions) {
      const underutilizedWidgets = this.findUnderutilizedWidgets(userProfile.widgetInteractions);
      
      underutilizedWidgets.forEach(widget => {
        recommendations.push({
          id: `widget_${widget.id}_${Date.now()}`,
          type: RECOMMENDATION_TYPES.DASHBOARD_WIDGET,
          priority: PRIORITY_LEVELS.LOW,
          title: `Explore ${widget.name} Widget`,
          description: `This widget might provide valuable insights based on your role and recent activity`,
          action: {
            type: 'highlight_widget',
            widgetId: widget.id,
            suggestedUse: widget.suggestedUse
          },
          confidence: calculateConfidenceScore({}, { sampleSize: 5 }),
          impact: 'medium',
          effort: 'low'
        });
      });
    }
    
    // Layout optimization
    if (patterns && patterns.patterns.some(p => p.type === 'volatility' && p.level === 'high')) {
      recommendations.push({
        id: `layout_optimization_${Date.now()}`,
        type: RECOMMENDATION_TYPES.DASHBOARD_WIDGET,
        priority: PRIORITY_LEVELS.LOW,
        title: 'Optimize Dashboard Layout',
        description: 'Your widget usage patterns suggest a more efficient layout arrangement',
        action: {
          type: 'suggest_layout',
          optimizedLayout: this.generateOptimizedLayout(userProfile, patterns)
        },
        confidence: calculateConfidenceScore({}, { sampleSize: 10 }),
        impact: 'medium',
        effort: 'low'
      });
    }
    
    return recommendations;
  }
  
  // Collaboration recommendations
  async generateCollaborationRecommendations(userProfile, context) {
    const recommendations = [];
    
    // Team collaboration opportunities
    if (context.teamData && context.teamData.length > 1) {
      const collabOpportunities = this.identifyCollaborationOpportunities(context.teamData, userProfile);
      
      collabOpportunities.forEach(opportunity => {
        recommendations.push({
          id: `collaboration_${opportunity.type}_${Date.now()}`,
          type: RECOMMENDATION_TYPES.COLLABORATION,
          priority: PRIORITY_LEVELS.MEDIUM,
          title: opportunity.title,
          description: opportunity.description,
          action: {
            type: 'initiate_collaboration',
            collaborationType: opportunity.type,
            participants: opportunity.participants,
            suggestedTopic: opportunity.topic
          },
          confidence: opportunity.confidence,
          impact: 'high',
          effort: 'low'
        });
      });
    }
    
    // Knowledge sharing recommendations
    if (userProfile.expertise && userProfile.expertise.length > 0) {
      recommendations.push({
        id: `knowledge_sharing_${Date.now()}`,
        type: RECOMMENDATION_TYPES.COLLABORATION,
        priority: PRIORITY_LEVELS.LOW,
        title: 'Share Your Expertise',
        description: `Your experience in ${userProfile.expertise.join(', ')} could benefit the team`,
        action: {
          type: 'create_knowledge_base',
          topics: userProfile.expertise,
          format: 'documentation'
        },
        confidence: calculateConfidenceScore({}, { sampleSize: userProfile.expertise.length }),
        impact: 'medium',
        effort: 'medium'
      });
    }
    
    return recommendations;
  }
  
  // Market insight recommendations
  async generateMarketRecommendations(userProfile, context) {
    const recommendations = [];
    
    // Market trend analysis
    if (context.marketData && context.marketData.trends) {
      const relevantTrends = this.filterRelevantTrends(context.marketData.trends, userProfile);
      
      relevantTrends.forEach(trend => {
        recommendations.push({
          id: `market_trend_${trend.id}_${Date.now()}`,
          type: RECOMMENDATION_TYPES.MARKET_INSIGHT,
          priority: trend.significance > 0.7 ? PRIORITY_LEVELS.HIGH : PRIORITY_LEVELS.MEDIUM,
          title: `Monitor ${trend.category} Trend`,
          description: trend.description,
          action: {
            type: 'track_trend',
            trendId: trend.id,
            metrics: trend.keyMetrics
          },
          confidence: trend.confidence,
          impact: trend.significance > 0.7 ? 'high' : 'medium',
          effort: 'low'
        });
      });
    }
    
    return recommendations;
  }
  
  // Recommendation ranking and scoring
  rankRecommendations(recommendations, userProfile, context) {
    return recommendations
      .map(rec => ({
        ...rec,
        score: this.calculateRecommendationScore(rec, userProfile, context)
      }))
      .sort((a, b) => b.score - a.score);
  }
  
  calculateRecommendationScore(recommendation, userProfile, context) {
    let score = 0;
    
    // Priority weight
    const priorityWeights = {
      [PRIORITY_LEVELS.CRITICAL]: 1.0,
      [PRIORITY_LEVELS.HIGH]: 0.8,
      [PRIORITY_LEVELS.MEDIUM]: 0.6,
      [PRIORITY_LEVELS.LOW]: 0.4
    };
    score += priorityWeights[recommendation.priority] * 40;
    
    // Confidence weight
    const confidenceScore = recommendation.confidence?.score || 0.5;
    score += confidenceScore * 25;
    
    // Impact vs Effort ratio
    const impactWeights = { high: 3, medium: 2, low: 1 };
    const effortWeights = { low: 3, medium: 2, high: 1 };
    const impactEffortRatio = impactWeights[recommendation.impact] / effortWeights[recommendation.effort];
    score += impactEffortRatio * 15;
    
    // User preference alignment
    const userAlignment = this.calculateUserAlignment(recommendation, userProfile);
    score += userAlignment * 10;
    
    // Recency bonus
    const recencyBonus = Math.exp(-(Date.now() - (recommendation.generatedAt || Date.now())) / (1000 * 60 * 60 * 24));
    score += recencyBonus * 10;
    
    return Math.max(0, Math.min(100, score));
  }
  
  // User profile management
  getUserProfile(userId) {
    if (!this.userProfiles.has(userId)) {
      this.userProfiles.set(userId, this.createDefaultProfile(userId));
    }
    return this.userProfiles.get(userId);
  }
  
  updateUserProfile(userId, updates) {
    const profile = this.getUserProfile(userId);
    const updatedProfile = { ...profile, ...updates, lastUpdated: Date.now() };
    this.userProfiles.set(userId, updatedProfile);
    return updatedProfile;
  }
  
  createDefaultProfile(userId) {
    return {
      id: userId,
      role: 'analyst',
      preferences: {},
      behavior: {
        avgSessionDuration: 0,
        commonActions: [],
        preferredFeatures: [],
        workflowPatterns: []
      },
      expertise: [],
      widgetInteractions: {},
      feedbackHistory: [],
      lastUpdated: Date.now(),
      created: Date.now()
    };
  }
  
  // Feedback processing
  processFeedback(recommendationId, feedback) {
    const { userId, rating, comment, action } = feedback;
    
    if (!this.feedbackData.has(recommendationId)) {
      this.feedbackData.set(recommendationId, []);
    }
    
    this.feedbackData.get(recommendationId).push({
      userId,
      rating,
      comment,
      action,
      timestamp: Date.now()
    });
    
    // Update user profile based on feedback
    const userProfile = this.getUserProfile(userId);
    userProfile.feedbackHistory.push({
      recommendationId,
      rating,
      timestamp: Date.now()
    });
    
    // Adjust recommendation algorithm based on feedback
    this.adaptToFeedback(recommendationId, feedback);
  }
  
  // Utility methods
  identifyRiskAreas(dimensions) {
    const risks = [];
    Object.entries(dimensions).forEach(([area, score]) => {
      if (score < 0.6) {
        risks.push({
          area,
          score,
          severity: score < 0.4 ? 'high' : 'medium'
        });
      }
    });
    return risks;
  }
  
  analyzeUserBehavior(userProfile, context) {
    return {
      avgTaskTime: userProfile.behavior?.avgTaskTime || 300, // 5 minutes default
      benchmarkTime: 240, // 4 minutes benchmark
      taskCount: userProfile.behavior?.taskCount || 10,
      efficiency: userProfile.behavior?.efficiency || 0.7
    };
  }
  
  generateWorkflowOptimizations(behaviorPatterns) {
    return [
      'Use keyboard shortcuts for common actions',
      'Batch similar tasks together',
      'Enable auto-save to reduce manual saves',
      'Use templates for recurring documents'
    ];
  }
  
  identifyAutomationOpportunities(userProfile, context) {
    return [
      {
        type: 'data_entry',
        name: 'Data Entry Tasks',
        description: 'Automate repetitive data entry with smart templates',
        feature: 'smart_templates',
        timeSavings: '2 hours/week',
        confidence: calculateConfidenceScore({}, { sampleSize: 5 }),
        impact: 'medium',
        effort: 'low'
      }
    ];
  }
  
  findUnderutilizedWidgets(widgetInteractions) {
    // Mock implementation - would analyze actual usage data
    return [
      {
        id: 'risk-heatmap',
        name: 'Risk Heatmap',
        suggestedUse: 'Monitor deal risks in real-time'
      }
    ];
  }
  
  generateOptimizedLayout(userProfile, patterns) {
    // Mock optimized layout based on usage patterns
    return {
      topRow: ['kpi-overview', 'pipeline-funnel'],
      middleRow: ['recent-deals', 'risk-heatmap'],
      bottomRow: ['tasks-quicklook', 'analytics-summary']
    };
  }
  
  identifyCollaborationOpportunities(teamData, userProfile) {
    return [
      {
        type: 'knowledge_transfer',
        title: 'Share Deal Insights',
        description: 'Your recent deal analysis could help team members with similar deals',
        participants: ['team_member_1', 'team_member_2'],
        topic: 'Deal valuation methodologies',
        confidence: calculateConfidenceScore({}, { sampleSize: 3 })
      }
    ];
  }
  
  filterRelevantTrends(trends, userProfile) {
    // Filter trends based on user role and interests
    return trends.filter(trend => 
      userProfile.expertise.some(exp => trend.category.toLowerCase().includes(exp.toLowerCase()))
    );
  }
  
  calculateUserAlignment(recommendation, userProfile) {
    // Simple alignment calculation based on user preferences and past feedback
    const roleAlignment = userProfile.role === 'analyst' && 
      recommendation.type === RECOMMENDATION_TYPES.DEAL_ACTION ? 0.8 : 0.5;
    
    const feedbackAlignment = userProfile.feedbackHistory
      .filter(f => f.rating >= 4)
      .length / Math.max(1, userProfile.feedbackHistory.length);
    
    return (roleAlignment + feedbackAlignment) / 2;
  }
  
  adaptToFeedback(recommendationId, feedback) {
    // Implement machine learning adaptation based on feedback
    // This would involve updating recommendation weights and rules
    console.log(`Adapting to feedback for recommendation ${recommendationId}:`, feedback);
  }
  
  generateCacheKey(context) {
    return `${context.userId || 'anon'}_${context.type || 'all'}_${context.dealId || 'no-deal'}`;
  }
  
  generateExplanation(recommendation, userProfile, context) {
    return {
      reasoning: `This recommendation is based on ${recommendation.type} analysis`,
      factors: [
        `Priority: ${recommendation.priority}`,
        `Confidence: ${Math.round((recommendation.confidence?.score || 0.5) * 100)}%`,
        `Impact: ${recommendation.impact}`,
        `Effort: ${recommendation.effort}`
      ],
      dataPoints: context.dataPoints || 'Limited data available',
      alternatives: []
    };
  }
  
  // Rule creation helpers
  createRiskMitigationRule() {
    return {
      condition: (context) => context.dealData && advancedDealScoring(context.dealData).score < 60,
      action: (context) => ({
        type: RECOMMENDATION_TYPES.RISK_MITIGATION,
        priority: PRIORITY_LEVELS.HIGH,
        title: 'Risk Mitigation Required'
      })
    };
  }
  
  createPerformanceRule() {
    return {
      condition: (context) => context.performanceMetrics && context.performanceMetrics.trend === 'declining',
      action: (context) => ({
        type: RECOMMENDATION_TYPES.PROCESS_IMPROVEMENT,
        priority: PRIORITY_LEVELS.MEDIUM,
        title: 'Performance Improvement Needed'
      })
    };
  }
  
  createWorkflowRule() {
    return {
      condition: (context) => context.workflowEfficiency && context.workflowEfficiency < 0.7,
      action: (context) => ({
        type: RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION,
        priority: PRIORITY_LEVELS.MEDIUM,
        title: 'Workflow Optimization Available'
      })
    };
  }
  
  createCollaborationRule() {
    return {
      condition: (context) => context.teamData && context.teamData.length > 1,
      action: (context) => ({
        type: RECOMMENDATION_TYPES.COLLABORATION,
        priority: PRIORITY_LEVELS.LOW,
        title: 'Collaboration Opportunity'
      })
    };
  }
  
  createMarketRule() {
    return {
      condition: (context) => context.marketData && context.marketData.trends,
      action: (context) => ({
        type: RECOMMENDATION_TYPES.MARKET_INSIGHT,
        priority: PRIORITY_LEVELS.MEDIUM,
        title: 'Market Trend Alert'
      })
    };
  }
}

// Singleton instance
const recommendationEngine = new RecommendationEngine();

// Export convenience functions
export function generateRecommendations(context = {}) {
  return recommendationEngine.generateRecommendations(context);
}

export function updateUserProfile(userId, updates) {
  return recommendationEngine.updateUserProfile(userId, updates);
}

export function provideFeedback(recommendationId, feedback) {
  return recommendationEngine.processFeedback(recommendationId, feedback);
}

export function getUserRecommendations(userId, options = {}) {
  return recommendationEngine.generateRecommendations({
    userId,
    ...options
  });
}

export function getDealRecommendations(dealId, dealData, options = {}) {
  return recommendationEngine.generateRecommendations({
    dealId,
    dealData,
    type: RECOMMENDATION_TYPES.DEAL_ACTION,
    ...options
  });
}

export function getWorkflowRecommendations(userId, options = {}) {
  return recommendationEngine.generateRecommendations({
    userId,
    type: RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION,
    ...options
  });
}

export function getDashboardRecommendations(userId, options = {}) {
  return recommendationEngine.generateRecommendations({
    userId,
    type: RECOMMENDATION_TYPES.DASHBOARD_WIDGET,
    ...options
  });
}

export { RECOMMENDATION_TYPES, PRIORITY_LEVELS };
export default recommendationEngine;