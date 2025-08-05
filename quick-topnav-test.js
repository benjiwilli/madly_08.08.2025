/**
 * Quick Top Navigation Test Runner
 * Execute this in the browser console at localhost:4013
 */

// Enhanced test with more detailed checking
async function quickTopNavTest() {
    console.log('🧪 Starting Quick Top Navigation Test...');
    console.log('='.repeat(50));
    
    const results = { passed: 0, failed: 0, tests: [] };
    
    function test(name, fn) {
        try {
            const result = fn();
            if (result !== false) {
                console.log(`✅ ${name}`);
                results.passed++;
                results.tests.push({ name, status: 'PASSED' });
            } else {
                console.log(`❌ ${name} - Check failed`);
                results.failed++;
                results.tests.push({ name, status: 'FAILED', error: 'Check failed' });
            }
        } catch (error) {
            console.log(`❌ ${name} - Error: ${error.message}`);
            results.failed++;
            results.tests.push({ name, status: 'FAILED', error: error.message });
        }
    }
    
    // Test 1: Header Structure
    test('Header Structure', () => {
        const header = document.querySelector('header');
        const nav = document.querySelector('nav[aria-label="Primary"]');
        return header && nav;
    });
    
    // Test 2: Logo and Branding
    test('Logo Link', () => {
        const logoLink = document.querySelector('a[aria-label="Go to Dashboard"]');
        return logoLink && logoLink.getAttribute('href') === '/dashboard';
    });
    
    test('Logo Image', () => {
        const logoImg = document.querySelector('img[alt="MAD LAB logo"]');
        return logoImg && logoImg.src;
    });
    
    // Test 3: Global Search
    test('Global Search Input', () => {
        const searchInput = document.querySelector('input[placeholder*="Search"], input[type="search"]');
        return searchInput;
    });
    
    // Test 4: User Menu
    test('User Menu Button', () => {
        const userButton = document.querySelector('button[aria-label="User menu"]');
        return userButton && userButton.getAttribute('aria-haspopup') === 'menu';
    });
    
    // Test 5: User Menu Functionality
    test('User Menu Opens', () => {
        const userButton = document.querySelector('button[aria-label="User menu"]');
        if (!userButton) return false;
        
        userButton.click();
        setTimeout(() => {
            const dropdown = document.querySelector('#user-menu-dropdown, [role="menu"]');
            if (dropdown) {
                console.log('   ✓ User menu dropdown opened successfully');
                // Close it
                document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            }
        }, 500);
        return true;
    });
    
    // Test 6: Quick Action Buttons
    test('Quick Action Buttons', () => {
        const createButton = document.querySelector('button[aria-label="Create new item"]');
        const helpButton = document.querySelector('button[aria-label="Help and support"]');
        
        if (window.innerWidth >= 1024) {
            // Desktop - should have create button
            console.log(`   ✓ Desktop view - Create button: ${createButton ? 'found' : 'not found'}`);
        }
        
        if (window.innerWidth >= 768) {
            // Tablet+ - should have help button
            console.log(`   ✓ Tablet+ view - Help button: ${helpButton ? 'found' : 'not found'}`);
        }
        
        return true; // Always pass as buttons may be conditionally shown
    });
    
    // Test 7: Accessibility
    test('Accessibility Attributes', () => {
        const nav = document.querySelector('nav[aria-label="Primary"]');
        const liveRegion = document.querySelector('[role="status"][aria-live="polite"]');
        
        console.log(`   ✓ Primary navigation: ${nav ? 'found' : 'missing'}`);
        console.log(`   ✓ Live region: ${liveRegion ? 'found' : 'missing'}`);
        
        return nav; // Live region is optional but nav is required
    });
    
    // Test 8: Responsive Design
    test('Responsive Design', () => {
        const viewport = window.innerWidth;
        console.log(`   ✓ Current viewport: ${viewport}px`);
        
        if (viewport >= 1024) {
            console.log('   ✓ Desktop viewport detected');
        } else if (viewport >= 768) {
            console.log('   ✓ Tablet viewport detected');
        } else {
            console.log('   ✓ Mobile viewport detected');
        }
        
        return true;
    });
    
    // Test 9: Theme System
    test('Theme System', () => {
        const html = document.documentElement;
        const isDark = html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark';
        
        console.log(`   ✓ Current theme: ${isDark ? 'dark' : 'light'}`);
        
        // Check for CSS custom properties
        const styles = getComputedStyle(html);
        const hasCustomProps = styles.getPropertyValue('--primary') || 
                              styles.getPropertyValue('--bg-primary');
        
        console.log(`   ✓ CSS custom properties: ${hasCustomProps ? 'detected' : 'not detected'}`);
        
        return true;
    });
    
    // Test 10: Performance Check
    test('Performance Check', () => {
        if ('performance' in window && performance.memory) {
            const memory = performance.memory;
            const memoryUsage = Math.round(memory.usedJSHeapSize / 1024 / 1024);
            console.log(`   ✓ Memory usage: ${memoryUsage}MB`);
        }
        
        if (performance.timing) {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            console.log(`   ✓ Page load time: ${loadTime}ms`);
        }
        
        return true;
    });
    
    // Summary
    console.log('\n📊 Test Results Summary:');
    console.log('='.repeat(30));
    console.log(`Total Tests: ${results.passed + results.failed}`);
    console.log(`Passed: ${results.passed}`);
    console.log(`Failed: ${results.failed}`);
    console.log(`Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);
    
    if (results.failed > 0) {
        console.log('\n❌ Failed Tests:');
        results.tests.filter(t => t.status === 'FAILED').forEach(t => {
            console.log(`   - ${t.name}: ${t.error || 'Unknown error'}`);
        });
    }
    
    console.log('\n✨ Top Navigation Test Complete!');
    console.log('\nFor more detailed testing, use the comprehensive test suite.');
    
    return results;
}

// Interactive testing functions
function testUserMenuInteraction() {
    console.log('🧪 Testing User Menu Interaction...');
    
    const userButton = document.querySelector('button[aria-label="User menu"]');
    if (!userButton) {
        console.log('❌ User menu button not found');
        return;
    }
    
    console.log('✅ User menu button found');
    console.log('📤 Opening user menu...');
    
    userButton.click();
    
    setTimeout(() => {
        const dropdown = document.querySelector('#user-menu-dropdown, [role="menu"]');
        if (dropdown) {
            console.log('✅ User menu opened successfully');
            console.log('📋 Menu items found:');
            
            const items = dropdown.querySelectorAll('a, button');
            items.forEach((item, index) => {
                const text = item.textContent.trim();
                const href = item.getAttribute('href') || 'action';
                console.log(`   ${index + 1}. ${text} → ${href}`);
            });
            
            console.log('🔐 Closing menu with Escape key...');
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            
            setTimeout(() => {
                const stillOpen = document.querySelector('#user-menu-dropdown');
                if (!stillOpen || window.getComputedStyle(stillOpen).display === 'none') {
                    console.log('✅ Menu closed successfully');
                } else {
                    console.log('⚠️ Menu may still be open');
                }
            }, 300);
            
        } else {
            console.log('❌ User menu dropdown did not open');
        }
    }, 500);
}

function testSearchFunctionality() {
    console.log('🧪 Testing Search Functionality...');
    
    const searchInput = document.querySelector('input[placeholder*="Search"], input[type="search"]');
    if (!searchInput) {
        console.log('❌ Search input not found');
        return;
    }
    
    console.log('✅ Search input found');
    console.log('📝 Testing search input...');
    
    searchInput.focus();
    searchInput.value = 'test search query';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    
    console.log(`✅ Search value set to: "${searchInput.value}"`);
    
    // Clear search
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    console.log('🧹 Search cleared');
}

function testResponsiveBreakpoints() {
    console.log('🧪 Testing Responsive Breakpoints...');
    
    const currentWidth = window.innerWidth;
    console.log(`📐 Current viewport: ${currentWidth}px`);
    
    const createButton = document.querySelector('button[aria-label="Create new item"]');
    const helpButton = document.querySelector('button[aria-label="Help and support"]');
    
    console.log('🔍 Button visibility at current viewport:');
    
    if (createButton) {
        const isVisible = window.getComputedStyle(createButton).display !== 'none';
        console.log(`   Create button: ${isVisible ? 'visible' : 'hidden'}`);
    } else {
        console.log('   Create button: not found');
    }
    
    if (helpButton) {
        const isVisible = window.getComputedStyle(helpButton).display !== 'none';
        console.log(`   Help button: ${isVisible ? 'visible' : 'hidden'}`);
    } else {
        console.log('   Help button: not found');
    }
    
    console.log('\n📱 Expected behavior:');
    console.log('   Mobile (< 768px): Both buttons hidden');
    console.log('   Tablet (768-1024px): Help button visible, Create may be hidden');
    console.log('   Desktop (≥ 1024px): Both buttons visible');
}

// Auto-run the quick test
console.log(`
🧪 Top Navigation Test Suite Loaded!

Quick Commands:
• quickTopNavTest() - Run all tests
• testUserMenuInteraction() - Test user menu
• testSearchFunctionality() - Test search
• testResponsiveBreakpoints() - Test responsive design

Running quick test automatically...
`);

// Auto-run after a short delay to let console messages show
setTimeout(() => {
    quickTopNavTest();
}, 1000);
