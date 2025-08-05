// Quick DOM Test for Top Navigation - Run this in the browser console

console.log('🚀 Starting Top Navigation DOM Tests...\n');

// Wait for React to load if needed
setTimeout(() => {
    const tests = {
        passed: 0,
        failed: 0,
        total: 0,
        details: []
    };

    function test(name, fn) {
        tests.total++;
        console.log(`🧪 Testing: ${name}`);
        try {
            fn();
            tests.passed++;
            tests.details.push({ name, status: 'PASSED' });
            console.log(`✅ PASSED: ${name}`);
        } catch (e) {
            tests.failed++;
            tests.details.push({ name, status: 'FAILED', error: e.message });
            console.log(`❌ FAILED: ${name} - ${e.message}`);
        }
    }

    // Test 1: Basic Structure
    test('Page Structure', () => {
        const root = document.getElementById('root');
        if (!root) throw new Error('React root element not found');
        console.log('   ✓ React app root found');
    });

    // Test 2: Header Element
    test('Header Element', () => {
        const header = document.querySelector('header');
        if (!header) throw new Error('Header element not found');
        console.log('   ✓ Header element found');
        
        const styles = getComputedStyle(header);
        console.log(`   ✓ Header position: ${styles.position}`);
        console.log(`   ✓ Header z-index: ${styles.zIndex}`);
    });

    // Test 3: Navigation
    test('Primary Navigation', () => {
        const nav = document.querySelector('nav') || document.querySelector('[role="navigation"]');
        if (!nav) throw new Error('Navigation element not found');
        console.log('   ✓ Navigation element found');
    });

    // Test 4: Logo
    test('Logo Component', () => {
        const logo = document.querySelector('img[alt*="logo"]') || 
                    document.querySelector('img[alt*="MAD LAB"]') ||
                    document.querySelector('[data-testid*="logo"]') ||
                    document.querySelector('a[href="/dashboard"], a[href="/"]');
        if (!logo) throw new Error('Logo not found');
        console.log('   ✓ Logo component found');
    });

    // Test 5: Search
    test('Search Component', () => {
        const search = document.querySelector('input[type="search"]') ||
                      document.querySelector('input[placeholder*="search" i]') ||
                      document.querySelector('[role="searchbox"]') ||
                      document.querySelector('[data-testid*="search"]');
        if (!search) throw new Error('Search component not found');
        console.log('   ✓ Search component found');
    });

    // Test 6: User Menu
    test('User Menu', () => {
        const userMenu = document.querySelector('button[aria-label*="user" i]') ||
                        document.querySelector('[data-testid*="user"]') ||
                        document.querySelector('button[aria-haspopup="true"]') ||
                        document.querySelector('.user-menu') ||
                        document.querySelector('[role="button"][aria-expanded]');
        if (!userMenu) throw new Error('User menu not found');
        console.log('   ✓ User menu found');
    });

    // Test 7: Interactive Elements
    test('Interactive Elements', () => {
        const buttons = document.querySelectorAll('button');
        const links = document.querySelectorAll('a');
        const inputs = document.querySelectorAll('input');
        
        console.log(`   ✓ Found ${buttons.length} buttons`);
        console.log(`   ✓ Found ${links.length} links`);
        console.log(`   ✓ Found ${inputs.length} inputs`);
        
        if (buttons.length === 0 && links.length === 0) {
            throw new Error('No interactive elements found');
        }
    });

    // Test 8: Responsive Layout
    test('Responsive Layout', () => {
        const viewport = window.innerWidth;
        console.log(`   ✓ Viewport width: ${viewport}px`);
        
        if (viewport >= 1024) {
            console.log('   ✓ Desktop layout');
        } else if (viewport >= 768) {
            console.log('   ✓ Tablet layout');
        } else {
            console.log('   ✓ Mobile layout');
        }
    });

    // Test 9: CSS Classes
    test('CSS Framework Classes', () => {
        const elements = document.querySelectorAll('[class*="flex"], [class*="grid"], [class*="bg-"], [class*="text-"]');
        if (elements.length === 0) throw new Error('No CSS framework classes found');
        console.log(`   ✓ Found ${elements.length} styled elements`);
    });

    // Test 10: Accessibility
    test('Basic Accessibility', () => {
        const ariaLabels = document.querySelectorAll('[aria-label]');
        const roles = document.querySelectorAll('[role]');
        const focusable = document.querySelectorAll('button, a, input, select, textarea, [tabindex]');
        
        console.log(`   ✓ Found ${ariaLabels.length} aria-labels`);
        console.log(`   ✓ Found ${roles.length} role attributes`);
        console.log(`   ✓ Found ${focusable.length} focusable elements`);
    });

    // Results Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 TOP NAVIGATION TEST RESULTS');
    console.log('='.repeat(50));
    console.log(`Total Tests: ${tests.total}`);
    console.log(`Passed: ${tests.passed}`);
    console.log(`Failed: ${tests.failed}`);
    console.log(`Success Rate: ${((tests.passed / tests.total) * 100).toFixed(1)}%`);
    console.log('='.repeat(50));

    // Detailed Results
    console.log('\n📋 DETAILED RESULTS:');
    tests.details.forEach((test, i) => {
        const icon = test.status === 'PASSED' ? '✅' : '❌';
        console.log(`${i + 1}. ${icon} ${test.name} - ${test.status}`);
        if (test.error) {
            console.log(`   Error: ${test.error}`);
        }
    });

    // Interactive Testing Functions
    console.log('\n🔧 INTERACTIVE TEST FUNCTIONS:');
    console.log('Run these commands to test specific components:');
    console.log('');
    console.log('testUserMenu() - Test user menu functionality');
    console.log('testSearch() - Test search functionality');
    console.log('testResponsive() - Test responsive breakpoints');
    console.log('testAccessibility() - Test accessibility features');

    // Define interactive test functions
    window.testUserMenu = function() {
        console.log('🧪 Testing User Menu...');
        const userMenu = document.querySelector('button[aria-label*="user" i]') ||
                        document.querySelector('[data-testid*="user"]') ||
                        document.querySelector('button[aria-haspopup="true"]');
        
        if (userMenu) {
            console.log('✅ User menu button found');
            userMenu.click();
            setTimeout(() => {
                const dropdown = document.querySelector('[role="menu"], .dropdown, [aria-expanded="true"]');
                if (dropdown) {
                    console.log('✅ User menu dropdown opened');
                } else {
                    console.log('❌ User menu dropdown not found');
                }
            }, 500);
        } else {
            console.log('❌ User menu button not found');
        }
    };

    window.testSearch = function() {
        console.log('🧪 Testing Search...');
        const search = document.querySelector('input[type="search"], input[placeholder*="search" i]');
        if (search) {
            console.log('✅ Search input found');
            search.focus();
            search.value = 'test search';
            search.dispatchEvent(new Event('input', { bubbles: true }));
            console.log('✅ Search interaction simulated');
        } else {
            console.log('❌ Search input not found');
        }
    };

    window.testResponsive = function() {
        console.log('🧪 Testing Responsive Design...');
        const breakpoints = [375, 768, 1024, 1440];
        breakpoints.forEach(width => {
            console.log(`📱 Testing at ${width}px width...`);
            // Note: This would require actual viewport resizing in a real test
            console.log(`   Current viewport: ${window.innerWidth}px`);
        });
    };

    window.testAccessibility = function() {
        console.log('🧪 Testing Accessibility...');
        const focusableElements = document.querySelectorAll(
            'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        console.log(`Found ${focusableElements.length} focusable elements`);
        
        focusableElements.forEach((el, i) => {
            if (i < 5) { // Test first 5 elements
                el.focus();
                console.log(`✅ Element ${i + 1} focusable: ${el.tagName}`);
            }
        });
    };

    console.log('\n✨ Top Navigation testing complete! Use the functions above for additional testing.');

}, 2000); // Wait 2 seconds for React to load
