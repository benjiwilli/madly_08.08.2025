import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
// Textarea component doesn't exist, removing import
import openRouterService from '../../services/openRouterService.js';

const AITestPanel = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState('');
  const [testType, setTestType] = useState('chat');
  const [input, setInput] = useState('');

  const testAI = async () => {
    setIsLoading(true);
    setResponse('');

    try {
      let result;
      
      switch (testType) {
        case 'chat':
          result = await openRouterService.chatCompletion([
            {
              role: 'user',
              content: input || 'Hello! Can you help me with deal analysis?'
            }
          ]);
          setResponse(result.choices?.[0]?.message?.content || 'No response');
          break;

        case 'deal-analysis':
          const mockDealData = {
            company_name: 'TechCorp Inc.',
            deal_size_usd: 50000000,
            sector: 'technology',
            revenue_growth: 0.25,
            ebitda_margin: 0.18
          };
          result = await openRouterService.generateDealInsights(mockDealData);
          setResponse(JSON.stringify(result, null, 2));
          break;

        case 'financial-analysis':
          const mockFinancialData = {
            revenue: 10000000,
            ebitda: 2000000,
            growth_rate: 0.15,
            profit_margin: 0.20
          };
          result = await openRouterService.generateFinancialAnalysis(mockFinancialData);
          setResponse(JSON.stringify(result, null, 2));
          break;

        case 'workflow':
          const mockContext = {
            currentPage: 'deal-intake',
            userRole: 'analyst',
            recentActions: ['uploaded_financials', 'created_deal']
          };
          result = await openRouterService.generateWorkflowRecommendations(mockContext);
          setResponse(JSON.stringify(result, null, 2));
          break;

        default:
          setResponse('Invalid test type');
      }
    } catch (error) {
      setResponse(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatus = () => {
    const status = openRouterService.getStatus();
    return status;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🤖 OpenRouter AI Test Panel
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium mb-2">Service Status</h3>
          <pre className="text-sm text-gray-600">
            {JSON.stringify(getStatus(), null, 2)}
          </pre>
        </div>

        {/* Test Controls */}
        <div className="flex gap-4 items-center">
          <select 
            value={testType} 
            onChange={(e) => setTestType(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="chat">Chat Completion</option>
            <option value="deal-analysis">Deal Analysis</option>
            <option value="financial-analysis">Financial Analysis</option>
            <option value="workflow">Workflow Optimization</option>
          </select>

          <Input
            placeholder={testType === 'chat' ? 'Enter your message...' : 'Optional input...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1"
          />

          <Button 
            onClick={testAI} 
            disabled={isLoading}
            className="min-w-[100px]"
          >
            {isLoading ? 'Testing...' : 'Test AI'}
          </Button>
        </div>

        {/* Response */}
        {response && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium mb-2">AI Response:</h3>
            <div className="text-sm whitespace-pre-wrap">
              {response}
            </div>
          </div>
        )}

        {/* Quick Test Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button 
            variant="outline" 
            onClick={() => {
              setTestType('chat');
              setInput('What are the key factors to consider when evaluating a tech startup for investment?');
            }}
          >
            Test Deal Evaluation
          </Button>
          <Button 
            variant="outline" 
            onClick={() => {
              setTestType('chat');
              setInput('How can I improve my deal workflow process?');
            }}
          >
            Test Workflow Advice
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AITestPanel; 