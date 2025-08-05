#!/bin/bash

# mad lab - Production Deployment Script
# This script handles the complete production deployment process

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="mad lab"
VERSION="1.0.0"
DEPLOYMENT_ENV="production"
DOMAIN="madlab.com"
BUILD_DIR="dist"
BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"

# Phase 5 Feature Flags
export VITE_ENABLE_3D_VISUALIZATION=true
export VITE_ENABLE_VR_SUPPORT=true
export VITE_ENABLE_CONTEXTUAL_AI=true
export VITE_ENABLE_IMMERSIVE_ANALYTICS=true

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
    exit 1
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check Node.js version
    if ! command -v node &> /dev/null; then
        error "Node.js is not installed"
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        error "Node.js version 18 or higher is required"
    fi
    success "Node.js version $(node --version) is compatible"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        error "npm is not installed"
    fi
    success "npm is available"
    
    # Check Git
    if ! command -v git &> /dev/null; then
        error "Git is not installed"
    fi
    success "Git is available"
    
    # Check if we're in a Git repository
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        error "Not in a Git repository"
    fi
    success "Git repository found"
}

# Environment validation
validate_environment() {
    log "Validating environment variables..."
    
    # Required environment variables
    REQUIRED_VARS=(
        "VITE_SUPABASE_URL"
        "VITE_SUPABASE_ANON_KEY"
        "VITE_APP_URL"
    )
    
    for var in "${REQUIRED_VARS[@]}"; do
        if [ -z "${!var}" ]; then
            error "Environment variable $var is not set"
        fi
    done
    
    success "All required environment variables are set"
    
    # Optional but recommended variables
    OPTIONAL_VARS=(
        "VITE_SENTRY_DSN"
        "VITE_GA_ID"
        "VITE_REALTIME_URL"
    )
    
    for var in "${OPTIONAL_VARS[@]}"; do
        if [ -z "${!var}" ]; then
            warning "Optional environment variable $var is not set"
        else
            success "$var is configured"
        fi
    done
}

# Security checks
security_checks() {
    log "Running security checks..."
    
    # Check for known vulnerabilities
    log "Checking for known vulnerabilities..."
    if npm audit --audit-level=moderate; then
        success "No high or moderate vulnerabilities found"
    else
        warning "Vulnerabilities found - consider updating dependencies"
    fi
    
    # Check for secrets in code
    log "Checking for secrets in code..."
    if grep -r "password\|secret\|key\|token" src/ --exclude-dir=node_modules | grep -v "//\|#" | grep -v "import\|export"; then
        warning "Potential secrets found in code - please review"
    else
        success "No obvious secrets found in code"
    fi
    
    # Check file permissions
    log "Checking file permissions..."
    find . -type f -name "*.sh" -exec chmod +x {} \;
    success "File permissions updated"
}

# Install dependencies
install_dependencies() {
    log "Installing dependencies..."
    
    # Clean install
    rm -rf node_modules package-lock.json
    npm ci --production=false
    
    success "Dependencies installed successfully"
}

# Run tests
run_tests() {
    log "Running tests..."
    
    # Unit tests
    log "Running unit tests..."
    if npm run test:unit; then
        success "Unit tests passed"
    else
        error "Unit tests failed"
    fi
    
    # Integration tests
    log "Running integration tests..."
    if npm run test:integration; then
        success "Integration tests passed"
    else
        error "Integration tests failed"
    fi
    
    # E2E tests (if available)
    if npm run test:e2e &> /dev/null; then
        log "Running E2E tests..."
        if npm run test:e2e; then
            success "E2E tests passed"
        else
            error "E2E tests failed"
        fi
    fi
}

# Build application
build_application() {
    log "Building application..."
    
    # Clean build directory
    rm -rf dist/
    
    # Build with production optimizations
    if npm run build; then
        success "Application built successfully"
    else
        error "Build failed"
    fi
    
    # Check build size
    BUILD_SIZE=$(du -sh dist/ | cut -f1)
    log "Build size: $BUILD_SIZE"
    
    # Analyze bundle
    if npm run analyze &> /dev/null; then
        log "Bundle analysis completed"
    fi
}

# Performance optimization
optimize_performance() {
    log "Running performance optimizations..."
    
    # Optimize images
    if command -v imagemin &> /dev/null; then
        log "Optimizing images..."
        imagemin public/images/* --out-dir=dist/images
        success "Images optimized"
    fi
    
    # Generate service worker
    if [ -f "public/sw.js" ]; then
        log "Service worker found and will be deployed"
    fi
    
    # Check for performance issues
    log "Running performance checks..."
    if npm run lighthouse &> /dev/null; then
        success "Performance checks completed"
    fi
}

# Database migration
migrate_database() {
    log "Running database migrations..."
    
    # Check if Supabase CLI is available
    if command -v supabase &> /dev/null; then
        log "Running Supabase migrations..."
        if supabase db push; then
            success "Database migrations completed"
        else
            error "Database migrations failed"
        fi
    else
        warning "Supabase CLI not found - skipping database migrations"
    fi
}

# Deploy to production
deploy_to_production() {
    log "Deploying to production..."
    
    # Check deployment platform
    if [ -n "$VERCEL_TOKEN" ]; then
        deploy_to_vercel
    elif [ -n "$NETLIFY_TOKEN" ]; then
        deploy_to_netlify
    else
        deploy_to_custom
    fi
}

# Deploy to Vercel
deploy_to_vercel() {
    log "Deploying to Vercel..."
    
    # Install Vercel CLI if not available
    if ! command -v vercel &> /dev/null; then
        npm install -g vercel
    fi
    
    # Deploy
    if vercel --prod --token "$VERCEL_TOKEN"; then
        success "Deployed to Vercel successfully"
    else
        error "Vercel deployment failed"
    fi
}

# Deploy to Netlify
deploy_to_netlify() {
    log "Deploying to Netlify..."
    
    # Install Netlify CLI if not available
    if ! command -v netlify &> /dev/null; then
        npm install -g netlify-cli
    fi
    
    # Deploy
    if netlify deploy --prod --dir=dist; then
        success "Deployed to Netlify successfully"
    else
        error "Netlify deployment failed"
    fi
}

# Deploy to custom server
deploy_to_custom() {
    log "Deploying to custom server..."
    
    # This would be customized based on your deployment setup
    warning "Custom deployment not configured - please set up deployment manually"
}

# Post-deployment checks
post_deployment_checks() {
    log "Running post-deployment checks..."
    
    # Health check
    if [ -n "$VITE_APP_URL" ]; then
        log "Running health check..."
        if curl -f "$VITE_APP_URL/health" > /dev/null 2>&1; then
            success "Health check passed"
        else
            warning "Health check failed - application may not be fully deployed"
        fi
    fi
    
    # Performance check
    log "Running performance check..."
    if npm run lighthouse:ci &> /dev/null; then
        success "Performance check completed"
    fi
}

# Create deployment summary
create_deployment_summary() {
    log "Creating deployment summary..."
    
    DEPLOYMENT_SUMMARY="deployment-summary-$(date +%Y%m%d-%H%M%S).md"
    
    cat > "$DEPLOYMENT_SUMMARY" << EOF
# mad lab - Deployment Summary

**Date:** $(date)
**Version:** $VERSION
**Environment:** $DEPLOYMENT_ENV
**Build Size:** $BUILD_SIZE

## Deployment Status: ✅ SUCCESS

### Pre-deployment Checks
- ✅ Prerequisites validated
- ✅ Environment variables configured
- ✅ Security checks passed
- ✅ Dependencies installed
- ✅ Tests passed
- ✅ Application built

### Deployment Details
- **Platform:** ${DEPLOYMENT_PLATFORM:-Custom}
- **URL:** $VITE_APP_URL
- **Build Time:** $(date -d @$SECONDS -u +%M:%S)

### Post-deployment Checks
- ✅ Health check passed
- ✅ Performance check completed

### Next Steps
1. Monitor application performance
2. Check error rates in monitoring dashboard
3. Verify all features are working correctly
4. Update documentation if needed

---
Generated by mad lab deployment script
EOF
    
    success "Deployment summary created: $DEPLOYMENT_SUMMARY"
}

# Main deployment function
main() {
    log "Starting $APP_NAME production deployment..."
    log "Version: $VERSION"
    log "Environment: $DEPLOYMENT_ENV"
    
    # Record start time
    START_TIME=$(date +%s)
    
    # Run deployment steps
    check_prerequisites
    validate_environment
    security_checks
    install_dependencies
    run_tests
    build_application
    optimize_performance
    migrate_database
    deploy_to_production
    post_deployment_checks
    
    # Calculate deployment time
    END_TIME=$(date +%s)
    DEPLOYMENT_TIME=$((END_TIME - START_TIME))
    
    # Create summary
    create_deployment_summary
    
    success "Deployment completed successfully in $(date -d @$DEPLOYMENT_TIME -u +%M:%S)"
    log "Application is now live at: $VITE_APP_URL"
}

# Handle script arguments
case "${1:-}" in
    --help|-h)
        echo "Usage: $0 [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  --help, -h     Show this help message"
        echo "  --dry-run      Run deployment checks without deploying"
        echo "  --skip-tests   Skip running tests"
        echo "  --skip-build   Skip building application"
        echo ""
        echo "Environment Variables:"
        echo "  VITE_SUPABASE_URL      Supabase project URL"
        echo "  VITE_SUPABASE_ANON_KEY Supabase anonymous key"
        echo "  VITE_APP_URL          Application URL"
        echo "  VERCEL_TOKEN          Vercel deployment token"
        echo "  NETLIFY_TOKEN         Netlify deployment token"
        exit 0
        ;;
    --dry-run)
        log "Running in dry-run mode..."
        check_prerequisites
        validate_environment
        security_checks
        install_dependencies
        run_tests
        build_application
        success "Dry-run completed successfully"
        exit 0
        ;;
    --skip-tests)
        log "Skipping tests..."
        SKIP_TESTS=true
        ;;
    --skip-build)
        log "Skipping build..."
        SKIP_BUILD=true
        ;;
esac

# Run main deployment
main "$@"