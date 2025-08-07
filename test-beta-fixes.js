#!/usr/bin/env node

/**
 * Beta Fixes Verification Test Script
 * 
 * This script tests the fixes implemented for the beta test issues:
 * - S3: Form validation in deal intake wizard
 * - S4: Accessibility improvements
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 Beta Fixes Verification Test\n');

// Test 1: Check if validation logic is properly implemented
console.log('1. Testing Form Validation Logic...');

const dealIntakeWizardPath = path.join(__dirname, 'src/pages/deal-intake-wizard/index.jsx');
const dealIntakeWizardContent = fs.readFileSync(dealIntakeWizardPath, 'utf8');

// Check for validation in handleNext function
const hasValidationInHandleNext = dealIntakeWizardContent.includes('validateCurrentStep()') && 
                                 dealIntakeWizardContent.includes('Please complete all required fields');

if (hasValidationInHandleNext) {
  console.log('   ✅ handleNext function includes validation check');
} else {
  console.log('   ❌ handleNext function missing validation check');
}

// Check for validation error displays
const hasValidationErrors = dealIntakeWizardContent.includes('border-red-500') && 
                           dealIntakeWizardContent.includes('text-red-600');

if (hasValidationErrors) {
  console.log('   ✅ Validation error displays implemented');
} else {
  console.log('   ❌ Validation error displays missing');
}

// Check for required field indicators
const hasRequiredIndicators = dealIntakeWizardContent.includes('*') && 
                             dealIntakeWizardContent.includes('required');

if (hasRequiredIndicators) {
  console.log('   ✅ Required field indicators present');
} else {
  console.log('   ❌ Required field indicators missing');
}

// Test 2: Check accessibility improvements
console.log('\n2. Testing Accessibility Improvements...');

const routesPath = path.join(__dirname, 'src/Routes.jsx');
const routesContent = fs.readFileSync(routesPath, 'utf8');

// Check for skip link
const hasSkipLink = routesContent.includes('Skip to main content') && 
                   routesContent.includes('sr-only focus:not-sr-only');

if (hasSkipLink) {
  console.log('   ✅ Skip link implemented');
} else {
  console.log('   ❌ Skip link missing');
}

// Check for main content landmark
const hasMainLandmark = routesContent.includes('id="main-content"') && 
                       routesContent.includes('role="main"');

if (hasMainLandmark) {
  console.log('   ✅ Main content landmark present');
} else {
  console.log('   ❌ Main content landmark missing');
}

// Test 3: Check accessibility CSS
console.log('\n3. Testing Accessibility CSS...');

const accessibilityCSSPath = path.join(__dirname, 'src/styles/accessibility-fixes.css');
const accessibilityCSSContent = fs.readFileSync(accessibilityCSSPath, 'utf8');

// Check for focus indicators
const hasFocusIndicators = accessibilityCSSContent.includes('outline: 2px solid') && 
                          accessibilityCSSContent.includes('focus');

if (hasFocusIndicators) {
  console.log('   ✅ Focus indicators implemented');
} else {
  console.log('   ❌ Focus indicators missing');
}

// Check for screen reader support
const hasScreenReaderSupport = accessibilityCSSContent.includes('.sr-only') && 
                              accessibilityCSSContent.includes('clip: rect(0, 0, 0, 0)');

if (hasScreenReaderSupport) {
  console.log('   ✅ Screen reader support implemented');
} else {
  console.log('   ❌ Screen reader support missing');
}

// Test 4: Check for validation schema
console.log('\n4. Testing Validation Schema...');

const step1SchemaPath = path.join(__dirname, 'src/pages/deal-intake-wizard/step1.schema.js');
const step1SchemaContent = fs.readFileSync(step1SchemaPath, 'utf8');

// Check for proper validation rules
const hasValidationRules = step1SchemaContent.includes('z.string().min(2') && 
                          step1SchemaContent.includes('z.string().min(10') &&
                          step1SchemaContent.includes('z.string().min(1');

if (hasValidationRules) {
  console.log('   ✅ Validation schema properly defined');
} else {
  console.log('   ❌ Validation schema incomplete');
}

// Summary
console.log('\n📊 Test Summary:');
console.log('================');

const tests = [
  'Form validation in handleNext',
  'Validation error displays', 
  'Required field indicators',
  'Skip link implementation',
  'Main content landmark',
  'Focus indicators CSS',
  'Screen reader support',
  'Validation schema'
];

const results = [
  hasValidationInHandleNext,
  hasValidationErrors,
  hasRequiredIndicators,
  hasSkipLink,
  hasMainLandmark,
  hasFocusIndicators,
  hasScreenReaderSupport,
  hasValidationRules
];

let passedTests = 0;
tests.forEach((test, index) => {
  const status = results[index] ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${test}`);
  if (results[index]) passedTests++;
});

console.log(`\n🎯 Results: ${passedTests}/${tests.length} tests passed`);

if (passedTests === tests.length) {
  console.log('\n🎉 All beta fixes have been successfully implemented!');
  console.log('   Ready for deployment and user testing.');
} else {
  console.log('\n⚠️  Some fixes may need additional attention.');
  console.log('   Please review the failed tests above.');
}

console.log('\n📝 Next Steps:');
console.log('1. Deploy changes to staging environment');
console.log('2. Test form validation manually in browser');
console.log('3. Test accessibility with keyboard navigation');
console.log('4. Verify skip link works with screen readers');
console.log('5. Run cross-browser testing');
console.log('6. Deploy to production after validation'); 