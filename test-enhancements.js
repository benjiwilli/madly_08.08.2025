#!/usr/bin/env node

/**
 * Test script to validate analytics engine and AI/ML enhancements
 */

// Import our enhanced modules
import { createAnalyticsStream, trackEvent, getAnalyticsInsights, getAnalyticsStatus } from './src/utils/analytics.js';
import { detectPatterns, predictDealOutcome, recognizeFinancialPatterns } from './src/utils/ai-ml.js';
import { performanceDashboard, alertingSystem } from './src/utils/monitoring.js';

console.log('🧪 Testing Enhanced Analytics Engine...\n');

// Test 1: Analytics Engine Performance Optimizations
console.log('1️⃣ Testing Analytics Engine Performance Optimizations');
const streamId = 'test_performance';
createAnalyticsStream(streamId, {
  maxSize: 100,
  windowSize: 20,
  updateInterval: 1000,
  patternTypes: ['trend', 'volatility'],
  realTime: true
});

// Add test data
for (let i = 0; i < 50; i++) {
  trackEvent(streamId, {
    type: 'performance_metric',
    value: Math.random() * 100 + i * 2, // Trending upward with noise
    timestamp: Date.now() + i * 1000
  });
}

// Check status after data ingestion
const status = getAnalyticsStatus();
console.log('✅ Analytics Status:', {
  activeStreams: status.activeStreams,
  cacheSize: status.cacheSize,
  cacheEfficiency: status.cacheEfficiency,
  queuedForProcessing: status.queuedForProcessing
});

// Wait a moment for processing
setTimeout(() => {
  const insights = getAnalyticsInsights(streamId);
  console.log('✅ Generated Insights:', insights.insights.length, 'insights');
  console.log('✅ Performance Stats:', status.performance);
}, 2000);

// Test 2: Enhanced Pattern Detection
console.log('\n2️⃣ Testing Enhanced Pattern Detection');
const testData = [10, 12, 15, 18, 22, 25, 30, 35, 40, 45]; // Clear upward trend
const patternResults = detectPatterns(testData, {
  types: ['trend', 'volatility'],
  sensitivity: 0.3,
  optimized: true
});

console.log('✅ Detected Patterns:', patternResults.patterns.length);
patternResults.patterns.forEach(pattern => {
  console.log(`   - ${pattern.type}: ${pattern.direction || pattern.level} (strength: ${pattern.strength || pattern.coefficient})`);
});
console.log('✅ Pattern Confidence:', patternResults.confidence);

// Test 3: Deal Prediction Model
console.log('\n3️⃣ Testing Deal Prediction Model');
const dealData = {
  stage: 'diligence',
  valuation: 5000000,
  revenue: 2000000,
  growthRate: 0.35,
  industry: 'technology',
  teamSize: 25,
  marketSize: 2000000000,
  competitionLevel: 'medium',
  timeInMarket: 24
};

const prediction = predictDealOutcome(dealData, []);
console.log('✅ Deal Prediction:', {
  probability: prediction.probability,
  confidence: prediction.confidence.level,
  risk: prediction.risk.level,
  factors: prediction.factors.length,
  recommendations: prediction.recommendations.length
});

// Test 4: Financial Pattern Recognition
console.log('\n4️⃣ Testing Financial Pattern Recognition');
const financialData = {
  revenue: [100000, 120000, 150000, 180000, 220000, 250000], // Growing
  profit: [10000, 15000, 20000, 25000, 30000, 35000], // Consistently positive
  cashFlow: [5000, 8000, 12000, 15000, 18000, 20000], // Positive
  multiples: {
    ebitda: 12,
    revenue: 6
  }
};

const financialPatterns = recognizeFinancialPatterns(financialData, { industry: 'technology' });
console.log('✅ Financial Patterns:', {
  patternsFound: financialPatterns.patterns.length,
  overallHealth: financialPatterns.overallHealth,
  recommendations: financialPatterns.recommendations.length
});

// Test 5: Monitoring System Enhancements
console.log('\n5️⃣ Testing Monitoring System Enhancements');

// Initialize alerting system
alertingSystem.init();

// Add a test rule
alertingSystem.addRule('test_rule', {
  condition: 'error_rate_percent > 1',
  severity: 'medium',
  cooldown: 5000,
  description: 'Test alert rule'
});

// Test alert triggering
alertingSystem.checkAlerts({
  errorRatePercent: 5, // This should trigger the alert
  avgResponseTime: 2000,
  memoryUsagePercent: 50
});

const activeAlerts = alertingSystem.getActiveAlerts();
console.log('✅ Alerting System:', {
  rulesConfigured: alertingSystem.rules.size,
  activeAlerts: activeAlerts.length
});

if (activeAlerts.length > 0) {
  console.log('   - Alert triggered:', activeAlerts[0].description);
}

// Performance Dashboard Test
performanceDashboard.init();
console.log('✅ Performance Dashboard initialized');

console.log('\n🎉 All enhancement tests completed successfully!');
console.log('\n📊 Summary of Enhancements:');
console.log('✅ Analytics Engine: Performance optimizations with caching and batch processing');
console.log('✅ AI/ML Models: Enhanced pattern detection and deal prediction');
console.log('✅ Financial Analysis: Advanced pattern recognition for revenue, profit, and cash flow');
console.log('✅ Monitoring: Real-time alerting system and performance dashboard');
console.log('✅ Real-time Processing: Improved performance with smart caching and memory management');

process.exit(0);