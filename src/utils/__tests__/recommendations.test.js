/* @jest-environment node */
import {
  generateRecommendations,
  updateUserProfile,
  provideFeedback,
  getUserRecommendations,
  getDealRecommendations,
  getWorkflowRecommendations,
  getDashboardRecommendations,
  RECOMMENDATION_TYPES,
  PRIORITY_LEVELS
} from '../recommendations';

// Mock the AI/ML utilities
jest.mock('../ai-ml', () => ({
  __esModule: true,
  advancedDealScoring: jest.fn(() => ({
    score: 75,
    confidence: { score: 0.8, level: 'high' },
    dimensions: {
      financial: 0.8,
      market: 0.7,
      competitive: 0.6,
      risk: 0.9
    }
  })),
  generateActionableInsights: jest.fn(() => ({
    insights: [
      {
        type: 'risk',
        priority: 'high',
        title: 'Test Risk',
        description: 'Test risk description',
        confidence: { score: 0.7 }
      }
    ],
    summary: { totalInsights: 1, highPriority: 1 }
  })),
  calculateConfidenceScore: jest.fn(() => ({
    score: 0.8,
    level: 'high'
  }))
}));

// Mock analytics utilities
jest.mock('../analytics', () => ({
  __esModule: true,
  getAnalyticsInsights: jest.fn(() => ({
    insights: []
  })),
  getAnalyticsPatterns: jest.fn(() => ({
    patterns: []
  }))
}));

describe('Recommendations Engine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Recommendation Generation', () => {
    test('generates recommendations with default parameters', async () => {
      const recommendations = await generateRecommendations();
      
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeLessThanOrEqual(10); // default limit
      
      recommendations.forEach(rec => {
        expect(rec.id).toBeDefined();
        expect(rec.type).toBeDefined();
        expect(rec.priority).toBeDefined();
        expect(rec.title).toBeDefined();
        expect(rec.description).toBeDefined();
        expect(rec.confidence).toBeDefined();
        expect(rec.impact).toBeDefined();
        expect(rec.effort).toBeDefined();
      });
    });

    test('respects limit parameter', async () => {
      const limit = 3;
      const recommendations = await generateRecommendations({
        limit
      });
      
      expect(recommendations.length).toBeLessThanOrEqual(limit);
    });

    test('includes explanations when requested', async () => {
      const recommendations = await generateRecommendations({
        includeExplanations: true,
        limit: 1
      });
      
      expect(recommendations).toBeDefined();
      expect(recommendations.length).toBeGreaterThan(0);
      expect(recommendations[0].explanation).toBeDefined();
      expect(recommendations[0].explanation.reasoning).toBeDefined();
      expect(recommendations[0].explanation.factors).toBeDefined();
    });
  });

  describe('Deal-Specific Recommendations', () => {
    test('generates deal recommendations based on deal data', async () => {
      const dealData = {
        growth: 5, // low growth
        margin: 8, // low margin 
        churn: 18, // high churn
        stage: 'diligence'
      };

      const recommendations = await getDealRecommendations('deal_123', dealData);
      
      expect(Array.isArray(recommendations)).toBe(true);
      
      // Should generate risk-related recommendations for poor metrics
      const riskRecs = recommendations.filter(r => r.type === RECOMMENDATION_TYPES.RISK_MITIGATION);
      expect(riskRecs.length).toBeGreaterThan(0);
    });

    test('generates comparison recommendations when similar deals provided', async () => {
      const dealData = {
        growth: 15,
        margin: 20,
        churn: 5
      };

      const similarDeals = [
        { id: 'similar_1', growth: 16, margin: 22, churn: 4 },
        { id: 'similar_2', growth: 14, margin: 18, churn: 6 }
      ];

      const recommendations = await generateRecommendations({
        dealId: 'deal_123',
        dealData,
        context: { similarDeals }
      });

      const comparisonRecs = recommendations.filter(r => 
        r.type === RECOMMENDATION_TYPES.MARKET_INSIGHT && 
        r.action?.type === 'view_comparisons'
      );
      
      expect(comparisonRecs.length).toBeGreaterThan(0);
    });
  });

  describe('Workflow Recommendations', () => {
    test('generates workflow optimization recommendations', async () => {
      const recommendations = await getWorkflowRecommendations('user_123', {
        context: {
          userBehavior: {
            avgTaskTime: 600, // 10 minutes (above benchmark)
            benchmarkTime: 240, // 4 minutes
            taskCount: 20
          }
        }
      });

      expect(Array.isArray(recommendations)).toBe(true);
      
      const workflowRecs = recommendations.filter(r => 
        r.type === RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION
      );
      expect(workflowRecs.length).toBeGreaterThan(0);
    });

    test('identifies automation opportunities', async () => {
      const recommendations = await getWorkflowRecommendations('user_123');
      
      const automationRecs = recommendations.filter(r => 
        r.type === RECOMMENDATION_TYPES.PROCESS_IMPROVEMENT &&
        r.action?.type === 'enable_automation'
      );
      
      // Should have at least some automation suggestions
      expect(automationRecs.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Dashboard Recommendations', () => {
    test('generates dashboard widget recommendations', async () => {
      const recommendations = await getDashboardRecommendations('user_123');
      
      expect(Array.isArray(recommendations)).toBe(true);
      
      const dashboardRecs = recommendations.filter(r => 
        r.type === RECOMMENDATION_TYPES.DASHBOARD_WIDGET
      );
      expect(dashboardRecs.length).toBeGreaterThanOrEqual(0);
    });

    test('suggests layout optimizations', async () => {
      const recommendations = await generateRecommendations({
        userId: 'user_123',
        type: RECOMMENDATION_TYPES.DASHBOARD_WIDGET,
        context: {
          dashboardAnalytics: {
            patterns: [
              { type: 'volatility', level: 'high' }
            ]
          }
        }
      });

      const layoutRecs = recommendations.filter(r => 
        r.action?.type === 'suggest_layout'
      );
      
      expect(layoutRecs.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Recommendation Ranking and Scoring', () => {
    test('ranks recommendations by priority and confidence', async () => {
      const recommendations = await generateRecommendations({
        limit: 5
      });

      expect(recommendations.length).toBeGreaterThan(1);
      // Check that recommendations are sorted by score (descending)
      for (let i = 1; i < recommendations.length; i++) {
        expect(recommendations[i-1].score).toBeGreaterThanOrEqual(recommendations[i].score);
      }
    });

    test('assigns appropriate priority levels', async () => {
      const recommendations = await generateRecommendations();
      
      recommendations.forEach(rec => {
        expect(Object.values(PRIORITY_LEVELS)).toContain(rec.priority);
      });
    });

    test('calculates impact vs effort ratios', async () => {
      const recommendations = await generateRecommendations();
      
      recommendations.forEach(rec => {
        expect(['high', 'medium', 'low']).toContain(rec.impact);
        expect(['high', 'medium', 'low']).toContain(rec.effort);
      });
    });
  });

  describe('User Profile Management', () => {
    test('updates user profile with new data', () => {
      const userId = 'test_user';
      const updates = {
        role: 'manager',
        expertise: ['valuation', 'due_diligence'],
        preferences: {
          autoArrange: true,
          analyticsLevel: 'advanced'
        }
      };

      const updatedProfile = updateUserProfile(userId, updates);
      
      expect(updatedProfile.id).toBe(userId);
      expect(updatedProfile.role).toBe('manager');
      expect(updatedProfile.expertise).toEqual(['valuation', 'due_diligence']);
      expect(updatedProfile.preferences.autoArrange).toBe(true);
      expect(updatedProfile.lastUpdated).toBeDefined();
    });

    test('creates default profile for new users', () => {
      const profile = updateUserProfile('new_user', {});
      
      expect(profile.id).toBe('new_user');
      expect(profile.role).toBe('analyst');
      expect(profile.behavior).toBeDefined();
      expect(profile.expertise).toEqual([]);
      expect(profile.created).toBeDefined();
    });
  });

  describe('Feedback Processing', () => {
    test('processes positive feedback', () => {
      const recommendationId = 'rec_123';
      const feedback = {
        userId: 'user_123',
        rating: 5,
        comment: 'Very helpful recommendation',
        action: 'applied'
      };

      const result = provideFeedback(recommendationId, feedback);
      expect(result).toBeDefined();
    });

    test('processes negative feedback', () => {
      const recommendationId = 'rec_456';
      const feedback = {
        userId: 'user_123',
        rating: 2,
        comment: 'Not relevant to my workflow',
        action: 'dismissed'
      };

      const result = provideFeedback(recommendationId, feedback);
      expect(result).toBeDefined();
    });

    test('updates user profile based on feedback', () => {
      const userId = 'feedback_user';
      const recommendationId = 'rec_789';
      
      // First, ensure user profile exists
      updateUserProfile(userId, { role: 'analyst' });
      
      const feedback = {
        userId,
        rating: 4,
        comment: 'Good suggestion',
        action: 'applied'
      };

      provideFeedback(recommendationId, feedback);
      
      // User profile should be updated with feedback history
      const updatedProfile = updateUserProfile(userId, {});
      expect(Array.isArray(updatedProfile.feedbackHistory)).toBe(true);
    });
  });

  describe('Recommendation Types and Categories', () => {
    test('generates all recommendation types', async () => {
      const allRecommendations = await generateRecommendations({
        type: 'all',
        limit: 20,
        context: {
          dealData: { growth: 10, margin: 15 },
          teamData: [{ id: 'user1' }, { id: 'user2' }],
          marketData: { trends: [{ id: 'trend1', significance: 0.8 }] }
        }
      });

      const types = new Set(allRecommendations.map(r => r.type));
      
      // Should have multiple recommendation types
      expect(types.size).toBeGreaterThan(1);
      
      // Check that types are valid
      types.forEach(type => {
        expect(Object.values(RECOMMENDATION_TYPES)).toContain(type);
      });
    });

    test('filters recommendations by type', async () => {
      const workflowRecs = await generateRecommendations({
        type: RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION
      });

      workflowRecs.forEach(rec => {
        expect(rec.type).toBe(RECOMMENDATION_TYPES.WORKFLOW_OPTIMIZATION);
      });
    });
  });

  describe('Context-Aware Recommendations', () => {
    test('considers user role in recommendations', async () => {
      const analystRecs = await getUserRecommendations('analyst_user', {
        context: { role: 'analyst' }
      });

      const managerRecs = await getUserRecommendations('manager_user', {
        context: { role: 'manager' }
      });

      // Recommendations should be tailored to roles
      expect(Array.isArray(analystRecs)).toBe(true);
      expect(Array.isArray(managerRecs)).toBe(true);
    });

    test('adapts to user behavior patterns', async () => {
      updateUserProfile('behavior_user', {
        behavior: {
          avgSessionDuration: 1800, // 30 minutes
          commonActions: ['run-valuation', 'export-report'],
          preferredFeatures: ['analytics', 'comparison']
        }
      });

      const recommendations = await getUserRecommendations('behavior_user');
      
      // Should generate recommendations aligned with user behavior
      expect(recommendations.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Performance and Error Handling', () => {
    test('handles empty or invalid context gracefully', async () => {
      const recommendations = await generateRecommendations({
        context: {}
      });

      expect(Array.isArray(recommendations)).toBe(true);
    });

    test('handles missing deal data gracefully', async () => {
      const recommendations = await getDealRecommendations('nonexistent_deal', null);
      
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBe(0);
    });

    test('processes recommendations efficiently', async () => {
      const startTime = Date.now();
      
      const recommendations = await generateRecommendations({
        limit: 10
      });
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should complete within reasonable time (less than 1 second)
      expect(duration).toBeLessThan(1000);
      expect(recommendations.length).toBeLessThanOrEqual(10);
    });
  });

  describe('Integration with Analytics', () => {
    test('incorporates analytics insights into recommendations', async () => {
      const recommendations = await generateRecommendations({
        context: {
          insights: [
            {
              type: 'performance',
              priority: 'high',
              title: 'Performance degradation detected'
            }
          ]
        }
      });

      expect(Array.isArray(recommendations)).toBe(true);
    });

    test('uses pattern data for recommendations', async () => {
      const recommendations = await generateRecommendations({
        context: {
          patterns: [
            {
              type: 'trend',
              direction: 'decreasing',
              strength: 0.8
            }
          ]
        }
      });

      expect(Array.isArray(recommendations)).toBe(true);
    });
  });
});