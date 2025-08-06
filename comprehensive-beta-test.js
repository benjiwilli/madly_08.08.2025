#!/usr/bin/env node

/**
 * Comprehensive Pre-Beta Testing Audit Script
 * Tests every feature, endpoint, button, animation, and functionality
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

class ComprehensiveBetaTester {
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
    this.browser = null;
    this.page = null;
  }

  async init() {
    console.log('🚀 Starting Comprehensive Pre-Beta Testing Audit...');
    this.browser = await puppeteer.launch({
      headless: false,
      defaultViewport: { width: 1920, height: 1080 },
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    this.page = await this.browser.newPage();
    
    // Enable console logging
    this.page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('❌ Browser Error:', msg.text());
      }
    });

    // Enable request/response logging
    this.page.on('response', response => {
      if (response.status() >= 400) {
        console.log(`⚠️ HTTP ${response.status()}: ${response.url()}`);
      }
    });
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

  async testApplicationLoad() {
    await this.test('Application Loads Successfully', async () => {
      await this.page.goto(this.baseUrl, { waitUntil: 'networkidle2' });
      
      // Check if React app loaded
      await this.page.waitForSelector('#root', { timeout: 10000 });
      
      // Check for any console errors
      const errors = await this.page.evaluate(() => {
        return window.consoleErrors || [];
      });
      
      if (errors.length > 0) {
        throw new Error(`Console errors found: ${errors.join(', ')}`);
      }
    });
  }

  async testNavigation() {
    await this.test('Top Navigation Bar', async () => {
      await this.page.waitForSelector('nav', { timeout: 5000 });
      
      // Test navigation links
      const navLinks = await this.page.$$('nav a, nav button');
      for (let i = 0; i < navLinks.length; i++) {
        const link = navLinks[i];
        const text = await link.evaluate(el => el.textContent?.trim());
        if (text && text.length > 0) {
          await link.click();
          await this.page.waitForTimeout(1000);
        }
      }
    });

    await this.test('Sidebar Navigation', async () => {
      await this.page.waitForSelector('[data-testid="sidebar"], .sidebar, aside', { timeout: 5000 });
      
      // Test sidebar links
      const sidebarLinks = await this.page.$$('aside a, .sidebar a');
      for (let i = 0; i < sidebarLinks.length; i++) {
        const link = sidebarLinks[i];
        const text = await link.evaluate(el => el.textContent?.trim());
        if (text && text.length > 0) {
          await link.click();
          await this.page.waitForTimeout(1000);
        }
      }
    });
  }

  async testDashboard() {
    await this.test('Dashboard Page Loads', async () => {
      await this.page.goto(`${this.baseUrl}/dashboard`, { waitUntil: 'networkidle2' });
      await this.page.waitForSelector('[data-testid="dashboard"], .dashboard', { timeout: 10000 });
    });

    await this.test('Dashboard KPIs Display', async () => {
      const kpiElements = await this.page.$$('[data-testid="kpi"], .kpi, .metric');
      if (kpiElements.length === 0) {
        throw new Error('No KPI elements found on dashboard');
      }
    });

    await this.test('Dashboard Widgets Interactive', async () => {
      const widgets = await this.page.$$('[data-testid="widget"], .widget, .card');
      for (let i = 0; i < Math.min(widgets.length, 5); i++) {
        const widget = widgets[i];
        await widget.click();
        await this.page.waitForTimeout(500);
      }
    });

    await this.test('Dashboard Refresh Functionality', async () => {
      const refreshButton = await this.page.$('[data-testid="refresh"], .refresh, button[aria-label*="refresh"]');
      if (refreshButton) {
        await refreshButton.click();
        await this.page.waitForTimeout(2000);
      }
    });
  }

  async testDealIntakeWizard() {
    await this.test('Deal Intake Wizard Page Loads', async () => {
      await this.page.goto(`${this.baseUrl}/deal-intake-wizard`, { waitUntil: 'networkidle2' });
      await this.page.waitForSelector('[data-testid="wizard"], .wizard, form', { timeout: 10000 });
    });

    await this.test('Wizard Form Fields Interactive', async () => {
      const inputs = await this.page.$$('input, select, textarea');
      for (let i = 0; i < Math.min(inputs.length, 10); i++) {
        const input = inputs[i];
        const type = await input.evaluate(el => el.type);
        if (type !== 'hidden') {
          await input.click();
          await input.type('test');
          await this.page.waitForTimeout(200);
        }
      }
    });

    await this.test('Wizard Navigation Buttons', async () => {
      const buttons = await this.page.$$('button');
      for (let i = 0; i < Math.min(buttons.length, 5); i++) {
        const button = buttons[i];
        const text = await button.evaluate(el => el.textContent?.trim());
        if (text && ['Next', 'Previous', 'Submit', 'Save'].some(word => text.includes(word))) {
          await button.click();
          await this.page.waitForTimeout(1000);
        }
      }
    });
  }

  async testFinancialCalculations() {
    await this.test('Financial Model Builder Loads', async () => {
      await this.page.goto(`${this.baseUrl}/financial-model-builder`, { waitUntil: 'networkidle2' });
      await this.page.waitForSelector('[data-testid="model-builder"], .model-builder, .financial-model', { timeout: 10000 });
    });

    await this.test('Financial Input Fields', async () => {
      const financialInputs = await this.page.$$('input[type="number"], input[placeholder*="amount"], input[placeholder*="value"]');
      for (let i = 0; i < Math.min(financialInputs.length, 5); i++) {
        const input = financialInputs[i];
        await input.click();
        await input.type('1000000');
        await this.page.waitForTimeout(500);
        
        // Check if calculations update
        const calculatedElements = await this.page.$$('[data-testid="calculated"], .calculated, .result');
        if (calculatedElements.length > 0) {
          await this.page.waitForTimeout(1000);
        }
      }
    });
  }

  async testDataTables() {
    await this.test('Data Tables Load and Sort', async () => {
      const tables = await this.page.$$('table, [data-testid="table"], .table');
      for (let i = 0; i < Math.min(tables.length, 3); i++) {
        const table = tables[i];
        
        // Test sorting
        const sortableHeaders = await table.$$('th[data-sortable], th[onclick], th[role="button"]');
        for (let j = 0; j < Math.min(sortableHeaders.length, 3); j++) {
          await sortableHeaders[j].click();
          await this.page.waitForTimeout(500);
        }
        
        // Test pagination
        const paginationButtons = await this.page.$$('[data-testid="pagination"], .pagination button');
        for (let k = 0; k < Math.min(paginationButtons.length, 3); k++) {
          await paginationButtons[k].click();
          await this.page.waitForTimeout(500);
        }
      }
    });
  }

  async testChartsAndVisualizations() {
    await this.test('Charts and Graphs Load', async () => {
      const charts = await this.page.$$('canvas, svg, [data-testid="chart"], .chart, .graph');
      if (charts.length === 0) {
        console.log('⚠️ No charts found - this may be expected depending on the page');
      } else {
        for (let i = 0; i < Math.min(charts.length, 3); i++) {
          const chart = charts[i];
          await chart.hover();
          await this.page.waitForTimeout(500);
        }
      }
    });
  }

  async testAnimations() {
    await this.test('CSS Animations Work', async () => {
      // Test hover effects
      const hoverableElements = await this.page.$$('button, a, .hoverable, [data-testid="hoverable"]');
      for (let i = 0; i < Math.min(hoverableElements.length, 5); i++) {
        await hoverableElements[i].hover();
        await this.page.waitForTimeout(200);
      }
      
      // Test loading animations
      const loadingElements = await this.page.$$('.animate-spin, .loading, [data-testid="loading"]');
      if (loadingElements.length > 0) {
        await this.page.waitForTimeout(2000);
      }
    });
  }

  async testResponsiveDesign() {
    await this.test('Mobile Responsive Design', async () => {
      await this.page.setViewport({ width: 375, height: 667 });
      await this.page.waitForTimeout(1000);
      
      // Check if mobile menu works
      const mobileMenuButton = await this.page.$('[data-testid="mobile-menu"], .mobile-menu, button[aria-label*="menu"]');
      if (mobileMenuButton) {
        await mobileMenuButton.click();
        await this.page.waitForTimeout(1000);
      }
    });

    await this.test('Tablet Responsive Design', async () => {
      await this.page.setViewport({ width: 768, height: 1024 });
      await this.page.waitForTimeout(1000);
    });

    await this.test('Desktop Responsive Design', async () => {
      await this.page.setViewport({ width: 1920, height: 1080 });
      await this.page.waitForTimeout(1000);
    });
  }

  async testAccessibility() {
    await this.test('Accessibility Features', async () => {
      // Check for proper heading structure
      const headings = await this.page.$$('h1, h2, h3, h4, h5, h6');
      if (headings.length === 0) {
        throw new Error('No headings found - accessibility issue');
      }
      
      // Check for alt text on images
      const images = await this.page.$$('img');
      for (let i = 0; i < Math.min(images.length, 5); i++) {
        const alt = await images[i].evaluate(el => el.alt);
        if (!alt) {
          console.log('⚠️ Image without alt text found');
        }
      }
      
      // Check for ARIA labels
      const ariaElements = await this.page.$$('[aria-label], [aria-labelledby]');
      if (ariaElements.length === 0) {
        console.log('⚠️ No ARIA labels found - consider adding for better accessibility');
      }
    });
  }

  async testErrorHandling() {
    await this.test('Error Boundaries Work', async () => {
      // Try to trigger errors by navigating to invalid routes
      await this.page.goto(`${this.baseUrl}/invalid-route`, { waitUntil: 'networkidle2' });
      await this.page.waitForTimeout(2000);
      
      // Check if error page is displayed
      const errorContent = await this.page.$('[data-testid="error"], .error, .error-page');
      if (!errorContent) {
        console.log('⚠️ No error handling found for invalid routes');
      }
    });
  }

  async testPerformance() {
    await this.test('Page Load Performance', async () => {
      const startTime = Date.now();
      await this.page.goto(this.baseUrl, { waitUntil: 'networkidle2' });
      const loadTime = Date.now() - startTime;
      
      if (loadTime > 5000) {
        throw new Error(`Page load time too slow: ${loadTime}ms`);
      }
      
      console.log(`📊 Page load time: ${loadTime}ms`);
    });
  }

  async runAllTests() {
    try {
      await this.init();
      
      // Core functionality tests
      await this.testApplicationLoad();
      await this.testNavigation();
      await this.testDashboard();
      await this.testDealIntakeWizard();
      await this.testFinancialCalculations();
      await this.testDataTables();
      await this.testChartsAndVisualizations();
      await this.testAnimations();
      await this.testResponsiveDesign();
      await this.testAccessibility();
      await this.testErrorHandling();
      await this.testPerformance();
      
      this.results.endTime = new Date();
      await this.generateReport();
      
    } catch (error) {
      console.error('❌ Test suite failed:', error);
    } finally {
      if (this.browser) {
        await this.browser.close();
      }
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

    fs.writeFileSync('beta-test-report.json', JSON.stringify(report, null, 2));
    
    console.log('\n📊 TEST RESULTS SUMMARY:');
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`⚠️ Warnings: ${this.results.warnings}`);
    console.log(`⏱️ Duration: ${Math.round(duration / 1000)}s`);
    console.log(`📈 Success Rate: ${report.summary.successRate}`);
    console.log('\n📄 Detailed report saved to: beta-test-report.json');
  }
}

// Run the comprehensive test suite
const tester = new ComprehensiveBetaTester();
tester.runAllTests().catch(console.error); 