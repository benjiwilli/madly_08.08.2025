/**
 * Test script for Pattern Visualization Feature
 * This script tests the pattern visualization functionality in the dashboard
 */

console.log('🧪 Testing Pattern Visualization Feature...');

// Test 1: Check if analytics engine is available
function testAnalyticsEngine() {
  console.log('\n📊 Test 1: Analytics Engine Availability');
  
  // Check if analytics functions are available
  if (typeof window !== 'undefined') {
    // Wait for the app to load
    setTimeout(() => {
      if (window.CPP && window.CPP.analytics) {
        console.log('✅ Analytics engine is available');
        return true;
      } else {
        console.log('❌ Analytics engine not found');
        return false;
      }
    }, 2000);
  } else {
    console.log('❌ Window object not available (Node.js environment)');
    return false;
  }
}

// Test 2: Test pattern generation
function testPatternGeneration() {
  console.log('\n🔍 Test 2: Pattern Generation');
  
  if (typeof window !== 'undefined' && window.CPP && window.CPP.analytics) {
    // Generate test data
    const testData = [
      { type: 'performance_metric', metric: 'response_time', value: 150, timestamp: Date.now() - 30000 },
      { type: 'performance_metric', metric: 'response_time', value: 200, timestamp: Date.now() - 20000 },
      { type: 'performance_metric', metric: 'response_time', value: 180, timestamp: Date.now() - 10000 },
      { type: 'performance_metric', metric: 'response_time', value: 250, timestamp: Date.now() }
    ];
    
    console.log('📈 Generated test data:', testData);
    
    // Track events
    testData.forEach(event => {
      window.CPP.analytics.trackEvent('dashboard_main', event);
    });
    
    console.log('✅ Test data tracked successfully');
    return true;
  } else {
    console.log('❌ Analytics engine not available for pattern generation test');
    return false;
  }
}

// Test 3: Test pattern visualization component
function testPatternVisualization() {
  console.log('\n📊 Test 3: Pattern Visualization Component');
  
  if (typeof window !== 'undefined') {
    // Check if the component is rendered
    const patternElements = document.querySelectorAll('[data-testid="pattern-visualization"], .pattern-visualization');
    
    if (patternElements.length > 0) {
      console.log('✅ Pattern visualization component found');
      
      // Check for pattern cards
      const patternCards = document.querySelectorAll('.pattern-card, [class*="pattern"]');
      console.log(`📋 Found ${patternCards.length} pattern elements`);
      
      return true;
    } else {
      console.log('❌ Pattern visualization component not found');
      return false;
    }
  } else {
    console.log('❌ Window object not available');
    return false;
  }
}

// Test 4: Test fullscreen mode
function testFullscreenMode() {
  console.log('\n🖥️ Test 4: Fullscreen Analytics Mode');
  
  if (typeof window !== 'undefined') {
    // Look for fullscreen button
    const fullscreenButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
      btn.textContent.includes('Full View') || btn.textContent.includes('fullscreen')
    );
    
    if (fullscreenButtons.length > 0) {
      console.log('✅ Fullscreen button found');
      
      // Test clicking the button
      const fullscreenButton = fullscreenButtons[0];
      console.log('🖱️ Clicking fullscreen button...');
      fullscreenButton.click();
      
      setTimeout(() => {
        // Check if fullscreen mode is active
        const fullscreenElements = document.querySelectorAll('.fullscreen-analytics, [class*="fullscreen"]');
        if (fullscreenElements.length > 0) {
          console.log('✅ Fullscreen mode activated successfully');
        } else {
          console.log('❌ Fullscreen mode not activated');
        }
      }, 1000);
      
      return true;
    } else {
      console.log('❌ Fullscreen button not found');
      return false;
    }
  } else {
    console.log('❌ Window object not available');
    return false;
  }
}

// Run all tests
function runAllTests() {
  console.log('🚀 Starting Pattern Visualization Tests...\n');
  
  const results = {
    analyticsEngine: testAnalyticsEngine(),
    patternGeneration: testPatternGeneration(),
    patternVisualization: testPatternVisualization(),
    fullscreenMode: testFullscreenMode()
  };
  
  setTimeout(() => {
    console.log('\n📋 Test Results Summary:');
    console.log('========================');
    
    Object.entries(results).forEach(([test, result]) => {
      const status = result ? '✅ PASS' : '❌ FAIL';
      console.log(`${test}: ${status}`);
    });
    
    const passedTests = Object.values(results).filter(Boolean).length;
    const totalTests = Object.keys(results).length;
    
    console.log(`\n🎯 Overall: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
      console.log('🎉 All tests passed! Pattern visualization is working correctly.');
    } else {
      console.log('⚠️ Some tests failed. Check the console for details.');
    }
  }, 3000);
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.testPatternVisualization = {
    runAllTests,
    testAnalyticsEngine,
    testPatternGeneration,
    testPatternVisualization,
    testFullscreenMode
  };
  
  console.log('🧪 Pattern visualization test functions loaded. Run window.testPatternVisualization.runAllTests() to test.');
}

// Run tests if this script is executed directly
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runAllTests,
    testAnalyticsEngine,
    testPatternGeneration,
    testPatternVisualization,
    testFullscreenMode
  };
} 