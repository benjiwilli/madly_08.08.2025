#!/usr/bin/env node

/**
 * Manual Testing Script for Deal Intake Wizard
 * Provides testing instructions and automated checks where possible
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ManualDealIntakeWizardTester {
    constructor() {
        this.testResults = {
            baseline: {},
            navigation: {},
            formInputs: {},
            fileUpload: {},
            dueDiligence: {},
            aiAnalysis: {},
            dataMapping: {},
            validation: {},
            accessibility: {},
            performance: {},
            dataIntegrity: {},
            issues: [],
            recommendations: []
        };
        this.startTime = Date.now();
    }

    analyzeSourceCode() {
        console.log('🔍 ANALYZING SOURCE CODE STRUCTURE...');
        console.log('=====================================');
        
        try {
            // Check main wizard file
            const wizardPath = './src/pages/deal-intake-wizard/index.jsx';
            if (fs.existsSync(wizardPath)) {
                const wizardContent = fs.readFileSync(wizardPath, 'utf8');
                
                // Analyze key aspects
                const hasSteps = wizardContent.includes('steps = [');
                const hasNavigation = wizardContent.includes('goToStep');
                const hasValidation = wizardContent.includes('validation');
                const hasAccessibility = wizardContent.includes('aria-label');
                const hasErrorBoundary = wizardContent.includes('ErrorBoundary');
                const hasSessionSecurity = wizardContent.includes('SessionTimeoutModal');
                
                console.log(`📁 Main wizard file found: ✅`);
                console.log(`📋 Step configuration: ${hasSteps ? '✅' : '❌'}`);
                console.log(`🧭 Navigation logic: ${hasNavigation ? '✅' : '❌'}`);
                console.log(`✅ Validation logic: ${hasValidation ? '✅' : '❌'}`);
                console.log(`♿ Accessibility features: ${hasAccessibility ? '✅' : '❌'}`);
                console.log(`🛡️ Error boundaries: ${hasErrorBoundary ? '✅' : '❌'}`);
                console.log(`🔒 Security features: ${hasSessionSecurity ? '✅' : '❌'}`);
                
                // Count lines and complexity
                const lines = wizardContent.split('\n').length;
                const functions = (wizardContent.match(/const \w+\s*=\s*\(/g) || []).length;
                const hooks = (wizardContent.match(/use\w+/g) || []).length;
                
                console.log(`📊 Lines of code: ${lines}`);
                console.log(`📊 Functions: ${functions}`);
                console.log(`📊 React hooks: ${hooks}`);
                
                this.testResults.baseline.codeAnalysis = {
                    hasSteps,
                    hasNavigation,
                    hasValidation,
                    hasAccessibility,
                    hasErrorBoundary,
                    hasSessionSecurity,
                    lines,
                    functions,
                    hooks
                };
            } else {
                console.log('❌ Main wizard file not found');
                this.testResults.issues.push({
                    type: 'missing_file',
                    severity: 'critical',
                    message: 'Main wizard file not found at expected path',
                    file: wizardPath
                });
            }
            
            // Check component dependencies
            const componentPath = './src/pages/deal-intake-wizard/components';
            if (fs.existsSync(componentPath)) {
                const components = fs.readdirSync(componentPath).filter(f => f.endsWith('.jsx'));
                console.log(`🧩 Component files found: ${components.length}`);
                console.log(`   └─ ${components.join(', ')}`);
                
                this.testResults.baseline.components = components;
            }
            
        } catch (error) {
            console.error('❌ Source code analysis failed:', error.message);
            this.testResults.issues.push({
                type: 'analysis_error',
                severity: 'high',
                message: error.message
            });
        }
    }

    generateTestInstructions() {
        console.log('\n📋 MANUAL TESTING INSTRUCTIONS');
        console.log('==============================');
        console.log('Please follow these steps to test the Deal Intake Wizard:');
        console.log('URL: http://localhost:4014/deal-intake-wizard\n');

        const testSections = [
            {
                section: 'A. BASELINE TESTING',
                icon: '🏁',
                instructions: [
                    '1. Open http://localhost:4014/deal-intake-wizard in browser',
                    '2. Open Developer Tools (F12) and check Console tab',
                    '3. Wait for page to fully load (check for loading spinners)',
                    '4. Note any console errors or warnings',
                    '5. Verify page renders without layout shifts',
                    '6. Check that all main UI elements are visible'
                ],
                checkpoints: [
                    'Page loads within 3 seconds',
                    'No JavaScript errors in console',
                    'Progress steps are visible and styled correctly',
                    'Navigation buttons are present',
                    'Quick action toolbar is functional',
                    'No broken images or missing icons'
                ]
            },
            {
                section: 'B1. NAVIGATION TESTING',
                icon: '🧭',
                instructions: [
                    '1. Test clicking through progress steps 1-7',
                    '2. Use quick action buttons in top toolbar',
                    '3. Test Previous/Next buttons',
                    '4. Try jumping between non-adjacent steps',
                    '5. Verify step validation (e.g., files required for AI step)',
                    '6. Test keyboard navigation (Tab/Enter/Space)'
                ],
                checkpoints: [
                    'All 7 steps are reachable',
                    'Quick actions work correctly',
                    'Previous/Next buttons function properly',
                    'Step validation prevents invalid jumps',
                    'Keyboard navigation works',
                    'Visual feedback for current step is clear'
                ]
            },
            {
                section: 'B2. FORM INPUTS TESTING',
                icon: '📝',
                instructions: [
                    '1. Go to Step 1 (Deal Info)',
                    '2. Test all text input fields',
                    '3. Test dropdown selections (Sector, Deal Type, Priority)',
                    '4. Test numerical inputs (Deal Size, IRR, etc.)',
                    '5. Test date picker for Expected Close Date',
                    '6. Test textarea for Description',
                    '7. Try edge cases: empty fields, long text, special characters'
                ],
                checkpoints: [
                    'Required fields show validation errors when empty',
                    'All dropdowns populate and allow selection',
                    'Numerical fields accept only valid numbers',
                    'Date picker works correctly',
                    'Long text is handled gracefully',
                    'Special characters don\'t break form',
                    'Form data persists when navigating between steps'
                ]
            },
            {
                section: 'B3. FILE UPLOAD TESTING',
                icon: '📤',
                instructions: [
                    '1. Go to Step 2 (Upload Files)',
                    '2. Test drag and drop functionality',
                    '3. Test click-to-select files',
                    '4. Upload valid files: .xlsx, .csv, .pdf',
                    '5. Try invalid file types: .txt, .exe, .jpg',
                    '6. Test large files (over 50MB limit)',
                    '7. Test multiple file uploads',
                    '8. Test file removal functionality'
                ],
                checkpoints: [
                    'Drag and drop zone is visually clear',
                    'File selection dialog opens on click',
                    'Valid file types upload successfully',
                    'Invalid file types are rejected with clear messages',
                    'File size limits are enforced',
                    'Upload progress is shown',
                    'Files can be removed after upload',
                    'Upload errors are handled gracefully'
                ]
            },
            {
                section: 'B4. DUE DILIGENCE TESTING',
                icon: '✅',
                instructions: [
                    '1. Go to Step 3 (Due Diligence)',
                    '2. Test DiligenceChecklist component',
                    '3. Test DocumentTracker component',
                    '4. Add/check items in checklist',
                    '5. Test document upload in tracker',
                    '6. Verify data persistence'
                ],
                checkpoints: [
                    'Diligence checklist loads without errors',
                    'Items can be checked/unchecked',
                    'Document tracker accepts uploads',
                    'Progress is tracked correctly',
                    'Components handle empty states gracefully'
                ]
            },
            {
                section: 'B5. AI ANALYSIS TESTING',
                icon: '🤖',
                instructions: [
                    '1. Upload files in Step 2 first',
                    '2. Go to Step 4 (AI Analysis)',
                    '3. Click "Start AI Analysis" button',
                    '4. Observe loading states and progress indicators',
                    '5. Wait for analysis to complete',
                    '6. Verify results display (deal score, insights, risk assessment)',
                    '7. Test error scenarios (network failures)',
                    '8. Test "Retry Analysis" functionality'
                ],
                checkpoints: [
                    'AI analysis can only be started with uploaded files',
                    'Loading states are clear and informative',
                    'Progress indicators work correctly',
                    'Results display properly when complete',
                    'Error states are handled gracefully',
                    'Retry functionality works',
                    'Analysis results affect wizard state'
                ]
            },
            {
                section: 'B6. DATA MAPPING & VALIDATION TESTING',
                icon: '🗺️',
                instructions: [
                    '1. Complete AI analysis first',
                    '2. Go to Step 5 (Data Mapping)',
                    '3. Test data mapping interface',
                    '4. Use "Auto-Map" functionality',
                    '5. Go to Step 6 (Validation)',
                    '6. Run validation checks',
                    '7. Review validation results'
                ],
                checkpoints: [
                    'Data mapping interface loads extracted data',
                    'Auto-mapping suggestions work',
                    'Manual mapping can be adjusted',
                    'Validation runs without errors',
                    'Validation results are comprehensive',
                    'Issues are clearly identified'
                ]
            },
            {
                section: 'B7. COMPLETE WORKFLOW TESTING',
                icon: '🏁',
                instructions: [
                    '1. Start fresh wizard session',
                    '2. Complete all steps in sequence',
                    '3. Fill all required fields',
                    '4. Upload at least one file',
                    '5. Run AI analysis',
                    '6. Complete data mapping',
                    '7. Run validation',
                    '8. Go to Step 7 (Review)',
                    '9. Verify all data is displayed correctly',
                    '10. Click "Create Deal" button',
                    '11. Verify success state (Step 8)'
                ],
                checkpoints: [
                    'Complete workflow can be finished without errors',
                    'All data is preserved throughout process',
                    'Review step shows comprehensive summary',
                    'Deal creation succeeds',
                    'Success page displays correctly',
                    'User can navigate to dashboard or create another deal'
                ]
            },
            {
                section: 'C. ACCESSIBILITY TESTING',
                icon: '♿',
                instructions: [
                    '1. Test with keyboard only (no mouse)',
                    '2. Tab through all interactive elements',
                    '3. Use Enter/Space to activate buttons',
                    '4. Test with screen reader (if available)',
                    '5. Check focus visibility',
                    '6. Verify ARIA labels and roles',
                    '7. Test color contrast',
                    '8. Test with browser zoom at 200%'
                ],
                checkpoints: [
                    'All interactive elements are keyboard accessible',
                    'Focus indicators are clearly visible',
                    'Tab order is logical and intuitive',
                    'ARIA labels provide meaningful descriptions',
                    'Screen reader announces step changes',
                    'Color is not the only way to convey information',
                    'Interface remains usable at high zoom levels'
                ]
            },
            {
                section: 'D. PERFORMANCE TESTING',
                icon: '⚡',
                instructions: [
                    '1. Test with large files (close to 50MB limit)',
                    '2. Upload multiple files simultaneously',
                    '3. Test on slower network connection',
                    '4. Monitor memory usage during navigation',
                    '5. Test responsiveness during AI analysis',
                    '6. Check loading states and timeouts'
                ],
                checkpoints: [
                    'Large file uploads work without freezing',
                    'Multiple uploads don\'t crash the application',
                    'Slow networks show appropriate loading states',
                    'Memory usage remains reasonable',
                    'UI remains responsive during processing',
                    'Timeouts are handled gracefully'
                ]
            },
            {
                section: 'E. DATA INTEGRITY TESTING',
                icon: '🔒',
                instructions: [
                    '1. Fill form data and navigate between steps',
                    '2. Refresh page mid-process (test recovery)',
                    '3. Test browser back/forward buttons',
                    '4. Test concurrent sessions in different tabs',
                    '5. Test data validation edge cases',
                    '6. Test error boundary scenarios'
                ],
                checkpoints: [
                    'Form data persists across step navigation',
                    'Page refresh doesn\'t lose critical data',
                    'Browser navigation doesn\'t break wizard state',
                    'Multiple sessions don\'t interfere with each other',
                    'Invalid data is caught and handled properly',
                    'Application doesn\'t crash on unexpected errors'
                ]
            }
        ];

        testSections.forEach((section) => {
            console.log(`\n${section.icon} ${section.section}`);
            console.log('-'.repeat(section.section.length + 4));
            
            console.log('\nInstructions:');
            section.instructions.forEach(instruction => console.log(`  ${instruction}`));
            
            console.log('\nCheckpoints (mark ✅ or ❌):');
            section.checkpoints.forEach(checkpoint => console.log(`  ☐ ${checkpoint}`));
        });
    }

    analyzeComponentStructure() {
        console.log('\n🧩 COMPONENT STRUCTURE ANALYSIS');
        console.log('===============================');
        
        const componentFiles = [
            'FileUploadZone.jsx',
            'DataMappingStep.jsx',
            'DealScoringPanel.jsx',
            'ValidationSummary.jsx',
            'CollaborationPanel.jsx',
            'FinancialModelIntegration.jsx'
        ];

        componentFiles.forEach(filename => {
            const filePath = `./src/pages/deal-intake-wizard/components/${filename}`;
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, 'utf8');
                const lines = content.split('\n').length;
                const hasProps = content.includes('props') || content.includes('({');
                const hasState = content.includes('useState') || content.includes('useEffect');
                const hasValidation = content.includes('validation') || content.includes('validate');
                const hasErrorHandling = content.includes('try') || content.includes('catch');
                
                console.log(`📄 ${filename}`);
                console.log(`   Lines: ${lines}`);
                console.log(`   Props: ${hasProps ? '✅' : '❌'}`);
                console.log(`   State: ${hasState ? '✅' : '❌'}`);
                console.log(`   Validation: ${hasValidation ? '✅' : '❌'}`);
                console.log(`   Error Handling: ${hasErrorHandling ? '✅' : '❌'}`);
            } else {
                console.log(`❌ ${filename} - NOT FOUND`);
                this.testResults.issues.push({
                    type: 'missing_component',
                    severity: 'high',
                    message: `Component file ${filename} not found`,
                    file: filePath
                });
            }
        });
    }

    generateStaticRecommendations() {
        console.log('\n🔧 STATIC CODE ANALYSIS RECOMMENDATIONS');
        console.log('======================================');
        
        const recommendations = [];

        // Check main wizard file for common issues
        const wizardPath = './src/pages/deal-intake-wizard/index.jsx';
        if (fs.existsSync(wizardPath)) {
            const content = fs.readFileSync(wizardPath, 'utf8');
            
            // Check for potential issues
            if (content.includes('mockToast')) {
                recommendations.push({
                    priority: 'HIGH',
                    title: 'Replace Mock Toast with Real Implementation',
                    description: 'The wizard uses mockToast functions which may not provide proper user feedback.',
                    component: 'DealIntakeWizard.jsx - lines 101-106',
                    suggestedFix: 'Replace mockToast with proper useToast hook from toast context.',
                    codeExample: `
// Replace:
const mockToast = { success: (msg) => console.log('Toast success:', msg) };

// With:
const { toast } = useToast();
const showToast = { success: toast.success, error: toast.error };`
                });
            }

            if (content.includes('mockCreateDeal')) {
                recommendations.push({
                    priority: 'HIGH',
                    title: 'Implement Real Deal Creation API',
                    description: 'The wizard uses mock deal creation which won\'t persist data.',
                    component: 'DealIntakeWizard.jsx - lines 108-111',
                    suggestedFix: 'Connect to real createDeal API endpoint from useDeals hook.',
                    codeExample: `
// Replace:
const mockCreateDeal = async (dealData) => { /* mock */ };

// With:
const { createDeal } = useDeals();`
                });
            }

            if (content.includes('mockUserProfile')) {
                recommendations.push({
                    priority: 'MEDIUM',
                    title: 'Use Real User Profile Data',
                    description: 'Mock user profile may cause authentication and ownership issues.',
                    component: 'DealIntakeWizard.jsx - line 113',
                    suggestedFix: 'Get user profile from AuthContext.',
                    codeExample: `
// Replace:
const mockUserProfile = { id: 'mock-user-id', full_name: 'Test User' };

// With:
const { user } = useAuth();`
                });
            }

            if (!content.includes('ErrorBoundary')) {
                recommendations.push({
                    priority: 'MEDIUM',
                    title: 'Add Error Boundary Protection',
                    description: 'Complex wizard needs error boundary to prevent complete crashes.',
                    component: 'DealIntakeWizard.jsx',
                    suggestedFix: 'Wrap wizard content in ErrorBoundary component.',
                    codeExample: `
<ErrorBoundary fallback={<div>Something went wrong with the wizard</div>}>
  {/* wizard content */}
</ErrorBoundary>`
                });
            }

            if (content.split('\n').length > 2000) {
                recommendations.push({
                    priority: 'MEDIUM',
                    title: 'Consider Breaking Up Large Component',
                    description: 'Main wizard component is very large (1900+ lines), making it hard to maintain.',
                    component: 'DealIntakeWizard.jsx',
                    suggestedFix: 'Extract step rendering logic into separate components.',
                    codeExample: `
// Create separate components like:
// - DealInfoStep.jsx
// - FileUploadStep.jsx  
// - AIAnalysisStep.jsx
// etc.`
                });
            }

            // Check for accessibility improvements
            if (!content.includes('role=')) {
                recommendations.push({
                    priority: 'LOW',
                    title: 'Add More ARIA Roles',
                    description: 'Additional ARIA roles would improve screen reader experience.',
                    component: 'DealIntakeWizard.jsx',
                    suggestedFix: 'Add role="form" to form sections and role="status" to loading states.'
                });
            }
        }

        // Check FileUploadZone component
        const uploadPath = './src/pages/deal-intake-wizard/components/FileUploadZone.jsx';
        if (fs.existsSync(uploadPath)) {
            const content = fs.readFileSync(uploadPath, 'utf8');
            
            if (content.includes('supabase')) {
                recommendations.push({
                    priority: 'LOW',
                    title: 'Add Upload Error Recovery',
                    description: 'File upload should handle Supabase connection failures gracefully.',
                    component: 'FileUploadZone.jsx',
                    suggestedFix: 'Add retry mechanism and offline storage for failed uploads.'
                });
            }

            if (!content.includes('AbortController')) {
                recommendations.push({
                    priority: 'LOW',
                    title: 'Add Upload Cancellation',
                    description: 'Large file uploads should be cancellable by users.',
                    component: 'FileUploadZone.jsx',
                    suggestedFix: 'Implement AbortController for upload cancellation.'
                });
            }
        }

        this.testResults.recommendations = recommendations.sort((a, b) => {
            const priorityOrder = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });

        // Display recommendations
        recommendations.forEach((rec, index) => {
            console.log(`\n${index + 1}. [${rec.priority}] ${rec.title}`);
            console.log(`   Component: ${rec.component}`);
            console.log(`   Issue: ${rec.description}`);
            console.log(`   Fix: ${rec.suggestedFix}`);
            if (rec.codeExample) {
                console.log(`   Code Example:${rec.codeExample}`);
            }
        });
    }

    generateReport() {
        console.log('\n📄 GENERATING COMPREHENSIVE REPORT');
        console.log('==================================');

        const report = {
            summary: {
                testType: 'MANUAL_TESTING_WITH_STATIC_ANALYSIS',
                timestamp: new Date().toISOString(),
                duration: `${((Date.now() - this.startTime) / 1000).toFixed(2)} seconds`,
                recommendations: this.testResults.recommendations.length,
                criticalIssues: this.testResults.issues.filter(i => i.severity === 'critical').length,
                highIssues: this.testResults.issues.filter(i => i.severity === 'high').length,
                mediumIssues: this.testResults.issues.filter(i => i.severity === 'medium').length
            },
            analysis: this.testResults.baseline,
            issues: this.testResults.issues,
            recommendations: this.testResults.recommendations,
            manualTestingRequired: true,
            testingInstructionsProvided: true
        };

        // Write report to file
        const reportPath = path.join(__dirname, 'deal-intake-wizard-analysis-report.json');
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

        console.log('\n📊 ANALYSIS SUMMARY');
        console.log('==================');
        console.log(`🔍 Analysis Duration: ${report.summary.duration}`);
        console.log(`🚨 Critical Issues: ${report.summary.criticalIssues}`);
        console.log(`⚠️  High Priority Issues: ${report.summary.highIssues}`);
        console.log(`📋 Medium Priority Issues: ${report.summary.mediumIssues}`);
        console.log(`🔧 Recommendations: ${report.summary.recommendations}`);
        console.log(`📄 Full report saved to: ${reportPath}`);

        return report;
    }

    run() {
        console.log('🚀 Deal Intake Wizard Analysis & Testing Guide');
        console.log('==============================================');
        console.log('This tool provides static analysis and manual testing instructions.');
        console.log('For complete testing, please follow the manual instructions provided.\n');

        this.analyzeSourceCode();
        this.analyzeComponentStructure();
        this.generateStaticRecommendations();
        this.generateTestInstructions();
        
        const report = this.generateReport();
        
        console.log('\n✅ Analysis complete! Please follow the manual testing instructions above.');
        console.log('🔗 Application URL: http://localhost:4014/deal-intake-wizard');
        
        return report;
    }
}

// Run the analysis if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const tester = new ManualDealIntakeWizardTester();
    tester.run();
}

export default ManualDealIntakeWizardTester;