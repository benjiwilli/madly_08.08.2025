import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Icon from '../AppIcon.jsx';

import openRouterService from '../../services/openRouterService.js';

/**
 * Contextual AI Assistant - Phase 5 Implementation
 * 
 * Provides intelligent, context-aware assistance based on:
 * - Current user actions and workflow state
 * - Historical behavior patterns
 * - Deal-specific insights and recommendations
 * - Predictive task suggestions
 * - Smart error prevention and recovery
 * 
 * Features:
 * - Real-time contextual help
 * - Adaptive tutorials and guidance
 * - Predictive action suggestions
 * - Smart error prevention
 * - Progressive feature disclosure
 */

const ContextualAIAssistant = ({
  currentContext = {},
  userBehavior = {},
  workflowState = {},
  onActionSuggestion,
  onTutorialRequest,
  onFeedback,
  className = ""
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState('assistant'); // assistant, tutorial, insights, help
  const [userQuery, setUserQuery] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  // Contextual Intelligence Engine
  const contextualInsights = useMemo(() => {
    const context = currentContext || {};
    const insights = [];

    // Analyze current page/component
    if (context.page === 'workflow-designer') {
      if (!context.workflow?.nodes?.length) {
        insights.push({
          type: 'suggestion',
          priority: 'high',
          title: 'Start with a Template',
          message: 'Consider using a pre-built template to get started quickly with your workflow.',
          action: 'template',
          icon: 'template'
        });
      } else if (context.workflow.nodes.length > 0 && !context.workflow.edges?.length) {
        insights.push({
          type: 'warning',
          priority: 'medium',
          title: 'Connect Your Nodes',
          message: 'Your workflow has nodes but no connections. Add edges to define the flow.',
          action: 'connect',
          icon: 'link'
        });
      }
    }

    // Analyze user behavior patterns
    if (userBehavior.frequentActions?.includes('deal_search') && !userBehavior.recentActions?.includes('dashboard_view')) {
      insights.push({
        type: 'tip',
        priority: 'low',
        title: 'Try the Dashboard',
        message: 'Based on your search patterns, you might find the analytics dashboard helpful for deal overview.',
        action: 'navigate_dashboard',
        icon: 'chart'
      });
    }

    // Check for potential errors or issues
    if (context.validationErrors?.length > 0) {
      insights.push({
        type: 'error',
        priority: 'high',
        title: 'Validation Issues Found',
        message: `Found ${context.validationErrors.length} issues that need attention.`,
        action: 'fix_validation',
        icon: 'alert'
      });
    }

    // Performance optimization suggestions
    if (context.performanceMetrics?.loadTime > 3000) {
      insights.push({
        type: 'optimization',
        priority: 'medium',
        title: 'Performance Optimization',
        message: 'Page loading slowly. Consider enabling performance mode or reducing data complexity.',
        action: 'optimize',
        icon: 'speedometer'
      });
    }

    return insights.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, [currentContext, userBehavior]);

  // Predictive Action Suggestions
  const predictiveActions = useMemo(() => {
    const actions = [];
    const behavior = userBehavior || {};

    // Based on time of day
    const hour = new Date().getHours();
    if (hour >= 9 && hour <= 11) {
      actions.push({
        type: 'routine',
        title: 'Morning Deal Review',
        description: 'Review overnight updates and prioritize today\'s tasks',
        confidence: 0.8,
        action: 'morning_review'
      });
    }

    // Based on workflow patterns
    if (behavior.workflowUsage?.designer && !behavior.recentActions?.includes('workflow_save')) {
      actions.push({
        type: 'reminder',
        title: 'Save Your Work',
        description: 'You\'ve been working on a workflow for 15 minutes. Consider saving your progress.',
        confidence: 0.9,
        action: 'save_workflow'
      });
    }

    // Based on deal stage progression
    if (currentContext.activeDeal?.stage === 'due_diligence' && !currentContext.activeDeal?.documents?.length) {
      actions.push({
        type: 'next_step',
        title: 'Upload Due Diligence Documents',
        description: 'Your deal is in due diligence phase. Upload documents to continue the process.',
        confidence: 0.85,
        action: 'upload_documents'
      });
    }

    return actions;
  }, [currentContext, userBehavior]);

  // Smart Tutorial Suggestions
  const tutorialSuggestions = useMemo(() => {
    const tutorials = [];
    const context = currentContext || {};

    if (context.page === 'workflow-designer' && !userBehavior.completedTutorials?.includes('workflow_basics')) {
      tutorials.push({
        id: 'workflow_basics',
        title: 'Workflow Designer Basics',
        description: 'Learn how to create and manage workflows effectively',
        estimatedTime: '5 minutes',
        difficulty: 'beginner'
      });
    }

    if (context.page === 'analytics' && !userBehavior.completedTutorials?.includes('analytics_advanced')) {
      tutorials.push({
        id: 'analytics_advanced',
        title: 'Advanced Analytics Features',
        description: 'Discover 3D visualization and predictive analytics',
        estimatedTime: '8 minutes',
        difficulty: 'intermediate'
      });
    }

    return tutorials;
  }, [currentContext, userBehavior]);

  // Enhanced AI Chat Response Generator with OpenRouter
  const generateAIResponse = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    // Try OpenRouter AI first
    try {
      const isOpenRouterAvailable = await openRouterService.initialize();
      
      if (isOpenRouterAvailable) {
        const messages = [
          {
            role: 'system',
            content: `You are an AI assistant for CPP DealLab, a private equity deal management platform. 
            You help users with workflows, deal management, analytics, and platform usage. 
            Be concise, professional, and provide actionable guidance.`
          },
          {
            role: 'user',
            content: `User query: "${query}"
            
            Current context: User is in the ${currentContext?.page || 'unknown'} page of the application.
            
            Please provide a helpful response and suggest relevant actions.`
          }
        ];

        const response = await openRouterService.chatCompletion(messages, {
          temperature: 0.7,
          maxTokens: 500
        });

        if (response.choices && response.choices[0]) {
          const aiResponse = response.choices[0].message.content;
          
          // Extract actions from AI response
          const actions = extractActionsFromResponse(aiResponse);
          
          return {
            type: 'answer',
            content: aiResponse,
            actions: actions
          };
        }
      }
    } catch (error) {
      console.warn('OpenRouter AI failed, using fallback:', error);
    }
    
    // Fallback to existing logic
    if (lowerQuery.includes('workflow') || lowerQuery.includes('flow')) {
      return {
        type: 'answer',
        content: 'I can help you with workflows! You can create new workflows from templates, add nodes by dragging from the palette, and connect them to define your process flow. Would you like me to guide you through creating your first workflow?',
        actions: ['start_workflow_tutorial', 'show_templates']
      };
    }
    
    if (lowerQuery.includes('deal') || lowerQuery.includes('transaction')) {
      return {
        type: 'answer',
        content: 'For deal management, I recommend starting with the deal intake wizard or browsing the analytics dashboard to see your pipeline overview. What specific aspect of deal management do you need help with?',
        actions: ['open_deal_wizard', 'show_analytics']
      };
    }
    
    if (lowerQuery.includes('analytics') || lowerQuery.includes('chart') || lowerQuery.includes('data')) {
      return {
        type: 'answer',
        content: 'Our analytics platform offers 2D and 3D visualizations, real-time insights, and predictive analytics. You can view deal pipelines, performance metrics, and even explore data in immersive 3D mode. What type of analysis are you looking for?',
        actions: ['open_3d_analytics', 'show_performance_metrics']
      };
    }
    
    if (lowerQuery.includes('help') || lowerQuery.includes('how')) {
      return {
        type: 'answer',
        content: 'I\'m here to help! I can assist with workflows, deal management, analytics, and general platform usage. I also provide contextual suggestions based on what you\'re currently working on. What would you like to know?',
        actions: ['show_help_center', 'start_guided_tour']
      };
    }

    // Default response with suggestions
    return {
      type: 'answer',
      content: 'I understand you\'re asking about "' + query + '". Let me provide some relevant suggestions based on your current context.',
      actions: ['show_help_center', 'start_guided_tour']
    };
  };

  // Helper function to extract actions from AI response
  const extractActionsFromResponse = (response) => {
    const actions = [];
    const lowerResponse = response.toLowerCase();
    
    if (lowerResponse.includes('workflow') || lowerResponse.includes('flow')) {
      actions.push('start_workflow_tutorial');
    }
    if (lowerResponse.includes('deal') || lowerResponse.includes('transaction')) {
      actions.push('open_deal_wizard');
    }
    if (lowerResponse.includes('analytics') || lowerResponse.includes('chart')) {
      actions.push('show_analytics');
    }
    if (lowerResponse.includes('help') || lowerResponse.includes('guide')) {
      actions.push('show_help_center');
    }
    
    return actions.length > 0 ? actions : ['show_help_center'];
  };

  const handleUserQuery = async () => {
    if (!userQuery.trim()) return;

    try {
      const response = await generateAIResponse(userQuery);
      const newConversation = [
        ...conversationHistory,
        { type: 'user', content: userQuery, timestamp: Date.now() },
        { type: 'assistant', ...response, timestamp: Date.now() }
      ];

      setConversationHistory(newConversation);
      setUserQuery('');

      // Generate new suggestions based on the query
      setSuggestions(response.suggestions || predictiveActions.slice(0, 3));
    } catch (error) {
      console.error('AI response error:', error);
      const errorResponse = {
        type: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: Date.now()
      };
      setConversationHistory(prev => [...prev, errorResponse]);
    }
  };

  const handleActionClick = (action) => {
    onActionSuggestion?.(action);
    
    // Add to conversation history
    const newMessage = {
      type: 'assistant',
      content: `I've initiated the "${action}" action for you. Let me know if you need any additional assistance.`,
      timestamp: Date.now()
    };
    setConversationHistory(prev => [...prev, newMessage]);
  };

  const renderAssistantMode = () => (
    <div className="space-y-4">
      {/* Contextual Insights */}
      {contextualInsights.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-sm text-gray-700">Context-Aware Insights</h4>
          {contextualInsights.slice(0, 3).map((insight, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border-l-4 ${
                insight.type === 'error' ? 'bg-red-50 border-red-400' :
                insight.type === 'warning' ? 'bg-yellow-50 border-yellow-400' :
                insight.type === 'suggestion' ? 'bg-blue-50 border-blue-400' :
                'bg-green-50 border-green-400'
              }`}
            >
              <div className="flex items-start gap-3">
                <Icon name={insight.icon} className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{insight.title}</div>
                  <div className="text-xs text-gray-600 mt-1">{insight.message}</div>
                  {insight.action && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="mt-2"
                      onClick={() => handleActionClick(insight.action)}
                    >
                      Take Action
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Predictive Actions */}
      {predictiveActions.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-sm text-gray-700">Suggested Actions</h4>
          {predictiveActions.slice(0, 3).map((action, index) => (
            <div key={index} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm">{action.title}</div>
                  <div className="text-xs text-gray-600">{action.description}</div>
                  <div className="text-xs text-blue-600 mt-1">
                    Confidence: {(action.confidence * 100).toFixed(0)}%
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleActionClick(action.action)}
                >
                  Do It
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderChatMode = () => (
    <div className="space-y-4">
      {/* Conversation History */}
      <div className="max-h-60 overflow-y-auto space-y-3">
        {conversationHistory.slice(-6).map((message, index) => (
          <div
            key={index}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                message.type === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {message.content}
              {message.actions && (
                <div className="mt-2 space-x-2">
                  {message.actions.map((action, actionIndex) => (
                    <Button
                      key={actionIndex}
                      size="sm"
                      variant="secondary"
                      className="text-xs"
                      onClick={() => handleActionClick(action)}
                    >
                      {action.replace(/_/g, ' ')}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="flex gap-2">
        <Input
          placeholder="Ask me anything about the platform..."
          value={userQuery}
          onChange={(e) => setUserQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleUserQuery()}
          className="flex-1"
        />
        <Button onClick={handleUserQuery} disabled={!userQuery.trim()}>
          <Icon name="send" className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  const renderTutorialMode = () => (
    <div className="space-y-4">
      <h4 className="font-medium text-sm text-gray-700">Recommended Tutorials</h4>
      {tutorialSuggestions.map((tutorial, index) => (
        <div key={tutorial.id} className="p-3 border rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-sm">{tutorial.title}</div>
              <div className="text-xs text-gray-600">{tutorial.description}</div>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span>⏱️ {tutorial.estimatedTime}</span>
                <span>📊 {tutorial.difficulty}</span>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => onTutorialRequest?.(tutorial.id)}
            >
              Start
            </Button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      {/* Collapsed State */}
      {!isExpanded && (
        <Button
          onClick={() => setIsExpanded(true)}
          className="rounded-full w-12 h-12 shadow-lg bg-blue-500 hover:bg-blue-600"
        >
          <Icon name="assistant" className="w-6 h-6 text-white" />
        </Button>
      )}

      {/* Expanded State */}
      {isExpanded && (
        <Card className="w-96 max-h-96 shadow-xl">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Icon name="assistant" className="w-4 h-4" />
                AI Assistant
              </CardTitle>
              
              <div className="flex items-center gap-2">
                <Select
                  value={activeMode}
                  onChange={(e) => setActiveMode(e.target.value)}
                  className="text-xs w-24"
                >
                  <option value="assistant">Insights</option>
                  <option value="chat">Chat</option>
                  <option value="tutorial">Tutorials</option>
                </Select>
                
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsExpanded(false)}
                >
                  <Icon name="close" className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            {activeMode === 'assistant' && renderAssistantMode()}
            {activeMode === 'chat' && renderChatMode()}
            {activeMode === 'tutorial' && renderTutorialMode()}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ContextualAIAssistant;
