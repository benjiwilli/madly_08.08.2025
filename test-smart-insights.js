// Test script for Smart Insights functionality
import { createDashboardAnalytics, getAnalyticsInsights, getAnalyticsStatus } from './src/utils/analytics.js';

console.log('Testing Smart Insights functionality...');

// Create dashboard analytics
const dashboardAnalytics = createDashboardAnalytics('test');

// Wait a moment for data processing
setTimeout(() => {
  console.log('\n=== Analytics Status ===');
  const status = getAnalyticsStatus();
  console.log('Active streams:', status.activeStreams);
  console.log('Total insights:', status.totalInsights);
  console.log('Cache efficiency:', status.cacheEfficiency + '%');
  
  console.log('\n=== Dashboard Insights ===');
  const insights = getAnalyticsInsights('dashboard_test');
  console.log('Insights found:', insights.insights?.length || 0);
  
  if (insights.insights && insights.insights.length > 0) {
    insights.insights.forEach((insight, index) => {
      console.log(`\nInsight ${index + 1}:`);
      console.log('- Title:', insight.title);
      console.log('- Description:', insight.description);
      console.log('- Severity:', insight.severity);
      console.log('- Confidence:', insight.confidence?.score || 'N/A');
    });
  } else {
    console.log('No insights generated yet. This might be normal if the analytics engine needs more time to process data.');
  }
  
  console.log('\n=== Test Complete ===');
}, 2000); 