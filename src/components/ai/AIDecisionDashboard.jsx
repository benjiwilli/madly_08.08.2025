/**
 * AI Decision Dashboard
 * Advanced interface for AI-powered deal analysis, scoring, and recommendations
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Eye,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Play,
  Pause,
  FastForward,
  SkipForward,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Share2,
  Filter,
  Search,
  MoreVertical,
  Cpu,
  Database,
  Network,
  Shield,
  Gauge,
  Lightbulb,
  Award,
  Users,
  DollarSign,
  Calendar,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus,
  Info,
  HelpCircle
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import EnhancedDecisionSupport from '../../ai/enhancedDecisionSupport';

const AIDecisionDashboard = ({ dealId, dealData, onDecisionUpdate, isRealTime = true }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [realTimeMode, setRealTimeMode] = useState(isRealTime);
  const [monitoringSession, setMonitoringSession] = useState(null);
  const [aiInsights, setAiInsights] = useState([]);
  const [predictions, setPredictions] = useState(null);
  const [modelPerformance, setModelPerformance] = useState({});
  const [benchmarkData, setBenchmarkData] = useState(null);
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [selectedModel, setSelectedModel] = useState('enhanced');
  const [customWeights, setCustomWeights] = useState({
    financial: 0.3,
    market: 0.25,
    operational: 0.2,
    risk: 0.15,
    sentiment: 0.1
  });

  const decisionSupportRef = useRef(new EnhancedDecisionSupport());
  const wsRef = useRef(null);

  useEffect(() => {
    initializeAIAnalysis();
    
    if (realTimeMode) {
      setupRealTimeMonitoring();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (monitoringSession) {
        monitoringSession.isActive = false;
      }
    };
  }, [dealId, realTimeMode]);

  const initializeAIAnalysis = async () => {
    if (!dealData) return;

    setIsAnalyzing(true);
    try {
      const analysis = await decisionSupportRef.current.scoreDeal(dealData);
      setAiAnalysis(analysis);
      setAiInsights(analysis.keyInsights || []);
      setPredictions(analysis.predictions || null);
      setConfidenceScore(analysis.confidence || 0);
      
      // Add to history
      setAnalysisHistory(prev => [{
        timestamp: new Date(),
        score: analysis.dealScore,
        confidence: analysis.confidence,
        id: analysis.metadata?.analysisId
      }, ...prev.slice(0, 9)]);

    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const setupRealTimeMonitoring = async () => {
    if (!dealId) return;

    try {
      const session = await decisionSupportRef.current.monitorDeal(dealId, {
        riskThreshold: 0.7,
        scoreThreshold: 60,
        volatilityThreshold: 0.15
      });
      
      setMonitoringSession(session);

      // Setup WebSocket for real-time updates (mock)
      wsRef.current = new WebSocket('ws://localhost:8080/ai-updates');
      wsRef.current.onmessage = (event) => {
        const update = JSON.parse(event.data);
        if (update.dealId === dealId) {
          handleRealTimeUpdate(update);
        }
      };

    } catch (error) {
      console.error('Failed to setup real-time monitoring:', error);
    }
  };

  const handleRealTimeUpdate = (update) => {
    if (update.type === 'score_update') {
      setAiAnalysis(prev => ({
        ...prev,
        dealScore: update.newScore,
        confidence: update.confidence
      }));
    } else if (update.type === 'new_insight') {
      setAiInsights(prev => [update.insight, ...prev.slice(0, 4)]);
    }
  };

  const rerunAnalysis = async () => {
    await initializeAIAnalysis();
  };

  const adjustModelWeights = (category, newWeight) => {
    setCustomWeights(prev => ({
      ...prev,
      [category]: Math.max(0, Math.min(1, newWeight))
    }));
  };

  const exportAnalysis = () => {
    const exportData = {
      dealId,
      analysis: aiAnalysis,
      insights: aiInsights,
      predictions,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-analysis-${dealId}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'positive': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'negative': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const getConfidenceBadge = (confidence) => {
    if (confidence >= 0.8) return { label: 'High', color: 'bg-green-100 text-green-800' };
    if (confidence >= 0.6) return { label: 'Medium', color: 'bg-blue-100 text-blue-800' };
    return { label: 'Low', color: 'bg-orange-100 text-orange-800' };
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* AI Score Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">AI Deal Score</h3>
                <p className="text-sm text-gray-600">Machine Learning Analysis</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-bold ${getScoreColor(aiAnalysis?.dealScore || 0)}`}>
                {aiAnalysis?.dealScore || '--'}
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <Badge className={getConfidenceBadge(confidenceScore).color}>
                  {getConfidenceBadge(confidenceScore).label} Confidence
                </Badge>
                {realTimeMode && (
                  <div className="flex items-center space-x-1 text-green-600">
                    <Activity className="w-3 h-3" />
                    <span className="text-xs">Live</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Score Breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            {aiAnalysis?.components && Object.entries(aiAnalysis.components).map(([key, component]) => (
              <div key={key} className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {Math.round((component.score || 0) * 100)}
                </div>
                <div className="text-xs text-gray-600 capitalize">{key.replace('_', ' ')}</div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div 
                    className="bg-blue-500 h-1.5 rounded-full" 
                    style={{ width: `${(component.score || 0) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="w-5 h-5 mr-2" />
            AI Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {aiInsights.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Brain className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No insights available yet</p>
              </div>
            ) : (
              aiInsights.slice(0, 5).map((insight, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  {getInsightIcon(insight.type)}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">{insight.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{insight.description}</p>
                    {insight.action && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          Action: {insight.action}
                        </Badge>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge className={`text-xs ${
                        insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                        insight.impact === 'medium' ? 'bg-orange-100 text-orange-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {insight.impact} impact
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {Math.round(insight.confidence * 100)}% confidence
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Predictions */}
      {predictions && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              AI Predictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {predictions.priceTarget && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Price Target</span>
                    <Badge className="bg-blue-100 text-blue-800">
                      {Math.round(predictions.priceTarget.confidence * 100)}% confidence
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    ${predictions.priceTarget.value?.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Range: ${predictions.priceTarget.range?.low?.toLocaleString()} - 
                    ${predictions.priceTarget.range?.high?.toLocaleString()}
                  </div>
                </div>
              )}

              {predictions.probabilityOfSuccess && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Success Probability</span>
                    <Badge className="bg-green-100 text-green-800">
                      {Math.round(predictions.probabilityOfSuccess.confidence * 100)}% confidence
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round(predictions.probabilityOfSuccess.value * 100)}%
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Based on {predictions.probabilityOfSuccess.factors?.length || 0} factors
                  </div>
                </div>
              )}

              {predictions.timeToExit && (
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Expected Exit</span>
                    <Badge className="bg-purple-100 text-purple-800">
                      {Math.round(predictions.timeToExit.confidence * 100)}% confidence
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">
                    {predictions.timeToExit.expectedMonths} months
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Range: {predictions.timeToExit.range?.min}-{predictions.timeToExit.range?.max} months
                  </div>
                </div>
              )}

              {predictions.marketTiming && (
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Market Timing</span>
                    <Badge className="bg-orange-100 text-orange-800">
                      {Math.round(predictions.marketTiming.confidence * 100)}% confidence
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-orange-600">
                    {predictions.marketTiming.recommendation}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {predictions.marketTiming.factors?.length || 0} factors analyzed
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderAnalysisDetails = () => (
    <div className="space-y-6">
      {/* Model Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Cpu className="w-5 h-5 mr-2" />
            Model Performance & Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Gauge className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold">87%</div>
              <div className="text-sm text-gray-600">Model Accuracy</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Database className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold">147</div>
              <div className="text-sm text-gray-600">Features Used</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Network className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold">v2.1.0</div>
              <div className="text-sm text-gray-600">Model Version</div>
            </div>
          </div>

          {/* Weight Adjustments */}
          <div>
            <h4 className="font-medium mb-4">Model Weight Configuration</h4>
            <div className="space-y-3">
              {Object.entries(customWeights).map(([category, weight]) => (
                <div key={category} className="flex items-center space-x-3">
                  <div className="w-24 text-sm text-gray-600 capitalize">
                    {category.replace('_', ' ')}
                  </div>
                  <div className="flex-1 flex items-center space-x-2">
                    <button
                      onClick={() => adjustModelWeights(category, weight - 0.05)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${weight * 100}%` }}
                      />
                    </div>
                    <button
                      onClick={() => adjustModelWeights(category, weight + 0.05)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <div className="w-12 text-sm text-gray-600 text-right">
                      {Math.round(weight * 100)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Analysis History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysisHistory.map((analysis, index) => (
              <div key={analysis.id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <div>
                    <div className="font-medium">Score: {analysis.score}</div>
                    <div className="text-sm text-gray-600">
                      {analysis.timestamp.toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getConfidenceBadge(analysis.confidence).color}>
                    {Math.round(analysis.confidence * 100)}%
                  </Badge>
                  {index === 0 && (
                    <Badge className="bg-green-100 text-green-800">Current</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderControls = () => (
    <div className="space-y-6">
      {/* Analysis Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Analysis Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <div className="font-medium">Real-time Monitoring</div>
                <div className="text-sm text-gray-600">Continuous analysis updates</div>
              </div>
              <button
                onClick={() => setRealTimeMode(!realTimeMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  realTimeMode ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  realTimeMode ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                onClick={rerunAnalysis}
                disabled={isAnalyzing}
                className="flex-1"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isAnalyzing ? 'animate-spin' : ''}`} />
                {isAnalyzing ? 'Analyzing...' : 'Rerun Analysis'}
              </Button>
              
              <Button variant="outline" onClick={exportAnalysis}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Model Selection
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700"
              >
                <option value="enhanced">Enhanced ML Model</option>
                <option value="financial">Financial Focus Model</option>
                <option value="risk">Risk Assessment Model</option>
                <option value="market">Market Analysis Model</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monitoring Alerts */}
      {monitoringSession && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Monitoring Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {monitoringSession.alerts?.length === 0 ? (
                <div className="text-center py-4 text-gray-500">
                  <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No alerts triggered</p>
                </div>
              ) : (
                monitoringSession.alerts?.map((alert, index) => (
                  <div key={index} className={`p-3 rounded-lg border-l-4 ${
                    alert.severity === 'high' ? 'border-red-500 bg-red-50' :
                    alert.severity === 'medium' ? 'border-orange-500 bg-orange-50' :
                    'border-blue-500 bg-blue-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{alert.type.replace('_', ' ').toUpperCase()}</div>
                      <div className="text-sm text-gray-500">
                        {alert.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{alert.message}</div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  if (!dealData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Brain className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">No deal data available for AI analysis</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">AI Decision Support</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Advanced machine learning analysis for deal {dealId}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {isAnalyzing && (
            <div className="flex items-center space-x-2 text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
              <span className="text-sm">Analyzing...</span>
            </div>
          )}
          
          <Button variant="outline" onClick={exportAnalysis}>
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Card>
        <CardHeader>
          <div className="flex space-x-1">
            {[
              { id: 'overview', label: 'Overview', icon: Eye },
              { id: 'details', label: 'Analysis Details', icon: BarChart3 },
              { id: 'controls', label: 'Controls', icon: Settings }
            ].map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon className="w-4 h-4 mr-1" />
                {tab.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'details' && renderAnalysisDetails()}
          {activeTab === 'controls' && renderControls()}
        </CardContent>
      </Card>
    </div>
  );
};

export default AIDecisionDashboard;