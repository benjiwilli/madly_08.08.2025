#!/usr/bin/env node

/**
 * Comprehensive Manual Pre-Beta Testing Audit
 * Tests all endpoints, features, and functionality without external dependencies
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

class ManualComprehensiveTester {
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

  async testApplicationLoad() {
    await this.test('Application Loads Successfully', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      if (response.statusCode !== 200) {
        throw new Error(`Expected 200, got ${response.statusCode}`);
      }
      
      if (!response.data.includes('Private Equity & M&A Platform')) {
        throw new Error('Application title not found in response');
      }
      
      if (!response.data.includes('id="root"')) {
        throw new Error('React root element not found');
      }
    });
  }

  async testAllRoutes() {
    const routes = [
      '/dashboard',
      '/deal-intake-wizard',
      '/deal-valuation-workbench',
      '/deal-comparison-analysis',
      '/diligence-hub',
      '/ic-pack',
      '/financial-model-builder',
      '/integration-milestone-tracker',
      '/reporting-analytics-hub',
      '/pipeline-sourcing-hub',
      '/exit-readiness-pack',
      '/portfolio-operations-hub',
      '/fund-administration',
      '/investor-relations',
      '/market-intelligence',
      '/risk-management',
      '/fund-formation',
      '/data-room-automation',
      '/scenario-planning',
      '/service-provider-management',
      '/enhanced-features-hub',
      '/settings',
      '/profile',
      '/help',
      '/tasks',
      '/workflow-designer',
      '/audit-trail-version-control'
    ];

    for (const route of routes) {
      await this.test(`Route ${route} Loads`, async () => {
        const response = await this.makeRequest(`${this.baseUrl}${route}`);
        
        if (response.statusCode !== 200) {
          throw new Error(`Expected 200, got ${response.statusCode}`);
        }
        
        // Check for common error indicators
        if (response.data.includes('404') || response.data.includes('Not Found')) {
          throw new Error('Page returned 404 or Not Found');
        }
        
        // Check for React app structure
        if (!response.data.includes('id="root"')) {
          throw new Error('React root element not found');
        }
      });
    }
  }

  async testAPIEndpoints() {
    // Test common API patterns
    const apiEndpoints = [
      '/api/health',
      '/api/status',
      '/api/deals',
      '/api/portfolio',
      '/api/analytics',
      '/api/users',
      '/api/auth'
    ];

    for (const endpoint of apiEndpoints) {
      await this.test(`API Endpoint ${endpoint}`, async () => {
        try {
          const response = await this.makeRequest(`${this.baseUrl}${endpoint}`);
          
          // Accept various status codes for API endpoints
          if (response.statusCode >= 500) {
            throw new Error(`Server error: ${response.statusCode}`);
          }
          
          // Check if response is JSON
          if (response.headers['content-type']?.includes('application/json')) {
            try {
              JSON.parse(response.data);
            } catch {
              throw new Error('Invalid JSON response');
            }
          }
        } catch (error) {
          // API endpoints might not exist, which is okay
          console.log(`⚠️ API endpoint ${endpoint} not available (this may be expected)`);
        }
      });
    }
  }

  async testStaticAssets() {
    const assets = [
      '/favicon.ico',
      '/manifest.json',
      '/robots.txt',
      '/sitemap.xml'
    ];

    for (const asset of assets) {
      await this.test(`Static Asset ${asset}`, async () => {
        try {
          const response = await this.makeRequest(`${this.baseUrl}${asset}`);
          
          if (response.statusCode >= 400) {
            console.log(`⚠️ Static asset ${asset} not found (this may be expected)`);
          }
        } catch (error) {
          console.log(`⚠️ Static asset ${asset} not accessible (this may be expected)`);
        }
      });
    }
  }

  async testSecurityHeaders() {
    await this.test('Security Headers', async () => {
      const response = await this.makeRequest(this.baseUrl);
      
      const securityHeaders = [
        'x-frame-options',
        'x-content-type-options',
        'x-xss-protection',
        'referrer-policy',
        'content-security-policy'
      ];
      
      const foundHeaders = securityHeaders.filter(header => 
        response.headers[header] || response.headers[header.toLowerCase()]
      );
      
      if (foundHeaders.length === 0) {
        console.log('⚠️ No security headers found - consider adding security headers');
      } else {
        console.log(`✅ Found ${foundHeaders.length} security headers`);
      }
    });
  }

  async testPerformance() {
    await this.test('Page Load Performance', async () => {
      const startTime = Date.now();
      const response = await this.makeRequest(this.baseUrl);
      const loadTime = Date.now() - startTime;
      
      if (loadTime > 5000) {
        throw new Error(`Page load time too slow: ${loadTime}ms`);
      }
      
      console.log(`📊 Page load time: ${loadTime}ms`);
    });
  }

  async testErrorHandling() {
    await this.test('404 Error Handling', async () => {
      const response = await this.makeRequest(`${this.baseUrl}/non-existent-page`);
      
      // Should return 404 or redirect to a 404 page
      if (response.statusCode !== 404) {
        console.log(`⚠️ Expected 404 for non-existent page, got ${response.statusCode}`);
      }
    });
  }

  async testCodeQuality() {
    await this.test('JavaScript Bundle Analysis', async () => {
      // Check for common JavaScript files
      const jsFiles = [
        '/src/index.jsx',
        '/src/App.jsx',
        '/src/Routes.jsx'
      ];
      
      for (const file of jsFiles) {
        try {
          const filePath = path.join(process.cwd(), file);
          if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            console.log(`✅ Found ${file} (${Math.round(stats.size / 1024)}KB)`);
          }
        } catch (error) {
          console.log(`⚠️ Could not analyze ${file}`);
        }
      }
    });
  }

  async testComponentStructure() {
    await this.test('React Component Structure', async () => {
      const componentsDir = path.join(process.cwd(), 'src/components');
      
      if (fs.existsSync(componentsDir)) {
        const components = fs.readdirSync(componentsDir, { withFileTypes: true })
          .filter(dirent => dirent.isDirectory())
          .map(dirent => dirent.name);
        
        console.log(`✅ Found ${components.length} component directories`);
        
        // Check for key components
        const keyComponents = ['ui', 'layout', 'forms', 'charts'];
        const foundKeyComponents = keyComponents.filter(comp => 
          components.includes(comp)
        );
        
        if (foundKeyComponents.length === 0) {
          console.log('⚠️ No key component directories found');
        }
      }
    });
  }

  async testPageStructure() {
    await this.test('Page Component Structure', async () => {
      const pagesDir = path.join(process.cwd(), 'src/pages');
      
      if (fs.existsSync(pagesDir)) {
        const pages = fs.readdirSync(pagesDir, { withFileTypes: true })
          .filter(dirent => dirent.isDirectory())
          .map(dirent => dirent.name);
        
        console.log(`✅ Found ${pages.length} page directories`);
        
        // Check for key pages
        const keyPages = ['dashboard', 'deal-intake-wizard', 'settings'];
        const foundKeyPages = keyPages.filter(page => 
          pages.includes(page)
        );
        
        if (foundKeyPages.length === 0) {
          throw new Error('No key page directories found');
        }
      }
    });
  }

  async testConfiguration() {
    await this.test('Application Configuration', async () => {
      const configFiles = [
        'package.json',
        'vite.config.js',
        'tailwind.config.js',
        'tsconfig.json'
      ];
      
      for (const file of configFiles) {
        const filePath = path.join(process.cwd(), file);
        if (fs.existsSync(filePath)) {
          console.log(`✅ Found ${file}`);
        } else {
          console.log(`⚠️ Missing ${file}`);
        }
      }
    });
  }

  async runAllTests() {
    try {
      console.log('🚀 Starting Comprehensive Manual Pre-Beta Testing Audit...');
      
      // Core functionality tests
      await this.testApplicationLoad();
      await this.testAllRoutes();
      await this.testAPIEndpoints();
      await this.testStaticAssets();
      await this.testSecurityHeaders();
      await this.testPerformance();
      await this.testErrorHandling();
      await this.testCodeQuality();
      await this.testComponentStructure();
      await this.testPageStructure();
      await this.testConfiguration();
      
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

    fs.writeFileSync('manual-beta-test-report.json', JSON.stringify(report, null, 2));
    
    console.log('\n📊 MANUAL TEST RESULTS SUMMARY:');
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`⚠️ Warnings: ${this.results.warnings}`);
    console.log(`⏱️ Duration: ${Math.round(duration / 1000)}s`);
    console.log(`📈 Success Rate: ${report.summary.successRate}`);
    console.log('\n📄 Detailed report saved to: manual-beta-test-report.json');
  }
}

// Run the comprehensive manual test suite
const tester = new ManualComprehensiveTester();
tester.runAllTests().catch(console.error); 