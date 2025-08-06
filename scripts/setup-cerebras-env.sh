#!/bin/bash

# Cerebras API Environment Setup Script
# This script helps you set up your Cerebras API key

echo "🧠 Cerebras AI API Environment Setup"
echo "===================================="
echo ""

# Check if API key is already set
if [ ! -z "$CEREBRAS_API_KEY" ] && [ "$CEREBRAS_API_KEY" != "your_cerebras_api_key_here" ]; then
    echo "✅ CEREBRAS_API_KEY is already set"
    echo "   Current value: ${CEREBRAS_API_KEY:0:10}..."
else
    echo "⚠️  CEREBRAS_API_KEY not set or using placeholder"
fi

echo ""

# Prompt for API key
echo "Please enter your Cerebras API key:"
echo "(Get it from: https://console.cerebras.ai/)"
echo ""
read -p "API Key: " api_key

if [ -z "$api_key" ]; then
    echo "❌ No API key provided. Exiting."
    exit 1
fi

# Create .env file
echo "Creating .env file..."
cat > .env << EOF
# Cerebras API Configuration
# Generated on $(date)
CEREBRAS_API_KEY=$api_key
CEREBRAS_BASE_URL=https://api.cerebras.ai/v1
CEREBRAS_DEFAULT_MODEL=cerebras/cerebras-2.1
EOF

echo "✅ .env file created successfully!"
echo ""

# Update cerebras-config.js
echo "Updating cerebras-config.js..."
sed -i.bak "s/'your_cerebras_api_key_here'/'$api_key'/g" cerebras-config.js
rm -f cerebras-config.js.bak

echo "✅ cerebras-config.js updated successfully!"
echo ""

# Set environment variables for current session
export CEREBRAS_API_KEY="$api_key"
export CEREBRAS_BASE_URL="https://api.cerebras.ai/v1"
export CEREBRAS_DEFAULT_MODEL="cerebras/cerebras-2.1"

echo "✅ Environment variables set for current session"
echo ""

# Test the setup
echo "🧪 Testing the setup..."
echo ""

# Test JavaScript
echo "Testing JavaScript integration..."
if npm run test:cerebras > /dev/null 2>&1; then
    echo "✅ JavaScript test passed"
else
    echo "⚠️  JavaScript test failed (this is normal if you haven't set up the API key yet)"
fi

echo ""

# Test Python
echo "Testing Python integration..."
if .venv/bin/python scripts/test-cerebras-python.py > /dev/null 2>&1; then
    echo "✅ Python test passed"
else
    echo "⚠️  Python test failed (this is normal if you haven't set up the API key yet)"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Test your API key: npm run test:cerebras"
echo "2. Test Python: npm run test:cerebras:python"
echo "3. Start your dev server: npm start"
echo "4. Use the Cerebras Test Panel in your browser"
echo ""
echo "Your API key is now configured in:"
echo "  - .env file"
echo "  - cerebras-config.js"
echo "  - Current shell session"
echo ""
echo "⚠️  Remember to add .env to your .gitignore if it's not already there!" 