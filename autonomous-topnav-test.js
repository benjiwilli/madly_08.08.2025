#!/usr/bin/env node

/**
 * Autonomous Top Navigation Test Runner
 * This script runs tests autonomously and opens the browser for interactive testing
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import http from 'http';

const execAsync = promisify(exec);

class AutonomousTopNavTester {
    constructor() {
        this.baseUrl = 'http://localhost:4013';
        this.results = {
            serverStatus: false,
            basicConnectivity: false,
            browserTestLaunched: false,
            totalTests: 0,
            passed: 0,
            failed: 0
        };
    }

    async log(message, type = 'info') {
        const icons = {
            info: 'ℹ️',
            success: '✅',
            error: '❌',
            warning: '⚠️',
            test: '🧪',
            rocket: '🚀'
        };
        
        console.log(`${icons[type]} ${message}`);
    }

    async testServerConnectivity() {
        this.log('Testing server connectivity...', 'test');
        
        return new Promise((resolve, reject) => {
            const req = http.get(this.baseUrl, (res) => {
                if (res.statusCode === 200) {
                    this.results.serverStatus = true;
                    this.results.basicConnectivity = true;
                    this.log('Server is responding correctly', 'success');
                    resolve(true);
                } else {
                    this.log(`Server returned status: ${res.statusCode}`, 'error');
                    reject(new Error(`Server returned status: ${res.statusCode}`));
                }
            });
            
            req.on('error', (err) => {
                this.log(`Server connection failed: ${err.message}`, 'error');
                reject(err);
            });
            
            req.setTimeout(5000, () => {
                this.log('Server connection timeout', 'error');
                reject(new Error('Connection timeout'));
            });
        });
    }

    async fetchPageContent() {
        this.log('Fetching page content for analysis...', 'test');
        
        return new Promise((resolve, reject) => {
            let data = '';
            
            const req = http.get(this.baseUrl, (res) => {
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    resolve(data);
                });
            });
            
            req.on('error', (err) => {
                reject(err);
            });
        });
    }

    async analyzePageContent(html) {
        this.log('Analyzing page content for navigation elements...', 'test');
        
        const checks = [
            { name: 'Header element', pattern: /<header[^>]*>/i },
            { name: 'Navigation element', pattern: /<nav[^>]*aria-label[^>]*Primary[^>]*>/i },
            { name: 'Logo element', pattern: /MAD LAB logo|logo/i },
            { name: 'Search input', pattern: /<input[^>]*(?:search|Search)/i },
            { name: 'User menu', pattern: /User menu|user-menu/i },
            { name: 'React app', pattern: /<div[^>]*id[^>]*root[^>]*>/i },
            { name: 'JavaScript bundles', pattern: /<script[^>]*src[^>]*>/i },
            { name: 'CSS styles', pattern: /<link[^>]*stylesheet|<style/i }
        ];

        let passed = 0;
        let failed = 0;

        for (const check of checks) {
            if (check.pattern.test(html)) {
                this.log(`   ✓ ${check.name} found`, 'success');
                passed++;
            } else {
                this.log(`   ✗ ${check.name} missing`, 'error');
                failed++;
            }
        }

        this.results.totalTests += checks.length;
        this.results.passed += passed;
        this.results.failed += failed;

        return { passed, failed, total: checks.length };
    }

    async openBrowserForInteractiveTesting() {
        this.log('Opening browser for interactive testing...', 'test');
        
        try {
            // Try different browser commands based on OS
            const commands = [
                'open -a "Google Chrome"',  // macOS Chrome
                'open -a "Safari"',         // macOS Safari
                'open',                     // macOS default
                'google-chrome',            // Linux Chrome
                'firefox',                  // Linux Firefox
                'start chrome',             // Windows Chrome
                'start'                     // Windows default
            ];

            for (const cmd of commands) {
                try {
                    await execAsync(`${cmd} ${this.baseUrl}`);
                    this.log('Browser opened successfully', 'success');
                    this.results.browserTestLaunched = true;
                    break;
                } catch (err) {
                    // Try next command
                    continue;
                }
            }

            if (!this.results.browserTestLaunched) {
                this.log('Could not open browser automatically', 'warning');
                this.log(`Please manually open: ${this.baseUrl}`, 'info');
            }

        } catch (error) {
            this.log(`Browser launch error: ${error.message}`, 'warning');
            this.log(`Please manually open: ${this.baseUrl}`, 'info');
        }
    }

    async runBrowserConsoleTest() {
        this.log('Preparing browser console test script...', 'test');
        
        const browserTestScript = `
// === COPY THIS ENTIRE BLOCK TO BROWSER CONSOLE ===

class QuickTopNavTest {
    constructor() {
        this.results = { passed: 0, failed: 0, total: 0 };
    }

    log(msg, type = 'info') {
        const icons = { info: 'ℹ️', success: '✅', error: '❌', test: '🧪' };
        console.log(\`\${icons[type]} \${msg}\`);
    }

    async test(name, fn) {
        this.results.total++;
        console.log(\`🧪 Testing: \${name}\`);
        try {
            await fn();
            this.results.passed++;
            console.log(\`✅ PASSED: \${name}\`);
        } catch (e) {
            this.results.failed++;
            console.log(\`❌ FAILED: \${name} - \${e.message}\`);
        }
    }

    async runAll() {
        console.log('🚀 Starting Quick Top Navigation Tests\\n');
        
        await this.test('Header Structure', () => {
            const header = document.querySelector('header');
            if (!header) throw new Error('Header not found');
            const nav = document.querySelector('nav[aria-label="Primary"]');
            if (!nav) throw new Error('Primary nav not found');
        });

        await this.test('Logo Component', () => {
            const logo = document.querySelector('img[alt*="logo"], img[alt*="MAD LAB"]');
            if (!logo) throw new Error('Logo not found');
        });

        await this.test('Search Component', () => {
            const search = document.querySelector('input[type="search"], input[placeholder*="Search"]');
            if (!search) throw new Error('Search input not found');
        });

        await this.test('User Menu', () => {
            const userMenu = document.querySelector('button[aria-label*="User menu"], button[aria-label*="user menu"]');
            if (!userMenu) throw new Error('User menu button not found');
        });

        await this.test('Responsive Layout', () => {
            const viewport = window.innerWidth;
            console.log(\`   Current viewport: \${viewport}px\`);
            if (viewport < 300) throw new Error('Viewport too narrow');
        });

        console.log(\`\\n📊 Results: \${this.results.passed}/\${this.results.total} tests passed\`);
        console.log(\`Success rate: \${((this.results.passed/this.results.total)*100).toFixed(1)}%\`);
    }
}

// Auto-run the test
const quickTest = new QuickTopNavTest();
quickTest.runAll();

// === END OF COPY BLOCK ===
        `;

        console.log('\n' + '='.repeat(80));
        console.log('🔥 BROWSER CONSOLE TEST SCRIPT');
        console.log('='.repeat(80));
        console.log(browserTestScript);
        console.log('='.repeat(80));
        console.log('📋 INSTRUCTIONS:');
        console.log('1. Copy the script above');
        console.log('2. Open browser console (F12)');
        console.log('3. Paste and press Enter');
        console.log('='.repeat(80) + '\n');

        return browserTestScript;
    }

    async generateTestReport() {
        this.log('Generating test report...', 'test');
        
        const report = {
            timestamp: new Date().toISOString(),
            testType: 'Autonomous Top Navigation Test',
            baseUrl: this.baseUrl,
            results: this.results,
            summary: {
                serverConnectivity: this.results.serverStatus ? 'PASSED' : 'FAILED',
                pageAnalysis: this.results.totalTests > 0 ? `${this.results.passed}/${this.results.totalTests} checks passed` : 'NOT RUN',
                browserLaunch: this.results.browserTestLaunched ? 'SUCCESS' : 'MANUAL REQUIRED',
                overallStatus: this.results.serverStatus && this.results.passed > 0 ? 'READY FOR TESTING' : 'ISSUES DETECTED'
            },
            nextSteps: [
                'Run the browser console test script provided above',
                'Complete the manual testing checklist',
                'Test responsive breakpoints (mobile, tablet, desktop)',
                'Verify accessibility compliance',
                'Test all interactive elements'
            ]
        };

        console.log('\n' + '🏁 TEST EXECUTION COMPLETE'.padStart(50, '=').padEnd(80, '='));
        console.log('\n📊 SUMMARY:');
        console.log(`   Server Status: ${report.summary.serverConnectivity}`);
        console.log(`   Page Analysis: ${report.summary.pageAnalysis}`);
        console.log(`   Browser Launch: ${report.summary.browserLaunch}`);
        console.log(`   Overall Status: ${report.summary.overallStatus}`);
        
        console.log('\n🎯 NEXT STEPS:');
        report.nextSteps.forEach((step, i) => {
            console.log(`   ${i + 1}. ${step}`);
        });

        // Save report to file
        const reportFile = `topnav-test-report-${Date.now()}.json`;
        try {
            await import('fs').then(fs => {
                fs.promises.writeFile(reportFile, JSON.stringify(report, null, 2));
                this.log(`Report saved to: ${reportFile}`, 'success');
            });
        } catch (err) {
            this.log('Could not save report file', 'warning');
        }

        return report;
    }

    async runAutonomousTests() {
        console.log('\n🚀 STARTING AUTONOMOUS TOP NAVIGATION TESTING\n');
        
        try {
            // Test 1: Server connectivity
            await this.testServerConnectivity();

            // Test 2: Fetch and analyze page content
            const html = await this.fetchPageContent();
            await this.analyzePageContent(html);

            // Test 3: Launch browser for interactive testing
            await this.openBrowserForInteractiveTesting();

            // Test 4: Provide browser console test script
            await this.runBrowserConsoleTest();

            // Test 5: Generate comprehensive report
            await this.generateTestReport();

        } catch (error) {
            this.log(`Test execution failed: ${error.message}`, 'error');
            this.results.failed++;
        }
    }
}

// Run the autonomous test suite
const tester = new AutonomousTopNavTester();
tester.runAutonomousTests();
