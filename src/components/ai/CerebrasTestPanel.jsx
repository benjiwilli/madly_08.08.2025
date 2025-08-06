import React, { useState, useEffect } from 'react';
import cerebrasService from '../../services/cerebrasService.js';

const CerebrasTestPanel = () => {
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Get initial status
    const initialStatus = cerebrasService.getStatus();
    setStatus(initialStatus);
  }, []);

  const handleTestConnection = async () => {
    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const initialized = await cerebrasService.initialize();
      const newStatus = cerebrasService.getStatus();
      setStatus(newStatus);

      if (initialized) {
        setResponse('✅ Cerebras service initialized successfully!');
      } else {
        setResponse('⚠️ Cerebras service running in offline mode. Please configure your API key.');
      }
    } catch (err) {
      setError(`❌ Initialization failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const messages = [
        {
          role: 'system',
          content: 'You are a helpful assistant.'
        },
        {
          role: 'user',
          content: message
        }
      ];

      const result = await cerebrasService.chatCompletion(messages, {
        max_tokens: 500,
        temperature: 0.7
      });

      if (result.choices && result.choices[0]) {
        setResponse(result.choices[0].message.content);
      } else {
        setError('Unexpected response format');
      }
    } catch (err) {
      setError(`❌ API call failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestDealAnalysis = async () => {
    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const sampleDeal = {
        companyName: 'TechStart Inc.',
        industry: 'SaaS',
        revenue: 5000000,
        growthRate: 0.25,
        stage: 'Series A'
      };

      const result = await cerebrasService.generateDealInsights(sampleDeal, {
        market: 'North America',
        sector: 'Technology'
      });

      if (result.success) {
        setResponse(result.insights);
      } else {
        setError(`Analysis failed: ${result.error}`);
      }
    } catch (err) {
      setError(`❌ Deal analysis failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestCodeAssistance = async () => {
    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const sampleCode = `
function calculateRevenue(price, quantity) {
  return price * quantity;
}

// Need to add error handling and validation
`;
      const task = 'Add proper error handling, input validation, and improve the function with best practices';

      const result = await cerebrasService.generateCodeAssistance(sampleCode, task, 'javascript');

      if (result.success) {
        setResponse(result.assistance);
      } else {
        setError(`Code assistance failed: ${result.error}`);
      }
    } catch (err) {
      setError(`❌ Code assistance failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">🧠 Cerebras AI Test Panel</h2>
      
      {/* Status Section */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Service Status</h3>
        {status && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Status:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                status.initialized ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {status.initialized ? 'Online' : 'Offline'}
              </span>
            </div>
            <div>
              <span className="font-medium">API Key:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                status.apiKeyConfigured ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {status.apiKeyConfigured ? 'Configured' : 'Missing'}
              </span>
            </div>
            <div>
              <span className="font-medium">Base URL:</span>
              <span className="ml-2 text-gray-600">{status.baseUrl}</span>
            </div>
            <div>
              <span className="font-medium">Model:</span>
              <span className="ml-2 text-gray-600">{status.defaultModel}</span>
            </div>
          </div>
        )}
        
        <button
          onClick={handleTestConnection}
          disabled={isLoading}
          className="mt-3 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? 'Testing...' : 'Test Connection'}
        </button>
      </div>

      {/* Chat Test Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Chat Test</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !message.trim()}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>

      {/* Quick Test Buttons */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Quick Tests</h3>
        <div className="flex gap-2">
          <button
            onClick={handleTestDealAnalysis}
            disabled={isLoading}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
          >
            Test Deal Analysis
          </button>
          <button
            onClick={handleTestCodeAssistance}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 disabled:opacity-50"
          >
            Test Code Assistance
          </button>
        </div>
      </div>

      {/* Response Section */}
      {(response || error) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Response</h3>
          <div className="p-4 bg-gray-50 rounded-lg min-h-[100px] max-h-[400px] overflow-y-auto">
            {error && (
              <div className="text-destructive mb-2">
                <strong>Error:</strong> {error}
              </div>
            )}
            {response && (
              <div className="text-gray-800 whitespace-pre-wrap">
                {response}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Setup Instructions */}
      {status && !status.apiKeyConfigured && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-lg font-semibold mb-2 text-yellow-800">Setup Required</h3>
          <p className="text-yellow-700 mb-3">
            To use the Cerebras API, you need to configure your API key.
          </p>
          <div className="text-sm text-yellow-700">
            <p><strong>1.</strong> Get your API key from <a href="https://console.cerebras.ai/" target="_blank" rel="noopener noreferrer" className="underline">https://console.cerebras.ai/</a></p>
            <p><strong>2.</strong> Set the environment variable:</p>
            <code className="block bg-yellow-100 p-2 rounded mt-1">
              export CEREBRAS_API_KEY='your_actual_api_key'
            </code>
            <p><strong>3.</strong> Refresh this page and test again</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CerebrasTestPanel; 