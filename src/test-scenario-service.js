/**
 * Test script to verify scenario service functionality
 */

import { scenarioService } from './services/scenarioService.js';

async function testScenarioService() {
  console.log('Testing scenario service...');
  
  try {
    // Test initialization
    const initialized = await scenarioService.initialize();
    console.log('Service initialized:', initialized);
    
    // Test getting scenarios
    const scenarios = await scenarioService.getAllScenarios();
    console.log('Scenarios loaded:', scenarios?.length);
    
    // Test getting templates
    const templates = await scenarioService.getAllTemplates();
    console.log('Templates loaded:', templates?.length);
    
    // Test getting analytics
    const analytics = await scenarioService.getScenarioAnalytics();
    console.log('Analytics loaded:', analytics);
    
    return true;
  } catch (error) {
    console.error('Scenario service test failed:', error);
    return false;
  }
}

// Run the test
testScenarioService().then(result => {
  console.log('Test result:', result ? 'PASSED' : 'FAILED');
});
