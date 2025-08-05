import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  X, 
  Mic,
  Volume2,
  Lightbulb,
  BarChart3,
  FileText,
  Settings
} from 'lucide-react';

// AI Assistant Hook
function useContextualAI(currentPage, userActions) {
  const [suggestions, setSuggestions] = useState([]);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    // Generate contextual suggestions based on current page and actions
    const generateSuggestions = () => {
      const contextualSuggestions = [];

      switch (currentPage) {
        case 'dashboard':
          contextualSuggestions.push(
            { 
              id: 1, 
              type: 'insight', 
              title: 'Deal Performance Alert',
              content: 'Your Q4 deals are 15% ahead of target. Consider accelerating pipeline development.',
              action: 'View Details',
              icon: BarChart3
            },
            {
              id: 2,
              type: 'suggestion',
              title: 'Recommended Action',
              content: 'Schedule follow-up meetings for 3 pending deals that have been inactive for >7 days.',
              action: 'Schedule Now',
              icon: Lightbulb
            }
          );
          break;

        case 'deal-valuation':
          contextualSuggestions.push(
            {
              id: 3,
              type: 'assistance',
              title: 'Valuation Optimization',
              content: 'Based on similar deals, consider adjusting the EBITDA multiple from 5.2x to 5.8x.',
              action: 'Apply Suggestion',
              icon: BarChart3
            }
          );
          break;

        case 'financial-model':
          contextualSuggestions.push(
            {
              id: 4,
              type: 'validation',
              title: 'Model Validation',
              content: 'Your revenue projections seem conservative. Industry growth suggests 12% vs your 8%.',
              action: 'Adjust Model',
              icon: FileText
            }
          );
          break;

        default:
          contextualSuggestions.push(
            {
              id: 5,
              type: 'help',
              title: 'Getting Started',
              content: 'I can help you navigate this page. What would you like to accomplish?',
              action: 'Tell me more',
              icon: Settings
            }
          );
      }

      setSuggestions(contextualSuggestions);
    };

    generateSuggestions();
  }, [currentPage, userActions]);

  return { suggestions, isListening, setIsListening };
}

// Voice Recognition Component
function VoiceInterface({ onCommand, isListening, setIsListening }) {
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      recognitionRef.current = new window.webkitSpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setTranscript(finalTranscript);
          onCommand(finalTranscript);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onCommand, setIsListening]);

  const toggleListening = () => {
    if (recognitionRef.current) {
      if (isListening) {
        recognitionRef.current.stop();
      } else {
        recognitionRef.current.start();
        setIsListening(true);
      }
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={toggleListening}
        className={`p-2 rounded-full transition-colors ${
          isListening 
            ? 'bg-red-600 text-white animate-pulse' 
            : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
        }`}
        title={isListening ? 'Stop listening' : 'Start voice command'}
      >
        <Mic className="w-4 h-4" />
      </button>
      
      {transcript && (
        <div className="text-xs text-gray-400 max-w-xs truncate">
          "{transcript}"
        </div>
      )}
    </div>
  );
}

// Suggestion Card Component
function SuggestionCard({ suggestion, onAccept, onDismiss }) {
  const IconComponent = suggestion.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-card border border-border rounded-lg p-4 mb-3"
    >
      <div className="flex items-start space-x-3">
        <div className={`p-2 rounded-lg ${
          suggestion.type === 'insight' ? 'bg-blue-600' :
          suggestion.type === 'suggestion' ? 'bg-green-600' :
          suggestion.type === 'assistance' ? 'bg-purple-600' :
          suggestion.type === 'validation' ? 'bg-yellow-600' :
          'bg-gray-600'
        }`}>
          <IconComponent className="w-4 h-4 text-white" />
        </div>
        
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-white mb-1">
            {suggestion.title}
          </h4>
          <p className="text-xs text-gray-300 mb-3">
            {suggestion.content}
          </p>
          
          <div className="flex space-x-2">
            <button
              onClick={() => onAccept(suggestion)}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors"
            >
              {suggestion.action}
            </button>
            <button
              onClick={() => onDismiss(suggestion.id)}
              className="px-3 py-1 bg-muted hover:bg-muted/80 text-muted-foreground text-xs rounded transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Chat Interface Component
function ChatInterface({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hello! I\'m your contextual AI assistant. I can help you with deal analysis, financial modeling, and workflow optimization. What would you like to work on?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: generateAIResponse(inputMessage),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);

    setInputMessage('');
  };

  const generateAIResponse = (userInput) => {
    const input = userInput.toLowerCase();
    
    if (input.includes('deal') || input.includes('valuation')) {
      return 'I can help you with deal analysis. Based on your current portfolio, I recommend focusing on the SaaS deals which show 23% higher ROI than traditional businesses. Would you like me to generate a detailed comparison?';
    } else if (input.includes('financial') || input.includes('model')) {
      return 'For financial modeling, I suggest using our enhanced DCF template with Monte Carlo simulations. This approach typically improves accuracy by 15%. Should I set that up for you?';
    } else if (input.includes('help') || input.includes('how')) {
      return 'I can assist with: 1) Deal sourcing and analysis, 2) Financial modeling and valuation, 3) Due diligence checklists, 4) Portfolio optimization, 5) Market research. What specific area interests you?';
    } else {
      return 'I understand you\'re looking for assistance. Could you provide more details about what you\'d like to accomplish? I\'m here to help optimize your deal workflow.';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed bottom-20 right-4 w-80 h-96 bg-card border border-border rounded-lg shadow-xl z-50"
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="text-white font-semibold flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span>AI Assistant</span>
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 h-64">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`mb-4 ${message.type === 'user' ? 'text-right' : 'text-left'}`}
              >
                <div
                  className={`inline-block max-w-xs p-3 rounded-lg text-sm ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-200'
                  }`}
                >
                  {message.content}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask me anything..."
                className="flex-1 bg-gray-800 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                onClick={handleSendMessage}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Main Contextual AI Assistant Component
export default function ContextualAIAssistant({ 
  currentPage = 'dashboard', 
  userActions = [],
  className = '' 
}) {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { suggestions, isListening, setIsListening } = useContextualAI(currentPage, userActions);

  const handleVoiceCommand = (command) => {
    console.log('Voice command received:', command);
    
    // Process voice commands
    const cmd = command.toLowerCase();
    if (cmd.includes('open chat') || cmd.includes('help')) {
      setIsChatOpen(true);
    } else if (cmd.includes('close') || cmd.includes('hide')) {
      setIsAssistantOpen(false);
      setIsChatOpen(false);
    } else if (cmd.includes('dashboard')) {
      window.location.href = '/dashboard';
    }
  };

  const handleAcceptSuggestion = (suggestion) => {
    console.log('Accepted suggestion:', suggestion);
    // Implement suggestion action logic here
  };

  const handleDismissSuggestion = (suggestionId) => {
    // Remove suggestion from list
    console.log('Dismissed suggestion:', suggestionId);
  };

  return (
    <>
      {/* Assistant Toggle Button */}
      <div className={`fixed bottom-4 right-4 z-40 ${className}`}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsAssistantOpen(!isAssistantOpen)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-colors"
        >
          <MessageCircle className="w-6 h-6" />
        </motion.button>
      </div>

      {/* Assistant Panel */}
      <AnimatePresence>
        {isAssistantOpen && (
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className="fixed top-4 right-4 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-40 max-h-96 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold">AI Assistant</h3>
              <div className="flex items-center space-x-2">
                <VoiceInterface
                  onCommand={handleVoiceCommand}
                  isListening={isListening}
                  setIsListening={setIsListening}
                />
                <button
                  onClick={() => setIsChatOpen(true)}
                  className="p-1 text-gray-400 hover:text-white"
                  title="Open chat"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsAssistantOpen(false)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Suggestions */}
            <div className="p-4 max-h-80 overflow-y-auto">
              <h4 className="text-sm font-medium text-gray-300 mb-3">
                Contextual Suggestions
              </h4>
              
              {suggestions.length > 0 ? (
                <AnimatePresence>
                  {suggestions.map((suggestion) => (
                    <SuggestionCard
                      key={suggestion.id}
                      suggestion={suggestion}
                      onAccept={handleAcceptSuggestion}
                      onDismiss={handleDismissSuggestion}
                    />
                  ))}
                </AnimatePresence>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Lightbulb className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">No suggestions at the moment</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Interface */}
      <ChatInterface
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </>
  );
}
