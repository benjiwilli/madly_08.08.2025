/**
 * Real Analytics Service
 * Replaces mock data generation with actual analytics based on real user behavior and data
 */

import dealService from './dealService';
import { listTasks } from './taskRepo';
import { trackEvent } from './analytics';

class RealAnalyticsService {
  constructor() {
    this.userBehavior = new Map();
    this.sessionData = new Map();
    this.performanceMetrics = new Map();
    this.insightsCache = new Map();
    this.cacheExpiry = 30000; // 30 seconds
  }

  // Track real user interactions
  trackUserInteraction(userId, interaction) {
    const now = Date.now();
    const session = this.getOrCreateSession(userId);
    
    // Track interaction
    session.interactions.push({
      ...interaction,
      timestamp: now
    });

    // Update session metrics
    session.lastActivity = now;
    session.totalInteractions++;
    
    // Track specific interaction types
    if (interaction.type === 'widget_interaction') {
      session.widgetInteractions[interaction.widgetId] = 
        (session.widgetInteractions[interaction.widgetId] || 0) + 1;
    }

    // Send to analytics engine
    trackEvent('user_behavior', {
      userId,
      ...interaction,
      timestamp: now
    });
  }

  // Get or create user session
  getOrCreateSession(userId) {
    if (!this.sessionData.has(userId)) {
      this.sessionData.set(userId, {
        startTime: Date.now(),
        lastActivity: Date.now(),
        totalInteractions: 0,
        interactions: [],
        widgetInteractions: {},
        pageViews: {},
        performanceMetrics: []
      });
    }
    return this.sessionData.get(userId);
  }

  // Generate real insights based on actual data
  async generateRealInsights(userId, streamId = 'dashboard_main') {
    const cacheKey = `${userId}_${streamId}`;
    const cached = this.insightsCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.insights;
    }

    try {
      const insights = await this.analyzeUserBehavior(userId);
      this.insightsCache.set(cacheKey, {
        insights,
        timestamp: Date.now()
      });
      
      return insights;
    } catch (error) {
      console.error('Error generating real insights:', error);
      return this.generateFallbackInsights();
    }
  }

  // Analyze actual user behavior
  async analyzeUserBehavior(userId) {
    const session = this.sessionData.get(userId);
    const insights = [];

    if (!session) {
      return this.generateFallbackInsights();
    }

    // Get real deal data for context
    const dealsResult = await dealService.getDeals({ limit: 50 });
    const deals = dealsResult.success ? dealsResult.data : [];
    
    // Get real task data
    const tasks = listTasks({ limit: 50 });

    // Analyze widget usage patterns
    const widgetUsage = session.widgetInteractions;
    const mostUsedWidget = Object.entries(widgetUsage)
      .sort(([,a], [,b]) => b - a)[0];
    
    const leastUsedWidget = Object.entries(widgetUsage)
      .sort(([,a], [,b]) => a - b)[0];

    if (mostUsedWidget && mostUsedWidget[1] > 5) {
      insights.push({
        id: 'high_widget_usage',
        type: 'performance',
        title: 'High Widget Engagement',
        message: `You're actively using the ${mostUsedWidget[0]} widget`,
        confidence: 0.85,
        actionable: true,
        action: {
          type: 'optimize_layout',
          widgetId: mostUsedWidget[0]
        }
      });
    }

    if (leastUsedWidget && leastUsedWidget[1] === 0) {
      insights.push({
        id: 'unused_widget',
        type: 'optimization',
        title: 'Unused Widget Detected',
        message: `Consider removing or replacing the ${leastUsedWidget[0]} widget`,
        confidence: 0.75,
        actionable: true,
        action: {
          type: 'suggest_removal',
          widgetId: leastUsedWidget[0]
        }
      });
    }

    // Analyze session patterns
    const sessionDuration = Date.now() - session.startTime;
    const avgInteractionTime = sessionDuration / Math.max(session.totalInteractions, 1);
    
    if (avgInteractionTime < 5000) { // Less than 5 seconds per interaction
      insights.push({
        id: 'rapid_interactions',
        type: 'behavior',
        title: 'Rapid Interaction Pattern',
        message: 'You\'re interacting quickly - consider enabling auto-refresh for real-time data',
        confidence: 0.70,
        actionable: true,
        action: {
          type: 'enable_auto_refresh'
        }
      });
    }

    // Analyze deal pipeline insights
    if (deals.length > 0) {
      const activeDeals = deals.filter(d => ['active', 'pending'].includes(d.status));
      const completedDeals = deals.filter(d => d.status === 'completed');
      
      if (activeDeals.length > 10) {
        insights.push({
          id: 'large_pipeline',
          type: 'business',
          title: 'Large Active Pipeline',
          message: `You have ${activeDeals.length} active deals - consider prioritizing high-value opportunities`,
          confidence: 0.80,
          actionable: true,
          action: {
            type: 'prioritize_deals',
            count: activeDeals.length
          }
        });
      }

      if (completedDeals.length > 0) {
        const avgDealValue = completedDeals.reduce((sum, d) => sum + (d.estimated_value || 0), 0) / completedDeals.length;
        if (avgDealValue > 100000000) { // $100M+
          insights.push({
            id: 'high_value_deals',
            type: 'business',
            title: 'High-Value Deal Portfolio',
            message: `Average deal value is ${this.formatCurrency(avgDealValue)} - focus on maintaining quality`,
            confidence: 0.90,
            actionable: true,
            action: {
              type: 'quality_focus'
            }
          });
        }
      }
    }

    // Analyze task insights
    if (tasks.length > 0) {
      const pendingTasks = tasks.filter(t => ['todo', 'in_progress'].includes(t.status));
      const urgentTasks = tasks.filter(t => t.priority === 'urgent');
      
      if (urgentTasks.length > 5) {
        insights.push({
          id: 'urgent_tasks',
          type: 'workflow',
          title: 'High Urgent Task Load',
          message: `You have ${urgentTasks.length} urgent tasks - consider delegation or reprioritization`,
          confidence: 0.85,
          actionable: true,
          action: {
            type: 'delegate_tasks',
            count: urgentTasks.length
          }
        });
      }

      if (pendingTasks.length > 20) {
        insights.push({
          id: 'task_overload',
          type: 'workflow',
          title: 'Task Overload Warning',
          message: `You have ${pendingTasks.length} pending tasks - consider batch processing`,
          confidence: 0.75,
          actionable: true,
          action: {
            type: 'batch_process',
            count: pendingTasks.length
          }
        });
      }
    }

    // Performance insights
    const performanceIssues = this.analyzePerformance(userId);
    insights.push(...performanceIssues);

    return insights;
  }

  // Analyze performance metrics
  analyzePerformance(userId) {
    const session = this.sessionData.get(userId);
    const insights = [];

    if (!session || session.performanceMetrics.length === 0) {
      return insights;
    }

    const recentMetrics = session.performanceMetrics
      .filter(m => Date.now() - m.timestamp < 300000) // Last 5 minutes
      .slice(-10); // Last 10 metrics

    if (recentMetrics.length === 0) return insights;

    const avgLoadTime = recentMetrics.reduce((sum, m) => sum + (m.loadTime || 0), 0) / recentMetrics.length;
    const avgResponseTime = recentMetrics.reduce((sum, m) => sum + (m.responseTime || 0), 0) / recentMetrics.length;

    if (avgLoadTime > 2000) { // > 2 seconds
      insights.push({
        id: 'slow_loading',
        type: 'performance',
        title: 'Slow Page Loading',
        message: `Average load time is ${Math.round(avgLoadTime)}ms - consider optimizing data queries`,
        confidence: 0.80,
        actionable: true,
        action: {
          type: 'optimize_queries'
        }
      });
    }

    if (avgResponseTime > 1000) { // > 1 second
      insights.push({
        id: 'slow_responses',
        type: 'performance',
        title: 'Slow API Responses',
        message: `Average response time is ${Math.round(avgResponseTime)}ms - check server performance`,
        confidence: 0.75,
        actionable: true,
        action: {
          type: 'check_server'
        }
      });
    }

    return insights;
  }

  // Generate fallback insights when real data is unavailable
  generateFallbackInsights() {
    return [
      {
        id: 'welcome_insight',
        type: 'welcome',
        title: 'Welcome to Real Analytics',
        message: 'Your personalized insights will appear here as you interact with the dashboard',
        confidence: 0.95,
        actionable: false
      }
    ];
  }

  // Track performance metrics
  trackPerformance(userId, metrics) {
    const session = this.getOrCreateSession(userId);
    session.performanceMetrics.push({
      ...metrics,
      timestamp: Date.now()
    });

    // Keep only recent metrics
    const fiveMinutesAgo = Date.now() - 300000;
    session.performanceMetrics = session.performanceMetrics
      .filter(m => m.timestamp > fiveMinutesAgo);
  }

  // Get user behavior summary
  getUserBehaviorSummary(userId) {
    const session = this.sessionData.get(userId);
    if (!session) return null;

    const now = Date.now();
    const sessionDuration = now - session.startTime;
    const minutesActive = Math.round(sessionDuration / 60000);

    return {
      sessionDuration: minutesActive,
      totalInteractions: session.totalInteractions,
      interactionRate: session.totalInteractions / Math.max(minutesActive, 1),
      topWidgets: Object.entries(session.widgetInteractions)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([widget, count]) => ({ widget, count })),
      lastActivity: new Date(session.lastActivity).toISOString()
    };
  }

  // Get real-time metrics
  async getRealTimeMetrics() {
    try {
      // Get real data counts
      const dealsResult = await dealService.getDeals({ limit: 1 });
      const totalDeals = dealsResult.success ? dealsResult.data?.length || 0 : 0;
      
      const tasks = listTasks();
      const totalTasks = tasks.length;
      const pendingTasks = tasks.filter(t => ['todo', 'in_progress'].includes(t.status)).length;

      // Calculate active users (simplified)
      const activeUsers = this.sessionData.size;
      const activeSessions = Array.from(this.sessionData.values())
        .filter(s => Date.now() - s.lastActivity < 300000).length; // Active in last 5 minutes

      return {
        activeUsers,
        activeSessions,
        totalDeals,
        totalTasks,
        pendingTasks,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Error getting real-time metrics:', error);
      return {
        activeUsers: 0,
        activeSessions: 0,
        totalDeals: 0,
        totalTasks: 0,
        pendingTasks: 0,
        timestamp: Date.now()
      };
    }
  }

  // Format currency helper
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  // Clean up old data
  cleanup() {
    const now = Date.now();
    const oneHourAgo = now - 3600000;

    // Clean up old sessions
    for (const [userId, session] of this.sessionData.entries()) {
      if (session.lastActivity < oneHourAgo) {
        this.sessionData.delete(userId);
      }
    }

    // Clean up old cache entries
    for (const [key, entry] of this.insightsCache.entries()) {
      if (now - entry.timestamp > this.cacheExpiry) {
        this.insightsCache.delete(key);
      }
    }
  }
}

// Create singleton instance
const realAnalyticsService = new RealAnalyticsService();

// Export functions
export const trackRealInteraction = (userId, interaction) => {
  realAnalyticsService.trackUserInteraction(userId, interaction);
};

export const getRealInsights = (userId, streamId) => {
  return realAnalyticsService.generateRealInsights(userId, streamId);
};

export const trackRealPerformance = (userId, metrics) => {
  realAnalyticsService.trackPerformance(userId, metrics);
};

export const getUserBehaviorSummary = (userId) => {
  return realAnalyticsService.getUserBehaviorSummary(userId);
};

export const getRealTimeMetrics = () => {
  return realAnalyticsService.getRealTimeMetrics();
};

export const cleanupAnalytics = () => {
  realAnalyticsService.cleanup();
};

// Auto-cleanup every 5 minutes
setInterval(cleanupAnalytics, 300000); 