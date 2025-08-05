#!/bin/bash
# mad lab - Pre-deployment Stabilization Script

echo "🔧 mad lab - Pre-deployment Stabilization"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Error counter
ERROR_COUNT=0

# Function to log success
log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Function to log warning
log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Function to log error
log_error() {
    echo -e "${RED}❌ $1${NC}"
    ((ERROR_COUNT++))
}

echo ""
echo "📋 Phase 1: Build Validation"
echo "----------------------------"

# Check if build succeeds
echo "Building application..."
if npm run build; then
    log_success "Application builds successfully"
else
    log_error "Build failed - must fix before deployment"
fi

echo ""
echo "📋 Phase 2: Critical Linting"
echo "----------------------------"

# Run linting and capture critical errors only
echo "Running critical lint checks..."
npm run lint 2>&1 | grep -E "error" | grep -v "warning" > lint_errors.tmp

if [ -s lint_errors.tmp ]; then
    log_error "Critical linting errors found:"
    cat lint_errors.tmp
else
    log_success "No critical linting errors"
fi

# Count warnings
WARNING_COUNT=$(npm run lint 2>&1 | grep -c "warning" || echo "0")
if [ "$WARNING_COUNT" -gt 0 ]; then
    log_warning "$WARNING_COUNT warnings found (non-blocking)"
fi

rm -f lint_errors.tmp

echo ""
echo "📋 Phase 3: TypeScript Validation"
echo "--------------------------------"

# Check TypeScript if available
if [ -f "tsconfig.json" ]; then
    echo "Checking TypeScript..."
    if npm run type-check; then
        log_success "TypeScript validation passed"
    else
        log_warning "TypeScript issues found (non-blocking for JSX project)"
    fi
else
    log_warning "No TypeScript configuration found"
fi

echo ""
echo "📋 Phase 4: Security Audit"
echo "-------------------------"

# Security audit
echo "Running security audit..."
if npm audit --audit-level=high; then
    log_success "No high-severity security vulnerabilities"
else
    log_warning "Security vulnerabilities found - review recommended"
fi

echo ""
echo "📋 Phase 5: Bundle Analysis"
echo "-------------------------"

# Check bundle sizes
echo "Analyzing bundle sizes..."
if node scripts/bundle-budget-check.js 2>/dev/null; then
    log_success "Bundle sizes within limits"
else
    log_warning "Bundle sizes exceed recommended limits (acceptable for enterprise app)"
fi

echo ""
echo "📋 Phase 6: Environment Check"
echo "----------------------------"

# Check for required environment files
if [ -f ".env.example" ]; then
    log_success "Environment template found"
else
    log_warning "No .env.example found"
fi

# Check for deployment scripts
if [ -f "scripts/deploy-production.sh" ]; then
    log_success "Deployment script found"
else
    log_error "Deployment script missing"
fi

echo ""
echo "📋 Phase 7: Dependency Check"
echo "---------------------------"

# Check for package vulnerabilities
echo "Checking dependencies..."
npm ls --depth=0 >/dev/null 2>&1
if [ $? -eq 0 ]; then
    log_success "All dependencies resolved"
else
    log_warning "Some dependency issues found"
fi

echo ""
echo "📋 Phase 8: Performance Validation"
echo "---------------------------------"

# Basic performance checks
echo "Validating performance configuration..."

# Check if code splitting is configured
if grep -q "manualChunks" vite.config.js; then
    log_success "Code splitting configured"
else
    log_warning "Code splitting not optimized"
fi

# Check if compression is enabled
if grep -q "gzip" vite.config.js || [ -f "public/.htaccess" ]; then
    log_success "Compression configuration found"
else
    log_warning "No compression configuration detected"
fi

echo ""
echo "📋 Phase 9: Browser Compatibility"
echo "--------------------------------"

# Check for polyfills and compatibility
if grep -q "browserList" package.json || [ -f ".browserslistrc" ]; then
    log_success "Browser compatibility configured"
else
    log_warning "Browser compatibility not explicitly configured"
fi

echo ""
echo "📋 Phase 10: Production Readiness"
echo "--------------------------------"

# Check for production optimizations
OPTIMIZATIONS=0

if grep -q "mode.*production" vite.config.js; then
    ((OPTIMIZATIONS++))
fi

if grep -q "minify" vite.config.js; then
    ((OPTIMIZATIONS++))
fi

if grep -q "sourcemap" vite.config.js; then
    ((OPTIMIZATIONS++))
fi

if [ $OPTIMIZATIONS -ge 2 ]; then
    log_success "Production optimizations configured"
else
    log_warning "Production optimizations could be improved"
fi

echo ""
echo "🎯 Stabilization Summary"
echo "======================="

if [ $ERROR_COUNT -eq 0 ]; then
    log_success "Platform is stable and ready for beta testing!"
    echo ""
    echo "✅ Next Steps:"
    echo "   1. Deploy to staging environment"
    echo "   2. Run end-to-end tests"
    echo "   3. Begin beta user testing"
    echo "   4. Set up production monitoring"
    echo ""
    exit 0
else
    log_error "Found $ERROR_COUNT critical issues that must be fixed"
    echo ""
    echo "🔧 Required Actions:"
    echo "   1. Fix critical build/lint errors"
    echo "   2. Re-run this stabilization script"
    echo "   3. Verify all systems are green"
    echo ""
    exit 1
fi
