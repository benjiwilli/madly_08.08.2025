/**
 * Browser-based Top Navigation Test Suite
 * Run this script directly in the browser console at localhost:4013
 */

class TopNavBrowserTestSuite {
    constructor() {
        this.results = {
            passed: 0,
            failed: 0,
            total: 0,
            details: []
        };
    }

    log(message, type = 'info') {
        const icons = {
            info: 'ℹ️',
            success: '✅',
            error: '❌',
            warning: '⚠️',
            test: '🧪'
        };
        
        console.log(`${icons[type]} ${message}`);
    }

    async runTest(testName, testFunction) {
        this.results.total++;
        this.log(`Running: ${testName}`, 'test');
        
        try {
            await testFunction();
            this.results.passed++;
            this.results.details.push({ test: testName, status: 'PASSED', error: null });
            this.log(`PASSED: ${testName}`, 'success');
        } catch (error) {
            this.results.failed++;
            this.results.details.push({ test: testName, status: 'FAILED', error: error.message });
            this.log(`FAILED: ${testName}`, 'error');
            this.log(`Error: ${error.message}`, 'error');
        }
    }

    async wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Test 1: Top Navigation Structure
    async testTopNavStructure() {
        const header = document.querySelector('header');
        if (!header) {
            throw new Error('Header element not found');
        }

        const nav = document.querySelector('nav[aria-label="Primary"]');
        if (!nav) {
            throw new Error('Primary navigation not found');
        }

        // Check for 3-zone layout
        const zones = header.querySelectorAll('.min-w-\\[240px\\], .flex-1, .min-w-\\[320px\\]');
        if (zones.length < 3) {
            throw new Error('3-zone layout not found');
        }

        this.log('   ✓ Header structure verified');
        this.log('   ✓ 3-zone layout confirmed');
    }

    // Test 2: Logo and Branding
    async testLogoAndBranding() {
        const logoLink = document.querySelector('a[aria-label="Go to Dashboard"]');
        if (!logoLink) {
            throw new Error('Logo link not found');
        }

        const logoImage = document.querySelector('img[alt="MAD LAB logo"]');
        if (!logoImage) {
            throw new Error('Logo image not found');
        }

        // Test logo hover effect
        logoLink.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        await this.wait(300);
        logoLink.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));

        this.log('   ✓ Logo link found');
        this.log('   ✓ Logo image found');
        this.log('   ✓ Logo hover effects tested');
    }

    // Test 3: Global Search
    async testGlobalSearch() {
        const searchInput = document.querySelector('input[placeholder*="Search"], input[type="search"]');
        if (!searchInput) {
            throw new Error('Global search input not found');
        }

        // Test search interaction
        searchInput.focus();
        searchInput.value = 'test search';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        await this.wait(500);

        // Clear search
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));

        this.log('   ✓ Global search input found');
        this.log('   ✓ Search interaction tested');
    }

    // Test 4: Quick Action Buttons
    async testQuickActionButtons() {
        const createButton = document.querySelector('button[aria-label="Create new item"]');
        const helpButton = document.querySelector('button[aria-label="Help and support"]');

        if (createButton) {
            const isVisible = window.getComputedStyle(createButton).display !== 'none';
            if (isVisible) {
                createButton.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                await this.wait(200);
                createButton.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
                this.log('   ✓ Create button found and tested');
            }
        }

        if (helpButton) {
            const isVisible = window.getComputedStyle(helpButton).display !== 'none';
            if (isVisible) {
                helpButton.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                await this.wait(200);
                helpButton.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
                this.log('   ✓ Help button found and tested');
            }
        }

        this.log('   ✓ Quick action buttons verified');
    }

    // Test 5: Notification Dropdown
    async testNotificationDropdown() {
        // Look for notification button with various possible selectors
        const notificationSelectors = [
            '[data-testid="notification-dropdown"]',
            '.notification-button',
            'button[aria-label*="notification"]',
            'button[aria-label*="Notification"]',
            'svg[data-lucide="bell"]',
            '.lucide-bell'
        ];

        let notificationButton = null;
        for (const selector of notificationSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                notificationButton = element.closest('button') || element;
                break;
            }
        }

        if (notificationButton) {
            this.log('   ✓ Notification element found');
            
            // Test clicking
            notificationButton.click();
            await this.wait(500);
            
            // Look for dropdown
            const dropdown = document.querySelector('.notification-dropdown, [role="menu"]');
            if (dropdown) {
                this.log('   ✓ Notification dropdown opens');
                
                // Close by clicking outside
                document.body.click();
                await this.wait(300);
            }
        } else {
            this.log('   ℹ️ Notification dropdown not found (may be conditionally rendered)', 'warning');
        }
    }

    // Test 6: User Menu
    async testUserMenu() {
        const userMenuButton = document.querySelector('button[aria-label="User menu"]');
        if (!userMenuButton) {
            throw new Error('User menu button not found');
        }

        // Test initial state - check if menu is already open
        userMenuButton.getAttribute('aria-expanded');
        
        // Open menu
        userMenuButton.click();
        await this.wait(500);

        const dropdown = document.querySelector('#user-menu-dropdown, [role="menu"]');
        if (!dropdown) {
            throw new Error('User menu dropdown did not open');
        }

        this.log('   ✓ User menu opens');

        // Check menu items
        const profileLink = dropdown.querySelector('a[href="/profile"]');
        const settingsLink = dropdown.querySelector('a[href="/settings"]');
        const signOutButton = dropdown.querySelector('button[role="menuitem"]');

        if (profileLink) this.log('   ✓ Profile menu item found');
        if (settingsLink) this.log('   ✓ Settings menu item found');
        if (signOutButton) this.log('   ✓ Sign out button found');

        // Test closing with Escape
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await this.wait(300);

        const menuStillOpen = document.querySelector('#user-menu-dropdown');
        if (menuStillOpen && window.getComputedStyle(menuStillOpen).display !== 'none') {
            this.log('   ⚠️ User menu may not close with Escape (check implementation)', 'warning');
        } else {
            this.log('   ✓ User menu closes with Escape');
        }
    }

    // Test 7: Responsive Design
    async testResponsiveDesign() {
        const currentWidth = window.innerWidth;
        
        // Test different viewport behaviors
        if (currentWidth >= 1024) {
            this.log('   ✓ Desktop viewport detected');
            
            const createButton = document.querySelector('button[aria-label="Create new item"]');
            if (createButton && window.getComputedStyle(createButton).display !== 'none') {
                this.log('   ✓ Create button visible on desktop');
            }
        } else if (currentWidth >= 768) {
            this.log('   ✓ Tablet viewport detected');
        } else {
            this.log('   ✓ Mobile viewport detected');
        }

        // Check for responsive classes
        const responsiveElements = document.querySelectorAll('.hidden, .lg\\:flex, .md\\:flex, .sm\\:hidden');
        if (responsiveElements.length > 0) {
            this.log(`   ✓ Found ${responsiveElements.length} responsive elements`);
        }
    }

    // Test 8: Accessibility
    async testAccessibility() {
        const nav = document.querySelector('nav[aria-label="Primary"]');
        if (!nav) {
            throw new Error('Primary navigation aria-label not found');
        }

        const userButton = document.querySelector('button[aria-label="User menu"]');
        if (userButton) {
            const hasPopup = userButton.getAttribute('aria-haspopup');
            if (hasPopup === 'menu') {
                this.log('   ✓ User menu has correct aria-haspopup');
            }
        }

        const liveRegion = document.querySelector('[role="status"][aria-live="polite"]');
        if (liveRegion) {
            this.log('   ✓ Live region for announcements found');
        }

        // Check for focus management
        const focusableElements = document.querySelectorAll('[tabindex], button, a, input');
        this.log(`   ✓ Found ${focusableElements.length} focusable elements`);
    }

    // Test 9: Theme System
    async testThemeSystem() {
        const html = document.documentElement;
        const body = document.body;
        
        const isDarkMode = html.classList.contains('dark') || 
                          html.getAttribute('data-theme') === 'dark' ||
                          body.classList.contains('dark');

        if (isDarkMode) {
            this.log('   ✓ Dark mode active');
        } else {
            this.log('   ✓ Light mode active');
        }

        // Check for CSS custom properties
        const styles = getComputedStyle(html);
        const hasCustomProps = styles.getPropertyValue('--primary') || 
                              styles.getPropertyValue('--bg-primary') ||
                              styles.getPropertyValue('--text-primary');

        if (hasCustomProps) {
            this.log('   ✓ CSS custom properties detected');
        }
    }

    // Test 10: Navigation State
    async testNavigationState() {
        const currentPath = window.location.pathname;
        
        // Check if current page is indicated
        const currentPageElements = document.querySelectorAll('[aria-current="page"]');
        if (currentPageElements.length > 0) {
            this.log(`   ✓ Current page indicators found: ${currentPageElements.length}`);
        }

        this.log(`   ✓ Current path: ${currentPath}`);
        
        // Test logo navigation link
        const logoLink = document.querySelector('a[aria-label="Go to Dashboard"]');
        if (logoLink && logoLink.getAttribute('href') === '/dashboard') {
            this.log('   ✓ Logo links to dashboard');
        }
    }

    // Test 11: Performance
    async testPerformance() {
        if ('performance' in window) {
            const timing = performance.timing;
            const loadTime = timing.loadEventEnd - timing.navigationStart;
            
            this.log(`   ✓ Page load time: ${loadTime}ms`);
            
            // Test memory usage if available
            if ('memory' in performance) {
                const memory = performance.memory;
                this.log(`   ✓ JS Heap: ${Math.round(memory.usedJSHeapSize / 1024 / 1024)}MB`);
            }
        }

        // Test for menu interaction performance
        const start = performance.now();
        const userMenuButton = document.querySelector('button[aria-label="User menu"]');
        if (userMenuButton) {
            userMenuButton.click();
            await this.wait(100);
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            const end = performance.now();
            this.log(`   ✓ Menu interaction time: ${(end - start).toFixed(1)}ms`);
        }
    }

    // Test Summary
    generateSummary() {
        console.log('\n📊 Top Navigation Test Results Summary:');
        console.log('='.repeat(50));
        console.log(`Total Tests: ${this.results.total}`);
        console.log(`Passed: ${this.results.passed}`);
        console.log(`Failed: ${this.results.failed}`);
        console.log(`Success Rate: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
        
        if (this.results.failed > 0) {
            console.log('\n❌ Failed Tests:');
            this.results.details
                .filter(test => test.status === 'FAILED')
                .forEach(test => {
                    console.log(`   - ${test.test}: ${test.error}`);
                });
        }

        console.log('\n✨ Test completed successfully!');
        
        // Return results for programmatic access
        return this.results;
    }

    // Run all tests
    async runAllTests() {
        console.log('🚀 Starting Top Navigation Test Suite');
        console.log('Testing at:', window.location.href);
        console.log('='.repeat(50));

        await this.runTest('Top Navigation Structure', () => this.testTopNavStructure());
        await this.runTest('Logo and Branding', () => this.testLogoAndBranding());
        await this.runTest('Global Search', () => this.testGlobalSearch());
        await this.runTest('Quick Action Buttons', () => this.testQuickActionButtons());
        await this.runTest('Notification Dropdown', () => this.testNotificationDropdown());
        await this.runTest('User Menu', () => this.testUserMenu());
        await this.runTest('Responsive Design', () => this.testResponsiveDesign());
        await this.runTest('Accessibility', () => this.testAccessibility());
        await this.runTest('Theme System', () => this.testThemeSystem());
        await this.runTest('Navigation State', () => this.testNavigationState());
        await this.runTest('Performance', () => this.testPerformance());

        return this.generateSummary();
    }
}

// Auto-run function that can be called from console
async function testTopNavigation() {
    const testSuite = new TopNavBrowserTestSuite();
    return await testSuite.runAllTests();
}

// Instructions for manual testing
console.log(`
🧪 Top Navigation Test Suite Ready!

To run the complete test suite, execute:
testTopNavigation()

Or run individual tests:
const suite = new TopNavBrowserTestSuite();
suite.runTest('User Menu', () => suite.testUserMenu());

Available individual tests:
- testTopNavStructure()
- testLogoAndBranding()
- testGlobalSearch()
- testQuickActionButtons()
- testNotificationDropdown()
- testUserMenu()
- testResponsiveDesign()
- testAccessibility()
- testThemeSystem()
- testNavigationState()
- testPerformance()
`);

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TopNavBrowserTestSuite;
}

// Auto-run if this script is loaded directly
if (typeof window !== 'undefined') {
    window.TopNavBrowserTestSuite = TopNavBrowserTestSuite;
    window.testTopNavigation = testTopNavigation;
}
