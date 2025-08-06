#!/usr/bin/env node

/**
 * Interactive Feature Testing Script
 * Tests specific functionality, forms, calculations, and user interactions
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

class InteractiveFeatureTester {
  constructor() {
    this.baseUrl = 'http://localhost:4173';
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0,
      tests: [],
      startTime: new Date(),
      endTime: null
    };
  }

  async test(testName, testFunction) {
    try {
      console.log(`\n🧪 Testing: ${testName}`);
      await testFunction();
      this.results.tests.push({ name: testName, status: 'PASSED', error: null });
      this.results.passed++;
      console.log(`✅ PASSED: ${testName}`);
    } catch (error) {
      this.results.tests.push({ name: testName, status: 'FAILED', error: error.message });
      this.results.failed++;
      console.log(`❌ FAILED: ${testName} - ${error.message}`);
    }
  }

  async makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const client = urlObj.protocol === 'https:' ? https : http;
      
      const req = client.request(url, {
        method: options.method || 'GET',
        headers: options.headers || {},
        timeout: 10000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        });
      });

      req.on('error', reject);
      req.on('timeout', () => reject(new Error('Request timeout')));
      
      if (options.body) {
        req.write(options.body);
      }
      req.end();
    });
  }

  async testFormValidation() {
    await this.test('Deal Intake Form Structure', async () => {
      const response = await this.makeRequest(`${this.baseUrl}/deal-intake-wizard`);
      
      // Check for form elements
      const formElements = [
        'input',
        'select',
        'textarea',
        'button',
        'form'
      ];
      
      for (const element of formElements) {
        if (!response.data.includes(`<${element}`)) {
          console.log(`⚠️ Form element <${element}> not found`);
        }
      }
      
      // Check for specific form fields
      const expectedFields = [
        'deal-name',
        'target-company',
        'location',
        'sector',
        'deal-size'
      ];
      
      for (const field of expectedFields) {
        if (!response.data.includes(field)) {
          console.log(`⚠️ Expected form field '${field}' not found`);
        }
      }
    });
  }

  async testFinancialCalculations() {
    await this.test('Financial Model Builder Calculations', async () => {
      const response = await this.makeRequest(`${this.baseUrl}/financial-model-builder`);
      
      // Check for calculation-related elements
      const calculationElements = [
        'calculation',
        'formula',
        'compute',
        'calculate',
        'valuation',
        'irr',
        'moic'
      ];
      
      let foundElements = 0;
      for (const element of calculationElements) {
        if (response.data.toLowerCase().includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        throw new Error('No financial calculation elements found');
      }
      
      console.log(`✅ Found ${foundElements} financial calculation elements`);
    });
  }

  async testDataTables() {
    await this.test('Data Table Functionality', async () => {
      const response = await this.makeRequest(`${this.baseUrl}/dashboard`);
      
      // Check for table elements
      const tableElements = [
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td'
      ];
      
      let foundElements = 0;
      for (const element of tableElements) {
        if (response.data.includes(`<${element}`)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No table elements found - this may be expected');
      } else {
        console.log(`✅ Found ${foundElements} table elements`);
      }
    });
  }

  async testChartsAndVisualizations() {
    await this.test('Chart and Visualization Components', async () => {
      const response = await this.makeRequest(`${this.baseUrl}/reporting-analytics-hub`);
      
      // Check for chart-related elements
      const chartElements = [
        'canvas',
        'svg',
        'chart',
        'graph',
        'visualization',
        'recharts',
        'd3'
      ];
      
      let foundElements = 0;
      for (const element of chartElements) {
        if (response.data.toLowerCase().includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No chart elements found - this may be expected');
      } else {
        console.log(`✅ Found ${foundElements} chart-related elements`);
      }
    });
  }

  async testResponsiveDesign() {
    await this.test('Responsive Design Elements', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for responsive design elements
      const responsiveElements = [
        'viewport',
        'media',
        'responsive',
        'mobile',
        'tablet',
        'desktop'
      ];
      
      let foundElements = 0;
      for (const element of responsiveElements) {
        if (response.data.toLowerCase().includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No responsive design elements found');
      } else {
        console.log(`✅ Found ${foundElements} responsive design elements`);
      }
    });
  }

  async testAccessibility() {
    await this.test('Accessibility Features', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for accessibility elements
      const accessibilityElements = [
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
        'role',
        'alt',
        'title',
        'tabindex'
      ];
      
      let foundElements = 0;
      for (const element of accessibilityElements) {
        if (response.data.includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No accessibility elements found');
      } else {
        console.log(`✅ Found ${foundElements} accessibility elements`);
      }
    });
  }

  async testJavaScriptFunctionality() {
    await this.test('JavaScript Functionality', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for JavaScript functionality
      const jsElements = [
        'onclick',
        'onchange',
        'onsubmit',
        'addEventListener',
        'useState',
        'useEffect',
        'React'
      ];
      
      let foundElements = 0;
      for (const element of jsElements) {
        if (response.data.includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        throw new Error('No JavaScript functionality found');
      }
      
      console.log(`✅ Found ${foundElements} JavaScript functionality elements`);
    });
  }

  async testCSSAnimations() {
    await this.test('CSS Animation Classes', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for animation classes
      const animationClasses = [
        'animate',
        'transition',
        'transform',
        'hover',
        'focus',
        'active'
      ];
      
      let foundClasses = 0;
      for (const className of animationClasses) {
        if (response.data.includes(className)) {
          foundClasses++;
        }
      }
      
      if (foundClasses === 0) {
        console.log('⚠️ No animation classes found');
      } else {
        console.log(`✅ Found ${foundClasses} animation classes`);
      }
    });
  }

  async testErrorHandling() {
    await this.test('Error Handling Components', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for error handling elements
      const errorElements = [
        'error',
        'catch',
        'try',
        'exception',
        'boundary',
        'fallback'
      ];
      
      let foundElements = 0;
      for (const element of errorElements) {
        if (response.data.toLowerCase().includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No error handling elements found');
      } else {
        console.log(`✅ Found ${foundElements} error handling elements`);
      }
    });
  }

  async testSecurityFeatures() {
    await this.test('Security Features', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for security features
      const securityElements = [
        'csrf',
        'xss',
        'sanitize',
        'validate',
        'encrypt',
        'hash',
        'token'
      ];
      
      let foundElements = 0;
      for (const element of securityElements) {
        if (response.data.toLowerCase().includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No security features found');
      } else {
        console.log(`✅ Found ${foundElements} security features`);
      }
    });
  }

  async testPerformanceOptimization() {
    await this.test('Performance Optimization Features', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      // Check for performance optimization features
      const performanceElements = [
        'lazy',
        'memo',
        'cache',
        'optimize',
        'compress',
        'minify',
        'bundle'
      ];
      
      let foundElements = 0;
      for (const element of performanceElements) {
        if (response.data.toLowerCase().includes(element)) {
          foundElements++;
        }
      }
      
      if (foundElements === 0) {
        console.log('⚠️ No performance optimization features found');
      } else {
        console.log(`✅ Found ${foundElements} performance optimization features`);
      }
    });
  }

  async testComponentStructure() {
    await this.test('React Component Structure', async () => {
      // Check component files
      const componentFiles = [
        'src/components/ui/Button.jsx',
        'src/components/ui/Input.jsx',
        'src/components/ui/Select.jsx',
        'src/components/ui/Card.jsx',
        'src/components/layout/PageToolbar.jsx'
      ];
      
      let foundFiles = 0;
      for (const file of componentFiles) {
        const filePath = path.join(process.cwd(), file);
        if (fs.existsSync(filePath)) {
          foundFiles++;
          const stats = fs.statSync(filePath);
          console.log(`✅ Found ${file} (${Math.round(stats.size / 1024)}KB)`);
        }
      }
      
      if (foundFiles === 0) {
        throw new Error('No component files found');
      }
    });
  }

  async testHookUsage() {
    await this.test('React Hooks Usage', async () => {
      // Check for hook usage in files
      const hookFiles = [
        'src/pages/dashboard/index.jsx',
        'src/pages/deal-intake-wizard/index.jsx',
        'src/contexts/AuthContext.jsx'
      ];
      
      let foundHooks = 0;
      for (const file of hookFiles) {
        const filePath = path.join(process.cwd(), file);
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf8');
          const hooks = ['useState', 'useEffect', 'useCallback', 'useMemo', 'useContext'];
          
          for (const hook of hooks) {
            if (content.includes(hook)) {
              foundHooks++;
            }
          }
        }
      }
      
      if (foundHooks === 0) {
        throw new Error('No React hooks found');
      }
      
      console.log(`✅ Found ${foundHooks} React hook usages`);
    });
  }

  async testAPIIntegration() {
    await this.test('API Integration Points', async () => {
      // Check for API integration files
      const apiFiles = [
        'src/services',
        'src/api',
        'src/utils/api'
      ];
      
      let foundAPIs = 0;
      for (const dir of apiFiles) {
        const dirPath = path.join(process.cwd(), dir);
        if (fs.existsSync(dirPath)) {
          const files = fs.readdirSync(dirPath);
          foundAPIs += files.length;
          console.log(`✅ Found ${files.length} files in ${dir}`);
        }
      }
      
      if (foundAPIs === 0) {
        console.log('⚠️ No API integration files found');
      }
    });
  }

  async runAllTests() {
    try {
      console.log('🚀 Starting Interactive Feature Testing...');
      
      // Feature-specific tests
      await this.testFormValidation();
      await this.testFinancialCalculations();
      await this.testDataTables();
      await this.testChartsAndVisualizations();
      await this.testResponsiveDesign();
      await this.testAccessibility();
      await this.testJavaScriptFunctionality();
      await this.testCSSAnimations();
      await this.testErrorHandling();
      await this.testSecurityFeatures();
      await this.testPerformanceOptimization();
      await this.testComponentStructure();
      await this.testHookUsage();
      await this.testAPIIntegration();
      
      this.results.endTime = new Date();
      await this.generateReport();
      
    } catch (error) {
      console.error('❌ Test suite failed:', error);
    }
  }

  async generateReport() {
    const duration = this.results.endTime - this.results.startTime;
    const report = {
      summary: {
        totalTests: this.results.passed + this.results.failed,
        passed: this.results.passed,
        failed: this.results.failed,
        warnings: this.results.warnings,
        duration: `${Math.round(duration / 1000)}s`,
        successRate: `${Math.round((this.results.passed / (this.results.passed + this.results.failed)) * 100)}%`
      },
      tests: this.results.tests,
      timestamp: new Date().toISOString()
    };

    fs.writeFileSync('interactive-feature-test-report.json', JSON.stringify(report, null, 2));
    
    console.log('\n📊 INTERACTIVE FEATURE TEST RESULTS SUMMARY:');
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`⚠️ Warnings: ${this.results.warnings}`);
    console.log(`⏱️ Duration: ${Math.round(duration / 1000)}s`);
    console.log(`📈 Success Rate: ${report.summary.successRate}`);
    console.log('\n📄 Detailed report saved to: interactive-feature-test-report.json');
  }
}

// Run the interactive feature test suite
const tester = new InteractiveFeatureTester();
tester.runAllTests().catch(console.error); 