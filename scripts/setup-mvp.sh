#!/bin/bash

# mad lab MVP Setup Script
# This script automates the setup process for the MVP

set -e

echo "🚀 mad lab MVP Setup"
echo "========================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
print_status "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js version: $(node -v)"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed."
    exit 1
fi

print_success "npm version: $(npm -v)"

# Install dependencies
print_status "Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    print_success "Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

# Check for .env file
if [ ! -f .env ]; then
    print_warning ".env file not found. Creating from template..."
    if [ -f .env.example ]; then
        cp .env.example .env
        print_success ".env file created from template"
        print_warning "Please update .env file with your Supabase credentials"
    else
        print_error ".env.example not found. Please create .env file manually"
        exit 1
    fi
else
    print_success ".env file exists"
fi

# Check Supabase CLI
if ! command -v supabase &> /dev/null; then
    print_warning "Supabase CLI not found. Installing..."
    npm install -g supabase
    if [ $? -eq 0 ]; then
        print_success "Supabase CLI installed"
    else
        print_warning "Failed to install Supabase CLI. You may need to install it manually."
    fi
else
    print_success "Supabase CLI found"
fi

# Build the application
print_status "Building the application..."
npm run build

if [ $? -eq 0 ]; then
    print_success "Application built successfully"
else
    print_error "Build failed"
    exit 1
fi

# Create necessary directories
print_status "Creating necessary directories..."
mkdir -p public/uploads
mkdir -p logs

print_success "Directories created"

# Set up git hooks (optional)
if [ -d .git ]; then
    print_status "Setting up git hooks..."
    if [ ! -d .git/hooks ]; then
        mkdir -p .git/hooks
    fi
    
    # Create pre-commit hook
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
echo "Running pre-commit checks..."
npm run build
if [ $? -ne 0 ]; then
    echo "Build failed. Commit aborted."
    exit 1
fi
echo "Pre-commit checks passed."
EOF
    
    chmod +x .git/hooks/pre-commit
    print_success "Git hooks configured"
fi

# Final instructions
echo ""
echo "🎉 MVP Setup Complete!"
echo "======================"
echo ""
echo "Next steps:"
echo "1. Update .env file with your Supabase credentials"
echo "2. Run 'npx supabase db push' to set up the database"
echo "3. Run 'npm start' to start the development server"
echo ""
echo "For detailed instructions, see MVP_SETUP.md"
echo ""
echo "Happy coding! 🚀"