# Cerebras AI API Setup Guide

This guide will help you set up and test the Cerebras AI API integration in your Cursor IDE project.

## 🚀 Quick Start

### 1. Get Your API Key

1. Visit [Cerebras Console](https://console.cerebras.ai/)
2. Sign up or log in to your account
3. Navigate to the API section
4. Generate a new API key
5. Copy the API key (it starts with something like `cerebras_...`)

### 2. Configure Your Environment

Choose one of these methods to set up your API key:

#### Method 1: Environment Variables (Recommended)

```bash
# Set the API key
export CEREBRAS_API_KEY='your_actual_api_key_here'

# Optional: Set custom base URL and model
export CEREBRAS_BASE_URL='https://api.cerebras.ai/v1'
export CEREBRAS_DEFAULT_MODEL='cerebras/cerebras-2.1'
```

#### Method 2: .env File

Create a `.env` file in your project root:

```env
CEREBRAS_API_KEY=your_actual_api_key_here
CEREBRAS_BASE_URL=https://api.cerebras.ai/v1
CEREBRAS_DEFAULT_MODEL=cerebras/cerebras-2.1
```

#### Method 3: Configuration File

1. Copy the example config:
   ```bash
   cp cerebras-config.example.js cerebras-config.js
   ```

2. Edit `cerebras-config.js` with your actual API key

### 3. Test Your Setup

#### JavaScript Test
```bash
npm run test:cerebras
```

#### Python Test
```bash
npm run test:cerebras:python
```

#### Browser Test
1. Start your development server: `npm start`
2. Navigate to the Cerebras Test Panel in your app
3. Test the API directly in the browser

## 📁 Files Created

- `src/services/cerebrasService.js` - Main service for Cerebras API integration
- `scripts/test-cerebras.js` - JavaScript test script
- `scripts/test-cerebras-python.py` - Python test script
- `src/components/ai/CerebrasTestPanel.jsx` - React component for browser testing
- `cerebras-config.example.js` - Example configuration file

## 🔧 Usage Examples

### Basic Chat Completion

```javascript
import cerebrasService from './src/services/cerebrasService.js';

const messages = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Hello, how are you?' }
];

const response = await cerebrasService.chatCompletion(messages, {
  max_tokens: 100,
  temperature: 0.7
});

console.log(response.choices[0].message.content);
```

### Deal Analysis

```javascript
const dealData = {
  companyName: 'TechStart Inc.',
  industry: 'SaaS',
  revenue: 5000000,
  growthRate: 0.25,
  stage: 'Series A'
};

const insights = await cerebrasService.generateDealInsights(dealData, {
  market: 'North America',
  sector: 'Technology'
});

console.log(insights.insights);
```

### Financial Analysis

```javascript
const financialData = {
  revenue: 10000000,
  expenses: 7000000,
  profitMargin: 0.3,
  cashFlow: 2500000,
  debt: 5000000
};

const analysis = await cerebrasService.generateFinancialAnalysis(financialData, 'comprehensive');
console.log(analysis.analysis);
```

## 🐍 Python Usage

If you prefer to use Python directly:

```python
import os
import openai

# Set your API key
os.environ["CEREBRAS_API_KEY"] = "your_actual_api_key_here"

# Initialize the client
client = openai.OpenAI(
    base_url="https://api.cerebras.ai/v1",
    api_key=os.environ.get("CEREBRAS_API_KEY")
)

# Test the API
response = client.chat.completions.create(
    model="cerebras/cerebras-2.1",
    messages=[
        {"role": "user", "content": "Hello! How are you?"}
    ],
    max_tokens=100
)

print(response.choices[0].message.content)
```

## 🔍 Troubleshooting

### Common Issues

1. **API Key Not Configured**
   - Make sure you've set the `CEREBRAS_API_KEY` environment variable
   - Check that the key is valid and not expired

2. **Connection Errors**
   - Verify your internet connection
   - Check that the base URL is correct: `https://api.cerebras.ai/v1`

3. **Rate Limiting**
   - The service includes rate limiting (60 requests per minute)
   - Wait a minute and try again if you hit the limit

4. **Model Not Found**
   - Ensure you're using a valid model name
   - Default model: `cerebras/cerebras-2.1`

### Debug Mode

To see detailed logs, check the browser console or terminal output. The service will show:
- Connection status
- API responses
- Error messages
- Rate limiting information

## 📊 Service Status

You can check the service status at any time:

```javascript
const status = cerebrasService.getStatus();
console.log(status);
```

This will show:
- `initialized`: Whether the service is connected
- `offlineMode`: Whether running in offline mode
- `apiKeyConfigured`: Whether API key is set
- `baseUrl`: Current API endpoint
- `defaultModel`: Current model
- `cacheSize`: Number of cached responses
- `rateLimitRemaining`: Remaining API calls this minute

## 🔒 Security Notes

- Never commit your API key to version control
- Use environment variables or secure configuration files
- The `.env` file is automatically ignored by git
- Consider using a secrets management service for production

## 📚 Additional Resources

- [Cerebras API Documentation](https://docs.cerebras.ai/)
- [OpenAI-Compatible API Guide](https://docs.cerebras.ai/openai-compatible-api)
- [Model List](https://console.cerebras.ai/models)

## 🆘 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify your API key is valid
3. Test with the provided test scripts
4. Check the Cerebras documentation for API updates

---

**Happy coding with Cerebras AI! 🚀** 