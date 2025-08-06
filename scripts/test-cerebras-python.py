#!/usr/bin/env python3

"""
Cerebras API Test Script (Python)
Tests the Cerebras AI API using the OpenAI-compatible client
"""

import os
import sys
import json
from datetime import datetime

# Load environment variables from .env file
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    # If dotenv is not available, try to load .env manually
    try:
        with open('.env', 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    os.environ[key] = value
    except FileNotFoundError:
        pass

try:
    import openai
except ImportError:
    print("❌ OpenAI library not installed. Install it with: pip install openai")
    sys.exit(1)

def test_cerebras_api():
    """Test the Cerebras API integration"""
    
    print("🧪 Testing Cerebras AI API (Python)...\n")
    
    # Check environment variables
    print("1️⃣ Checking environment variables...")
    api_key = os.environ.get("CEREBRAS_API_KEY")
    base_url = os.environ.get("CEREBRAS_BASE_URL", "https://api.cerebras.ai/v1")
    default_model = os.environ.get("CEREBRAS_DEFAULT_MODEL", "cerebras/cerebras-2.1")
    
    if not api_key or api_key == "your_cerebras_api_key_here":
        print("⚠️  CEREBRAS_API_KEY not configured")
        print("   Set your API key in the environment:")
        print("   export CEREBRAS_API_KEY='your_actual_api_key'")
        print("   Get your key from: https://console.cerebras.ai/\n")
        return False
    
    print("✅ CEREBRAS_API_KEY configured")
    print(f"✅ Base URL: {base_url}")
    print(f"✅ Default Model: {default_model}\n")
    
    # Initialize client
    print("2️⃣ Initializing OpenAI client for Cerebras...")
    try:
        client = openai.OpenAI(
            base_url=base_url,
            api_key=api_key
        )
        print("✅ OpenAI client initialized successfully\n")
    except Exception as e:
        print(f"❌ Failed to initialize client: {e}")
        return False
    
    # Test 3: List models
    print("3️⃣ Testing model listing...")
    try:
        models = client.models.list()
        print(f"✅ Successfully retrieved {len(models.data)} models")
        print("   Available models:")
        for model in models.data[:5]:  # Show first 5 models
            print(f"   - {model.id}")
        if len(models.data) > 5:
            print(f"   ... and {len(models.data) - 5} more")
        print()
    except Exception as e:
        print(f"❌ Failed to list models: {e}")
        return False
    
    # Test 4: Simple chat completion
    print("4️⃣ Testing chat completion...")
    try:
        response = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello! Please respond with a brief greeting and confirm you are working."}
            ],
            max_tokens=100,
            temperature=0.7
        )
        
        print("✅ Chat completion successful")
        print(f"   Model: {response.model}")
        print(f"   Response: {response.choices[0].message.content}")
        print(f"   Usage: {response.usage.total_tokens} tokens")
        print()
    except Exception as e:
        print(f"❌ Chat completion failed: {e}")
        return False
    
    # Test 5: Deal analysis
    print("5️⃣ Testing deal analysis...")
    sample_deal = {
        "company_name": "TechStart Inc.",
        "industry": "SaaS",
        "revenue": 5000000,
        "growth_rate": 0.25,
        "stage": "Series A"
    }
    
    try:
        response = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "system", "content": "You are an expert investment analyst specializing in deal analysis."},
                {"role": "user", "content": f"Analyze this deal and provide key insights:\n\n{json.dumps(sample_deal, indent=2)}"}
            ],
            max_tokens=300,
            temperature=0.3
        )
        
        print("✅ Deal analysis successful")
        print(f"   Model: {response.model}")
        print(f"   Analysis: {response.choices[0].message.content[:200]}...")
        print(f"   Usage: {response.usage.total_tokens} tokens")
        print()
    except Exception as e:
        print(f"❌ Deal analysis failed: {e}")
        return False
    
    # Test 6: Financial analysis
    print("6️⃣ Testing financial analysis...")
    financial_data = {
        "revenue": 10000000,
        "expenses": 7000000,
        "profit_margin": 0.3,
        "cash_flow": 2500000,
        "debt": 5000000
    }
    
    try:
        response = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "system", "content": "You are a financial analyst expert. Provide detailed financial analysis."},
                {"role": "user", "content": f"Perform a comprehensive financial analysis on this data:\n\n{json.dumps(financial_data, indent=2)}"}
            ],
            max_tokens=400,
            temperature=0.2
        )
        
        print("✅ Financial analysis successful")
        print(f"   Model: {response.model}")
        print(f"   Analysis: {response.choices[0].message.content[:200]}...")
        print(f"   Usage: {response.usage.total_tokens} tokens")
        print()
    except Exception as e:
        print(f"❌ Financial analysis failed: {e}")
        return False
    
    # Test 7: Streaming response
    print("7️⃣ Testing streaming response...")
    try:
        stream = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "user", "content": "Count from 1 to 5, one number per line."}
            ],
            max_tokens=50,
            temperature=0.1,
            stream=True
        )
        
        print("✅ Streaming response successful")
        print("   Response:")
        full_response = ""
        for chunk in stream:
            if chunk.choices[0].delta.content:
                content = chunk.choices[0].delta.content
                print(f"   {content}", end="", flush=True)
                full_response += content
        print("\n")
    except Exception as e:
        print(f"❌ Streaming response failed: {e}")
        return False
    
    # Summary
    print("📊 Test Summary:")
    print("   ✅ API Key: Configured")
    print("   ✅ Client: Initialized")
    print("   ✅ Models: Retrieved")
    print("   ✅ Chat Completion: Working")
    print("   ✅ Deal Analysis: Working")
    print("   ✅ Financial Analysis: Working")
    print("   ✅ Streaming: Working")
    
    print("\n✅ All Cerebras API tests completed successfully!")
    return True

def main():
    """Main function"""
    print("=" * 60)
    print("🧠 Cerebras AI API Test Suite")
    print("=" * 60)
    print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    success = test_cerebras_api()
    
    if not success:
        print("\n🔧 Setup Instructions:")
        print("1. Get your API key from https://console.cerebras.ai/")
        print("2. Set the environment variable:")
        print("   export CEREBRAS_API_KEY='your_actual_api_key'")
        print("3. Optional: Set custom base URL and model:")
        print("   export CEREBRAS_BASE_URL='https://api.cerebras.ai/v1'")
        print("   export CEREBRAS_DEFAULT_MODEL='cerebras/cerebras-2.1'")
        print("4. Run this test again")
        sys.exit(1)
    
    print("\n🎉 Cerebras API is ready to use!")

if __name__ == "__main__":
    main() 