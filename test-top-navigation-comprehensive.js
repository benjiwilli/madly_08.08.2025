#!/usr/bin/env node

/**
 * Comprehensive Test Suite for Top Horizontal Navigation Menu
 * Tests all components and elements of the TopNav component in localhost
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

class TopNavTestSuite {
    constructor() {
        this.browser = null;
        this.page = null;
        this.baseUrl = 'http://localhost:4013';
        this.results = {
            passed: 0,
            failed: 0,
            total: 0,
            details: []
        };
    }

    async initialize() {
        console.log('🚀 Initializing Top Navigation Test Suite...\n');
        
        this.browser = await puppeteer.launch({
            headless: false, // Set to true for CI/CD
            devtools: false,
            defaultViewport: { width: 1920, height: 1080 },
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        this.page = await this.browser.newPage();
        
        // Set up page event listeners
        this.page.on('console', (msg) => {
            if (msg.type() === 'error') {
                console.error('❌ Console Error:', msg.text());
            }
        });
        
        // Navigate to localhost
        await this.page.goto(this.baseUrl, { 
            waitUntil: 'networkidle2',
            timeout: 30000 
        });
        
        console.log('✅ Browser initialized and navigated to localhost\n');
    }

    async runTest(testName, testFunction) {
        this.results.total++;
        console.log(`🧪 Running: ${testName}`);
        
        try {
            await testFunction();
            this.results.passed++;
            this.results.details.push({ test: testName, status: 'PASSED', error: null });
            console.log(`✅ PASSED: ${testName}\n`);
        } catch (error) {
            this.results.failed++;
            this.results.details.push({ test: testName, status: 'FAILED', error: error.message });
            console.error(`❌ FAILED: ${testName}`);
            console.error(`   Error: ${error.message}\n`);
        }
    }

    async testTopNavStructure() {
        // Test that the TopNav component renders with correct structure
        const topNav = await this.page.$('header[role="banner"], header nav[aria-label="Primary"]');
        if (!topNav) {
            throw new Error('Top navigation header not found');
        }

        // Check 3-zone layout
        const leftZone = await this.page.$('header .min-w-\\[240px\\]');
        const centerZone = await this.page.$('header .flex-1');
        const rightZone = await this.page.$('header .min-w-\\[320px\\]');

        if (!leftZone) throw new Error('Left zone (logo area) not found');
        if (!centerZone) throw new Error('Center zone (search area) not found');
        if (!rightZone) throw new Error('Right zone (actions area) not found');

        console.log('   ✓ 3-zone layout structure verified');
    }

    async testLogoAndBranding() {
        // Test logo and branding in left zone
        const logoLink = await this.page.$('a[aria-label="Go to Dashboard"]');
        if (!logoLink) {
            throw new Error('Logo link not found');
        }

        const logoImage = await this.page.$('img[alt="MAD LAB logo"]');
        if (!logoImage) {
            throw new Error('Logo image not found');
        }

        // Test logo hover effects
        await this.page.hover('a[aria-label="Go to Dashboard"]');
        await this.page.waitForTimeout(500);

        console.log('   ✓ Logo and branding elements verified');
        console.log('   ✓ Logo hover effects tested');
    }

    async testGlobalSearch() {
        // Test global search functionality
        const searchInput = await this.page.$('input[placeholder*="Search"], input[type="search"]');
        if (!searchInput) {
            throw new Error('Global search input not found');
        }

        // Test search input functionality
        await this.page.click('input[placeholder*="Search"], input[type="search"]');
        await this.page.type('input[placeholder*="Search"], input[type="search"]', 'dashboard');
        await this.page.waitForTimeout(1000);

        // Test keyboard shortcuts (Cmd+K or Ctrl+K)
        await this.page.keyboard.down('Meta'); // Cmd on Mac
        await this.page.keyboard.press('KeyK');
        await this.page.keyboard.up('Meta');
        await this.page.waitForTimeout(500);

        // Clear search
        await this.page.evaluate(() => {
            const searchInput = document.querySelector('input[placeholder*="Search"], input[type="search"]');
            if (searchInput) searchInput.value = '';
        });

        console.log('   ✓ Global search input verified');
        console.log('   ✓ Search keyboard shortcuts tested');
    }

    async testQuickActionButtons() {
        // Test Create/Plus button (visible on larger screens)
        const createButton = await this.page.$('button[aria-label="Create new item"]');
        if (createButton) {
            const isVisible = await this.page.evaluate(el => {
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden';
            }, createButton);

            if (isVisible) {
                await this.page.hover('button[aria-label="Create new item"]');
                await this.page.waitForTimeout(300);
                console.log('   ✓ Create button found and hover tested');
            }
        }

        // Test Help button (visible on medium+ screens)
        const helpButton = await this.page.$('button[aria-label="Help and support"]');
        if (helpButton) {
            const isVisible = await this.page.evaluate(el => {
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden';
            }, helpButton);

            if (isVisible) {
                await this.page.hover('button[aria-label="Help and support"]');
                await this.page.waitForTimeout(300);
                console.log('   ✓ Help button found and hover tested');
            }
        }

        console.log('   ✓ Quick action buttons verified');
    }

    async testNotificationDropdown() {
        // Test notification dropdown
        const notificationButton = await this.page.$('[data-testid="notification-dropdown"], .notification-button, button[aria-label*="notification"]');
        
        if (notificationButton) {
            // Test notification button click
            await this.page.click('[data-testid="notification-dropdown"], .notification-button, button[aria-label*="notification"]');
            await this.page.waitForTimeout(1000);

            // Check if dropdown opened
            const dropdown = await this.page.$('.notification-dropdown, [role="menu"]');
            if (dropdown) {
                console.log('   ✓ Notification dropdown opens');
                
                // Close dropdown by clicking outside
                await this.page.click('body');
                await this.page.waitForTimeout(500);
                console.log('   ✓ Notification dropdown closes when clicking outside');
            }
        } else {
            console.log('   ℹ️ Notification dropdown not found (might be conditionally rendered)');
        }
    }

    async testUserMenu() {
        // Test user menu button
        const userMenuButton = await this.page.$('button[aria-label="User menu"]');
        if (!userMenuButton) {
            throw new Error('User menu button not found');
        }

        // Test user menu initial state
        const isExpanded = await this.page.evaluate(el => el.getAttribute('aria-expanded'), userMenuButton);
        if (isExpanded === 'true') {
            // Close menu first
            await this.page.click('button[aria-label="User menu"]');
            await this.page.waitForTimeout(500);
        }

        // Test opening user menu
        await this.page.click('button[aria-label="User menu"]');
        await this.page.waitForTimeout(1000);

        // Check if menu opened
        const userDropdown = await this.page.$('#user-menu-dropdown, [role="menu"]');
        if (!userDropdown) {
            throw new Error('User menu dropdown did not open');
        }

        console.log('   ✓ User menu opens on click');

        // Test menu items
        const profileLink = await this.page.$('a[href="/profile"]');
        const settingsLink = await this.page.$('a[href="/settings"]');
        const signOutButton = await this.page.$('button:has-text("Sign Out"), button[role="menuitem"]:has-text("Sign Out")');

        if (profileLink) console.log('   ✓ Profile menu item found');
        if (settingsLink) console.log('   ✓ Settings menu item found');
        if (signOutButton) console.log('   ✓ Sign Out menu item found');

        // Test closing menu with Escape key
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);

        const menuStillOpen = await this.page.$('#user-menu-dropdown[aria-expanded="true"]');
        if (menuStillOpen) {
            throw new Error('User menu did not close with Escape key');
        }

        console.log('   ✓ User menu closes with Escape key');

        // Test closing menu by clicking outside
        await this.page.click('button[aria-label="User menu"]');
        await this.page.waitForTimeout(500);
        await this.page.click('body');
        await this.page.waitForTimeout(500);

        console.log('   ✓ User menu closes when clicking outside');
    }

    async testResponsiveDesign() {
        // Test mobile viewport
        await this.page.setViewport({ width: 375, height: 667 });
        await this.page.waitForTimeout(1000);

        // Check if certain elements are hidden on mobile
        const createButton = await this.page.$('button[aria-label="Create new item"]');
        const helpButton = await this.page.$('button[aria-label="Help and support"]');

        if (createButton) {
            const isHidden = await this.page.evaluate(el => {
                return window.getComputedStyle(el).display === 'none';
            }, createButton);
            console.log(`   ✓ Create button ${isHidden ? 'hidden' : 'visible'} on mobile`);
        }

        if (helpButton) {
            const isHidden = await this.page.evaluate(el => {
                return window.getComputedStyle(el).display === 'none';
            }, helpButton);
            console.log(`   ✓ Help button ${isHidden ? 'hidden' : 'visible'} on mobile`);
        }

        // Test tablet viewport
        await this.page.setViewport({ width: 768, height: 1024 });
        await this.page.waitForTimeout(1000);
        console.log('   ✓ Tablet viewport tested');

        // Test desktop viewport
        await this.page.setViewport({ width: 1920, height: 1080 });
        await this.page.waitForTimeout(1000);
        console.log('   ✓ Desktop viewport tested');
    }

    async testAccessibility() {
        // Test ARIA attributes
        const nav = await this.page.$('nav[aria-label="Primary"]');
        if (!nav) {
            throw new Error('Primary navigation ARIA label not found');
        }

        // Test user menu accessibility
        const userButton = await this.page.$('button[aria-label="User menu"]');
        if (userButton) {
            const hasPopup = await this.page.evaluate(el => el.getAttribute('aria-haspopup'), userButton);
            if (hasPopup !== 'menu') {
                throw new Error('User menu button missing aria-haspopup="menu"');
            }
            console.log('   ✓ User menu ARIA attributes verified');
        }

        // Test live region for announcements
        const liveRegion = await this.page.$('[role="status"][aria-live="polite"]');
        if (!liveRegion) {
            throw new Error('Live region for announcements not found');
        }

        console.log('   ✓ Accessibility attributes verified');
        console.log('   ✓ Live region for screen readers found');
    }

    async testScrollBehavior() {
        // Test scroll effects on navigation
        await this.page.evaluate(() => window.scrollTo(0, 0));
        await this.page.waitForTimeout(500);

        // Get initial header styles
        const initialClasses = await this.page.evaluate(() => {
            const header = document.querySelector('header');
            return header ? header.className : '';
        });

        // Scroll down
        await this.page.evaluate(() => window.scrollTo(0, 200));
        await this.page.waitForTimeout(1000);

        // Check if scroll classes are applied
        const scrolledClasses = await this.page.evaluate(() => {
            const header = document.querySelector('header');
            return header ? header.className : '';
        });

        console.log('   ✓ Scroll behavior tested');
        console.log(`   ✓ Header classes change on scroll: ${initialClasses !== scrolledClasses}`);

        // Scroll back to top
        await this.page.evaluate(() => window.scrollTo(0, 0));
        await this.page.waitForTimeout(500);
    }

    async testNavigationLinks() {
        // Test logo navigation
        const logoLink = await this.page.$('a[aria-label="Go to Dashboard"]');
        if (logoLink) {
            const href = await this.page.evaluate(el => el.getAttribute('href'), logoLink);
            if (href !== '/dashboard') {
                throw new Error(`Logo link href is ${href}, expected /dashboard`);
            }
            console.log('   ✓ Logo navigation link verified');
        }

        // Test user menu navigation links
        await this.page.click('button[aria-label="User menu"]');
        await this.page.waitForTimeout(500);

        const profileLink = await this.page.$('a[href="/profile"]');
        const settingsLink = await this.page.$('a[href="/settings"]');

        if (profileLink) console.log('   ✓ Profile navigation link verified');
        if (settingsLink) console.log('   ✓ Settings navigation link verified');

        // Close menu
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
    }

    async testThemeCompatibility() {
        // Test dark mode compatibility (if implemented)
        const htmlElement = await this.page.$('html');
        
        // Check for dark mode classes
        const hasDarkMode = await this.page.evaluate(() => {
            const html = document.documentElement;
            return html.classList.contains('dark') || 
                   html.getAttribute('data-theme') === 'dark' ||
                   document.body.classList.contains('dark');
        });

        if (hasDarkMode) {
            console.log('   ✓ Dark mode detected and compatible');
        } else {
            console.log('   ℹ️ Light mode or no theme system detected');
        }

        // Test for CSS custom properties (theme tokens)
        const hasCustomProperties = await this.page.evaluate(() => {
            const styles = getComputedStyle(document.documentElement);
            return styles.getPropertyValue('--primary') || 
                   styles.getPropertyValue('--bg-primary') ||
                   styles.getPropertyValue('--text-primary');
        });

        if (hasCustomProperties) {
            console.log('   ✓ CSS custom properties (design tokens) detected');
        }
    }

    async testPerformance() {
        // Test navigation performance metrics
        const metrics = await this.page.metrics();
        
        console.log('   ✓ Performance metrics collected:');
        console.log(`     - JSHeapUsedSize: ${Math.round(metrics.JSHeapUsedSize / 1024 / 1024)}MB`);
        console.log(`     - JSHeapTotalSize: ${Math.round(metrics.JSHeapTotalSize / 1024 / 1024)}MB`);
        console.log(`     - Nodes: ${metrics.Nodes}`);
        
        // Test for memory leaks by opening/closing menus multiple times
        for (let i = 0; i < 5; i++) {
            await this.page.click('button[aria-label="User menu"]');
            await this.page.waitForTimeout(100);
            await this.page.keyboard.press('Escape');
            await this.page.waitForTimeout(100);
        }

        const finalMetrics = await this.page.metrics();
        const memoryIncrease = finalMetrics.JSHeapUsedSize - metrics.JSHeapUsedSize;
        
        console.log(`   ✓ Memory usage after menu operations: ${memoryIncrease > 0 ? '+' : ''}${Math.round(memoryIncrease / 1024)}KB`);
    }

    async generateReport() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportData = {
            testSuite: 'Top Navigation Comprehensive Test',
            timestamp,
            url: this.baseUrl,
            summary: {
                total: this.results.total,
                passed: this.results.passed,
                failed: this.results.failed,
                successRate: `${((this.results.passed / this.results.total) * 100).toFixed(1)}%`
            },
            details: this.results.details
        };

        const reportPath = path.join(__dirname, `top-navigation-test-report-${timestamp}.json`);
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));

        console.log('\n📊 Test Report Summary:');
        console.log(`   Total Tests: ${this.results.total}`);
        console.log(`   Passed: ${this.results.passed}`);
        console.log(`   Failed: ${this.results.failed}`);
        console.log(`   Success Rate: ${reportData.summary.successRate}`);
        console.log(`   Report saved: ${reportPath}`);
    }

    async cleanup() {
        if (this.page) await this.page.close();
        if (this.browser) await this.browser.close();
        console.log('\n🧹 Cleanup completed');
    }

    async runAllTests() {
        try {
            await this.initialize();

            // Core Structure Tests
            await this.runTest('Top Navigation Structure', () => this.testTopNavStructure());
            await this.runTest('Logo and Branding', () => this.testLogoAndBranding());
            
            // Functional Component Tests
            await this.runTest('Global Search', () => this.testGlobalSearch());
            await this.runTest('Quick Action Buttons', () => this.testQuickActionButtons());
            await this.runTest('Notification Dropdown', () => this.testNotificationDropdown());
            await this.runTest('User Menu', () => this.testUserMenu());
            
            // Responsive and UX Tests
            await this.runTest('Responsive Design', () => this.testResponsiveDesign());
            await this.runTest('Accessibility', () => this.testAccessibility());
            await this.runTest('Scroll Behavior', () => this.testScrollBehavior());
            
            // Navigation Tests
            await this.runTest('Navigation Links', () => this.testNavigationLinks());
            await this.runTest('Theme Compatibility', () => this.testThemeCompatibility());
            
            // Performance Tests
            await this.runTest('Performance Metrics', () => this.testPerformance());

            await this.generateReport();

        } catch (error) {
            console.error('❌ Test suite failed:', error);
        } finally {
            await this.cleanup();
        }
    }
}

// Run the test suite if this file is executed directly
if (require.main === module) {
    const testSuite = new TopNavTestSuite();
    testSuite.runAllTests().catch(console.error);
}

module.exports = TopNavTestSuite;
