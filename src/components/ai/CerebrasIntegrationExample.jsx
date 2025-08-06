import React, { useState } from 'react';
import cerebrasService from '../../services/cerebrasService.js';

const CerebrasIntegrationExample = () => {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState('chat'); // chat, deal, code, financial

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsLoading(true);
    setResponse('');

    try {
      let result;

      switch (mode) {
        case 'chat':
          result = await cerebrasService.chatCompletion([
            { role: 'user', content: input }
          ]);
          setResponse(result.choices[0].message.content);
          break;

        case 'deal':
          const dealData = JSON.parse(input);
          result = await cerebrasService.generateDealInsights(dealData);
          setResponse(result.success ? result.insights : result.error);
          break;

        case 'code':
          const [codeContext, task] = input.split('---TASK---');
          result = await cerebrasService.generateCodeAssistance(codeContext.trim(), task.trim());
          setResponse(result.success ? result.assistance : result.error);
          break;

        case 'financial':
          const financialData = JSON.parse(input);
          result = await cerebrasService.generateFinancialAnalysis(financialData);
          setResponse(result.success ? result.analysis : result.error);
          break;

        default:
          setResponse('Invalid mode selected');
      }
    } catch (error) {
      setResponse(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getPlaceholder = () => {
    switch (mode) {
      case 'chat':
        return 'Ask me anything...';
      case 'deal':
        return '{"companyName": "Example Inc.", "industry": "Tech", "revenue": 1000000, "growthRate": 0.2, "stage": "Series A"}';
      case 'code':
        return 'function example() {\n  // Your code here\n}\n---TASK---\nImprove this function with error handling';
      case 'financial':
        return '{"revenue": 5000000, "expenses": 3000000, "profitMargin": 0.4, "cashFlow": 1500000}';
      default:
        return 'Enter your input...';
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">🧠 Cerebras AI Integration Example</h2>
      
      {/* Mode Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Mode:</label>
        <div className="flex gap-2">
          {['chat', 'deal', 'code', 'financial'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded capitalize ${
                mode === m 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {mode === 'chat' && 'Your Message:'}
            {mode === 'deal' && 'Deal Data (JSON):'}
            {mode === 'code' && 'Code Context + Task:'}
            {mode === 'financial' && 'Financial Data (JSON):'}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={getPlaceholder()}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={mode === 'code' ? 8 : 4}
          />
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : 'Submit'}
        </button>
      </form>

      {/* Response */}
      {response && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Response:</h3>
          <div className="p-4 bg-gray-50 rounded-lg max-h-96 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-800">{response}</pre>
          </div>
        </div>
      )}

      {/* Usage Examples */}
      <div className="p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3 text-blue-800">Usage Examples:</h3>
        <div className="text-sm text-blue-700 space-y-2">
          <p><strong>Chat:</strong> "Explain machine learning in simple terms"</p>
          <p><strong>Deal:</strong> {"{companyName: 'TechCorp', industry: 'SaaS', revenue: 2000000}"}</p>
          <p><strong>Code:</strong> "function add(a,b) { return a+b; } ---TASK--- Add validation"</p>
          <p><strong>Financial:</strong> {"{revenue: 10000000, expenses: 7000000, profitMargin: 0.3}"}</p>
        </div>
      </div>
    </div>
  );
};

export default CerebrasIntegrationExample; 