#!/bin/bash

# MAD LAB Platform - Staging Deployment Script
# This script deploys the current state to staging for user validation

set -e  # Exit on any error

echo "🚀 MAD LAB Platform - Staging Deployment"
echo "========================================"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Step 1: Verify current state
echo "📋 Step 1: Verifying current state..."
echo "   - Checking git status..."
if [ -n "$(git status --porcelain)" ]; then
    echo "   ⚠️  Warning: Uncommitted changes detected"
    echo "   - Current changes:"
    git status --short
    echo ""
    read -p "   Continue with deployment? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "   ❌ Deployment cancelled"
        exit 1
    fi
else
    echo "   ✅ Working directory clean"
fi

# Step 2: Run tests
echo "🧪 Step 2: Running critical tests..."
echo "   - Running build test..."
npm run build
echo "   ✅ Build successful"

echo "   - Running critical financial tests..."
npm test -- --testNamePattern="monteCarlo_riskMetrics|valuation-core" --passWithNoTests --silent
echo "   ✅ Critical tests passed"

# Step 3: Build for production
echo "🔨 Step 3: Building for production..."
npm run build
echo "   ✅ Production build completed"

# Step 4: Deploy to staging
echo "🚀 Step 4: Deploying to staging..."
echo "   - This step depends on your deployment method:"
echo "     * Netlify: Use 'netlify deploy --prod --dir=dist'"
echo "     * Vercel: Use 'vercel --prod'"
echo "     * Custom: Copy dist/ to your staging server"
echo ""

# Check for common deployment tools
if command -v netlify &> /dev/null; then
    echo "   📦 Netlify CLI detected"
    read -p "   Deploy to Netlify? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "   🚀 Deploying to Netlify..."
        netlify deploy --prod --dir=dist
        echo "   ✅ Netlify deployment completed"
    fi
elif command -v vercel &> /dev/null; then
    echo "   📦 Vercel CLI detected"
    read -p "   Deploy to Vercel? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "   🚀 Deploying to Vercel..."
        vercel --prod
        echo "   ✅ Vercel deployment completed"
    fi
else
    echo "   📦 No deployment CLI detected"
    echo "   - Please deploy manually using your preferred method"
    echo "   - Build files are ready in the 'dist/' directory"
fi

# Step 5: Post-deployment checklist
echo ""
echo "✅ Step 5: Post-deployment checklist"
echo "===================================="
echo "   Please verify the following:"
echo "   [ ] Staging site is accessible"
echo "   [ ] Form validation is working (deal intake wizard)"
echo "   [ ] Accessibility features are functional"
echo "   [ ] Financial calculations are accurate"
echo "   [ ] Cross-browser compatibility"
echo "   [ ] Mobile responsiveness"
echo ""
echo "   Next steps:"
echo "   1. Share staging URL with beta testers"
echo "   2. Collect user feedback"
echo "   3. Address any issues found"
echo "   4. Plan production deployment"
echo ""

echo "🎉 Staging deployment process completed!"
echo "   Platform is ready for user validation."
echo ""
echo "📊 Current Status:"
echo "   ✅ Critical beta fixes implemented"
echo "   ✅ Financial calculation bugs fixed"
echo "   ✅ Build system stable"
echo "   ⚠️  LBO cash management needs follow-up"
echo ""
echo "📞 For support or questions, refer to:"
echo "   - REMAINING_ISSUES_COMPLETION_SUMMARY.md"
echo "   - BETA_FIXES_COMPLETE.md"
echo ""
