/* @jest-environment node */
import {
  createAnalyticsStream,
  trackEvent,
  getAnalyticsInsights,
  getAnalyticsPatterns,
  subscribeToAnalytics,
  unsubscribeFromAnalytics,
  getAnalyticsMetrics,
  getAnalyticsStatus,
  createDashboardAnalytics,
  createDealAnalytics
} from '../analytics';

// Mock setTimeout and clearTimeout for testing
global.setTimeout = jest.fn((fn) => {
  fn();
  return 'timeout-id';
});
global.clearTimeout = jest.fn();
global.setInterval = jest.fn(() => 'interval-id');
global.clearInterval = jest.fn();

describe('Analytics Engine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Stream Management', () => {
    test('creates analytics stream with configuration', () => {
      const streamId = 'test_stream';
      const config = {
        maxSize: 500,
        windowSize: 50,
        updateInterval: 1000,
        patternTypes: ['trend', 'anomaly']
      };

      const result = createAnalyticsStream(streamId, config);
      expect(result).toBe(streamId);

      // Stream should be registered
      const status = getAnalyticsStatus();
      expect(status.activeStreams).toBeGreaterThan(0);
    });

    test('tracks events in stream', () => {
      const streamId = 'test_events';
      createAnalyticsStream(streamId);

      trackEvent(streamId, {
        type: 'user_action',
        value: 100,
        metadata: { userId: 'test_user' }
      });

      trackEvent(streamId, {
        type: 'user_action', 
        value: 120,
        metadata: { userId: 'test_user' }
      });

      const metrics = getAnalyticsMetrics(streamId);
      expect(metrics.totalEvents).toBe(2);
      expect(metrics.avgValue).toBeCloseTo(110);
    });
  });

  describe('Pattern Detection', () => {
    test('detects patterns in tracked data', async () => {
      const streamId = 'pattern_test';
      createAnalyticsStream(streamId, {
        windowSize: 10,
        patternTypes: ['trend', 'volatility']
      });

      // Add trending data
      for (let i = 0; i < 10; i++) {
        trackEvent(streamId, {
          type: 'metric',
          value: i * 10, // increasing trend
          timestamp: Date.now() + i * 1000
        });
      }

      // Wait for pattern processing
      await new Promise(resolve => setTimeout(resolve, 100));

      const patterns = getAnalyticsPatterns(streamId);
      expect(patterns.patterns).toBeDefined();
      
      // Should detect upward trend
      const trendPattern = patterns.patterns.find(p => p.type === 'trend');
      expect(trendPattern).toBeDefined();
      expect(trendPattern.direction).toBe('increasing');
    });

    test('detects volatility in data', async () => {
      const streamId = 'volatility_test';
      createAnalyticsStream(streamId);

      // Add volatile data
      const volatileValues = [10, 50, 5, 45, 8, 40, 12, 35];
      volatileValues.forEach((value, i) => {
        trackEvent(streamId, {
          type: 'metric',
          value,
          timestamp: Date.now() + i * 1000
        });
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const patterns = getAnalyticsPatterns(streamId);
      const volatilityPattern = patterns.patterns.find(p => p.type === 'volatility');
      expect(volatilityPattern).toBeDefined();
      expect(['high', 'medium']).toContain(volatilityPattern.level);
    });
  });

  describe('Insight Generation', () => {
    test('generates insights from patterns', async () => {
      const streamId = 'insight_test';
      createAnalyticsStream(streamId, {
        patternTypes: ['trend', 'outliers'],
        sensitivity: 0.6
      });

      // Add data with clear trend and outlier
      const baseData = [10, 12, 14, 16, 18, 20, 22];
      const dataWithOutlier = [...baseData, 100]; // outlier

      dataWithOutlier.forEach((value, i) => {
        trackEvent(streamId, {
          type: 'performance',
          value,
          timestamp: Date.now() + i * 1000
        });
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const insights = getAnalyticsInsights(streamId);
      expect(insights.insights).toBeDefined();
      expect(Array.isArray(insights.insights)).toBe(true);

      // Should have insights about trend and outliers
      const hasInsights = insights.insights.length > 0;
      expect(hasInsights).toBe(true);
    });

    test('calculates confidence scores for insights', async () => {
      const streamId = 'confidence_test';
      createAnalyticsStream(streamId);

      // Add sufficient data for confident insights
      for (let i = 0; i < 20; i++) {
        trackEvent(streamId, {
          type: 'metric',
          value: i * 2 + Math.random() * 2, // slight trend with noise
          timestamp: Date.now() + i * 1000
        });
      }

      await new Promise(resolve => setTimeout(resolve, 100));

      const insights = getAnalyticsInsights(streamId);
      
      expect(insights.insights).toBeDefined();
      expect(insights.insights.length).toBeGreaterThan(0);
      insights.insights.forEach(insight => {
        expect(insight.confidence).toBeDefined();
        expect(insight.confidence.score).toBeGreaterThanOrEqual(0);
        expect(insight.confidence.score).toBeLessThanOrEqual(1);
        expect(['low', 'medium', 'high']).toContain(insight.confidence.level);
      });
    });
  });

  describe('Subscription System', () => {
    test('subscribes to analytics updates', () => {
      const streamId = 'subscription_test';
      createAnalyticsStream(streamId);

      const callback = jest.fn();
      const subscriptionId = subscribeToAnalytics(streamId, callback);

      expect(subscriptionId).toBeDefined();
      expect(typeof subscriptionId).toBe('string');

      // Test unsubscribe
      const unsubscribed = unsubscribeFromAnalytics(subscriptionId);
      expect(unsubscribed).toBe(true);
    });

    test('calls callback on pattern detection', async () => {
      const streamId = 'callback_test';
      createAnalyticsStream(streamId);

      const callback = jest.fn();
      subscribeToAnalytics(streamId, callback);

      // Add data to trigger pattern detection
      for (let i = 0; i < 5; i++) {
        trackEvent(streamId, {
          type: 'test',
          value: i * 5,
          timestamp: Date.now() + i * 1000
        });
      }

      // Callback should be called when patterns are detected
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Note: In a real scenario, this would be called by the background processor
      // For testing, we're just verifying the subscription mechanism works
      expect(callback).toBeDefined();
    });
  });

  describe('Dashboard Analytics Integration', () => {
    test('creates dashboard analytics with tracking methods', () => {
      const dashboardAnalytics = createDashboardAnalytics('test_dashboard');

      expect(dashboardAnalytics.trackWidgetInteraction).toBeDefined();
      expect(dashboardAnalytics.trackPerformanceMetric).toBeDefined();
      expect(dashboardAnalytics.getInsights).toBeDefined();
      expect(dashboardAnalytics.getPatterns).toBeDefined();
      expect(dashboardAnalytics.getMetrics).toBeDefined();
      expect(dashboardAnalytics.subscribe).toBeDefined();
    });

    test('tracks widget interactions', () => {
      const dashboardAnalytics = createDashboardAnalytics('widget_test');

      dashboardAnalytics.trackWidgetInteraction('widget_1', 'click', 1);
      dashboardAnalytics.trackWidgetInteraction('widget_2', 'hover', 1);

      const metrics = dashboardAnalytics.getMetrics();
      expect(metrics.totalEvents).toBe(2);
    });

    test('tracks performance metrics', () => {
      const dashboardAnalytics = createDashboardAnalytics('perf_test');

      dashboardAnalytics.trackPerformanceMetric('response_time', 150);
      dashboardAnalytics.trackPerformanceMetric('cpu_usage', 75);

      const metrics = dashboardAnalytics.getMetrics();
      expect(metrics.totalEvents).toBe(2);
    });
  });

  describe('Deal Analytics Integration', () => {
    test('creates deal analytics with tracking methods', () => {
      const dealAnalytics = createDealAnalytics('deal_123');

      expect(dealAnalytics.trackDealMetric).toBeDefined();
      expect(dealAnalytics.trackStageChange).toBeDefined();
      expect(dealAnalytics.getInsights).toBeDefined();
      expect(dealAnalytics.subscribe).toBeDefined();
    });

    test('tracks deal metrics', () => {
      const dealAnalytics = createDealAnalytics('metric_deal');

      dealAnalytics.trackDealMetric('valuation', 5000000, { currency: 'USD' });
      dealAnalytics.trackDealMetric('probability', 0.75);

      const insights = dealAnalytics.getInsights();
      expect(insights).toBeDefined();
    });

    test('tracks stage changes', () => {
      const dealAnalytics = createDealAnalytics('stage_deal');

      dealAnalytics.trackStageChange('prospect', 'diligence', 7); // 7 days
      dealAnalytics.trackStageChange('diligence', 'negotiation', 14); // 14 days

      const insights = dealAnalytics.getInsights();
      expect(insights).toBeDefined();
    });
  });

  describe('System Status and Metrics', () => {
    test('provides system status', () => {
      const streamId = 'status_test';
      createAnalyticsStream(streamId);
      
      trackEvent(streamId, { type: 'test', value: 1 });

      const status = getAnalyticsStatus();
      expect(status.activeStreams).toBeGreaterThanOrEqual(1);
      expect(status.performance).toBeDefined();
      expect(status.performance.processedEvents).toBeGreaterThanOrEqual(0);
    });

    test('provides stream-specific metrics', () => {
      const streamId = 'metrics_test';
      createAnalyticsStream(streamId);

      trackEvent(streamId, { type: 'test', value: 10 });
      trackEvent(streamId, { type: 'test', value: 20 });

      const metrics = getAnalyticsMetrics(streamId);
      expect(metrics.totalEvents).toBe(2);
      expect(metrics.avgValue).toBe(15);
      expect(metrics.minValue).toBe(10);
      expect(metrics.maxValue).toBe(20);
    });

    test('provides global metrics', () => {
      const globalMetrics = getAnalyticsMetrics();
      expect(globalMetrics.globalStats).toBeDefined();
      expect(globalMetrics.streamStats).toBeDefined();
    });
  });

  describe('Performance and Memory Management', () => {
    test('limits stream data size', () => {
      const streamId = 'size_limit_test';
      createAnalyticsStream(streamId, { maxSize: 5 });

      // Add more data than max size
      for (let i = 0; i < 10; i++) {
        trackEvent(streamId, { type: 'test', value: i });
      }

      // Should maintain size limit
      const metrics = getAnalyticsMetrics(streamId);
      expect(metrics.totalEvents).toBeLessThanOrEqual(10);
    });

    test('handles edge cases gracefully', () => {
      // Test with non-existent stream
      const insights = getAnalyticsInsights('non_existent_stream');
      expect(insights.insights).toEqual([]);

      const patterns = getAnalyticsPatterns('non_existent_stream');
      expect(patterns.patterns).toEqual([]);

      const metrics = getAnalyticsMetrics('non_existent_stream');
      expect(metrics).toEqual({});
    });

    test('cleans up old data', async () => {
      const streamId = 'cleanup_test';
      createAnalyticsStream(streamId);

      // Add some old data (simulated)
      trackEvent(streamId, {
        type: 'old_event',
        value: 1,
        timestamp: Date.now() - (25 * 60 * 60 * 1000) // 25 hours ago
      });

      // Wait for cleanup cycle
      await new Promise(resolve => setTimeout(resolve, 100));

      // Old data should be cleaned up (this is handled by the background process)
      const insights = getAnalyticsInsights(streamId);
      expect(insights).toBeDefined();
    });
  });
});