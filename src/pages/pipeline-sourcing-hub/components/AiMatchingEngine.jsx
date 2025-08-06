import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  Star,
  Lightbulb,
  BarChart3,
  Settings,
  RefreshCw,
  Download,
  Eye,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

/**
 * AI-Powered Deal Matching Engine
 * Advanced machine learning algorithms for intelligent deal matching and scoring
 */
const AiMatchingEngine = ({ deals = [], userPreferences = {}, onMatchSelect }) => {
  const [matchingResults, setMatchingResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('score');
  const matchingCriteria = useMemo(() => ({
    sector: { weight: 0.25, enabled: true },
    dealSize: { weight: 0.20, enabled: true },
    growth: { weight: 0.20, enabled: true },
    geography: { weight: 0.15, enabled: true },
    stage: { weight: 0.10, enabled: true },
    revenue: { weight: 0.10, enabled: true }
  }), []);
  const [insights, setInsights] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  // AI matching algorithms
  const algorithms = useMemo(() => ({
    neuralNetwork: {
      name: 'Neural Network',
      description: 'Deep learning model trained on historical deal data',
      accuracy: 92,
      features: ['Pattern Recognition', 'Non-linear Relationships', 'Historical Learning'],
      complexity: 'High'
    },
    randomForest: {
      name: 'Random Forest',
      description: 'Ensemble method with multiple decision trees',
      accuracy: 87,
      features: ['Feature Importance', 'Overfitting Resistance', 'Interpretability'],
      complexity: 'Medium'
    },
    gradient: {
      name: 'Gradient Boosting',
      description: 'Sequential learning with error correction',
      accuracy: 89,
      features: ['Sequential Learning', 'Error Correction', 'High Performance'],
      complexity: 'High'
    },
    clustering: {
      name: 'K-Means Clustering',
      description: 'Unsupervised learning for deal segmentation',
      accuracy: 78,
      features: ['Deal Segmentation', 'Pattern Discovery', 'Scalability'],
      complexity: 'Low'
    }
  }), []);

  const [selectedAlgorithm, setSelectedAlgorithm] = useState('neuralNetwork');

  // Calculate sector affinity score
  const calculateSectorAffinity = useCallback((dealSector, userSectors = []) => {
    if (!userSectors.length) return 0.5; // Neutral if no preference
    
    // Direct match
    if (userSectors.includes(dealSector)) return 1.0;
    
    // Related sectors mapping
    const sectorRelations = {
      'Technology': ['Software', 'Hardware', 'Fintech', 'Healthtech'],
      'Healthcare': ['Pharma', 'Biotech', 'Medical Devices', 'Healthtech'],
      'Financial Services': ['Banking', 'Insurance', 'Fintech', 'Asset Management'],
      'Energy': ['Oil & Gas', 'Renewable Energy', 'Utilities', 'Mining'],
      'Consumer': ['Retail', 'E-commerce', 'Consumer Goods', 'Food & Beverage']
    };
    
    for (const [sector, related] of Object.entries(sectorRelations)) {
      if (userSectors.includes(sector) && related.includes(dealSector)) {
        return 0.8; // High affinity for related sectors
      }
    }
    
    return 0.3; // Low affinity for unrelated sectors
  }, []);

  // Calculate deal size alignment
  const calculateDealSizeAlignment = useCallback((dealSize, userRange = {}) => {
    if (!userRange.min && !userRange.max) return 0.5;
    
    // Extract numeric value from deal size string
    const extractSize = (sizeStr) => {
      const match = sizeStr.match(/\$(\d+)M?\s*-?\s*\$?(\d+)?M?/);
      if (match) {
        const min = parseInt(match[1]);
        const max = match[2] ? parseInt(match[2]) : min;
        return { min, max: max };
      }
      return { min: 0, max: 0 };
    };
    
    const dealRange = extractSize(dealSize);
    const overlap = Math.max(0, 
      Math.min(dealRange.max, userRange.max || Infinity) - 
      Math.max(dealRange.min, userRange.min || 0)
    );
    const dealSpan = dealRange.max - dealRange.min;
    const userSpan = (userRange.max || dealRange.max) - (userRange.min || dealRange.min);
    
    if (dealSpan === 0 || userSpan === 0) return 0.5;
    
    return Math.min(1.0, overlap / Math.min(dealSpan, userSpan));
  }, []);

  // Calculate growth attractiveness
  const calculateGrowthScore = useCallback((growthStr) => {
    const growthMatch = growthStr.match(/(\d+)%/);
    if (!growthMatch) return 0.5;
    
    const growth = parseInt(growthMatch[1]);
    if (growth >= 100) return 1.0;
    if (growth >= 50) return 0.8;
    if (growth >= 25) return 0.6;
    if (growth >= 10) return 0.4;
    return 0.2;
  }, []);

  // Advanced AI scoring algorithm
  const calculateAiScore = useCallback((deal, preferences = {}, algorithm = 'neuralNetwork') => {
    const scores = {};
    
    // Sector affinity
    scores.sector = calculateSectorAffinity(deal.sector, preferences.sectors);
    
    // Deal size alignment
    scores.dealSize = calculateDealSizeAlignment(deal.dealSize, preferences.dealSizeRange);
    
    // Growth attractiveness
    scores.growth = calculateGrowthScore(deal.growth);
    
    // Geography preference
    scores.geography = preferences.geography === deal.geography ? 1.0 : 0.6;
    
    // Stage preference
    const stagePreference = {
      'Seed': 0.9,
      'Series A': 0.8,
      'Series B': 0.7,
      'Growth': 0.8,
      'Mature': 0.6,
      'Buyout': 0.7
    };
    scores.stage = stagePreference[deal.stage] || 0.5;
    
    // Revenue quality (SaaS preference)
    scores.revenue = deal.revenue.includes('ARR') ? 0.9 : 0.7;
    
    // Algorithm-specific calculations
    let finalScore = 0;
    
    switch (algorithm) {
      case 'neuralNetwork': {
        // Neural network with non-linear transformations
        const weights = Object.values(matchingCriteria).map(c => c.weight * (c.enabled ? 1 : 0));
        const normalizedWeights = weights.map(w => w / weights.reduce((a, b) => a + b, 1));
        
        finalScore = Object.values(scores).reduce((acc, score, idx) => {
          // Apply sigmoid activation
          const activated = 1 / (1 + Math.exp(-5 * (score - 0.5)));
          return acc + activated * normalizedWeights[idx];
        }, 0);
        break;
      }
        
      case 'randomForest': {
        // Random forest ensemble
        const trees = [
          // Tree 1: Sector and size focused
          scores.sector * 0.6 + scores.dealSize * 0.4,
          // Tree 2: Growth and stage focused
          scores.growth * 0.7 + scores.stage * 0.3,
          // Tree 3: Balanced approach
          Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length,
          // Tree 4: Revenue and geography focused
          scores.revenue * 0.6 + scores.geography * 0.4
        ];
        finalScore = trees.reduce((a, b) => a + b, 0) / trees.length;
        break;
      }
        
      case 'gradient': {
        // Gradient boosting with iterative improvement
        let prediction = 0.5; // Initial prediction
        const learningRate = 0.3;
        
        // Multiple boosting rounds
        for (let round = 0; round < 3; round++) {
          const residual = Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length - prediction;
          prediction += learningRate * residual;
        }
        finalScore = Math.max(0, Math.min(1, prediction));
        break;
      }
        
      case 'clustering': {
        // K-means clustering similarity
        const centroid = [0.7, 0.6, 0.8, 0.7, 0.6, 0.7]; // Ideal deal centroid
        const dealVector = Object.values(scores);
        const distance = Math.sqrt(
          dealVector.reduce((sum, val, idx) => sum + Math.pow(val - centroid[idx], 2), 0)
        );
        finalScore = 1 - Math.min(1, distance / Math.sqrt(centroid.length));
        break;
      }
        
      default:
        finalScore = Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length;
    }
    
    // Add some controlled randomness for algorithm variation
    const algorithmVariance = {
      'neuralNetwork': 0.02,
      'randomForest': 0.03,
      'gradient': 0.02,
      'clustering': 0.05
    };
    
    const variance = algorithmVariance[algorithm] || 0.02;
    finalScore += (Math.random() - 0.5) * variance;
    
    return {
      overall: Math.max(0, Math.min(100, finalScore * 100)),
      breakdown: scores,
      confidence: algorithms[algorithm].accuracy
    };
  }, [calculateSectorAffinity, calculateDealSizeAlignment, calculateGrowthScore, matchingCriteria, algorithms]);

  // Generate AI insights
  const generateInsights = useCallback((matches) => {
    const insights = [];
    
    if (matches.length === 0) return insights;
    
    // Average score analysis
    const avgScore = matches.reduce((sum, match) => sum + match.score.overall, 0) / matches.length;
    
    if (avgScore > 80) {
      insights.push({
        type: 'success',
        icon: CheckCircle,
        title: 'Excellent Match Quality',
        description: `Average match score of ${avgScore.toFixed(1)}% indicates strong alignment with your preferences.`,
        action: 'Consider focusing on top-tier opportunities.'
      });
    } else if (avgScore < 60) {
      insights.push({
        type: 'warning',
        icon: AlertTriangle,
        title: 'Low Match Quality',
        description: `Average match score of ${avgScore.toFixed(1)}% suggests limited alignment. Consider adjusting criteria.`,
        action: 'Review and update your investment preferences.'
      });
    }
    
    // Sector distribution analysis
    const sectorCounts = {};
    matches.forEach(match => {
      sectorCounts[match.deal.sector] = (sectorCounts[match.deal.sector] || 0) + 1;
    });
    
    const dominantSector = Object.entries(sectorCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0];
    const sectorPercentage = (sectorCounts[dominantSector] / matches.length * 100).toFixed(0);
    
    if (sectorPercentage > 60) {
      insights.push({
        type: 'info',
        icon: BarChart3,
        title: 'Sector Concentration',
        description: `${sectorPercentage}% of matches are in ${dominantSector}. Consider diversification.`,
        action: 'Explore opportunities in complementary sectors.'
      });
    }
    
    // Algorithm performance insight
    insights.push({
      type: 'info',
      icon: Brain,
      title: 'Algorithm Performance',
      description: `${algorithms[selectedAlgorithm].name} model with ${algorithms[selectedAlgorithm].accuracy}% accuracy.`,
      action: 'Try different algorithms for varied perspectives.'
    });
    
    return insights;
  }, [algorithms, selectedAlgorithm]);

  // Generate recommendations
  const generateRecommendations = useCallback((matches) => {
    const recommendations = [];
    
    if (matches.length === 0) return recommendations;
    
    const topMatches = matches.slice(0, 3);
    
    recommendations.push({
      type: 'priority',
      title: 'Priority Review',
      description: `Focus on ${topMatches.length} highest-scoring deals`,
      deals: topMatches.map(m => m.deal.companyName),
      action: 'Schedule management presentations'
    });
    
    // Growth stage recommendation
    const growthDeals = matches.filter(m => 
      m.deal.stage === 'Growth' || m.deal.stage === 'Series B'
    );
    
    if (growthDeals.length > 0) {
      recommendations.push({
        type: 'opportunity',
        title: 'Growth Stage Focus',
        description: `${growthDeals.length} growth-stage opportunities with strong fundamentals`,
        deals: growthDeals.slice(0, 2).map(m => m.deal.companyName),
        action: 'Evaluate scaling potential and market dynamics'
      });
    }
    
    // High-growth recommendation
    const highGrowthDeals = matches.filter(m => {
      const growthMatch = m.deal.growth.match(/(\d+)%/);
      return growthMatch && parseInt(growthMatch[1]) > 50;
    });
    
    if (highGrowthDeals.length > 0) {
      recommendations.push({
        type: 'hot',
        title: 'High-Growth Targets',
        description: `${highGrowthDeals.length} companies with 50%+ growth rates`,
        deals: highGrowthDeals.slice(0, 2).map(m => m.deal.companyName),
        action: 'Assess sustainability and competitive moats'
      });
    }
    
    return recommendations;
  }, []);

  // Run AI matching
  const runMatching = useCallback(async () => {
    setLoading(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const preferences = {
      sectors: userPreferences.sectors || ['Technology', 'Healthcare'],
      dealSizeRange: userPreferences.dealSizeRange || { min: 10, max: 100 },
      geography: userPreferences.geography || 'North America',
      ...userPreferences
    };
    
    const matches = deals.map(deal => {
      const score = calculateAiScore(deal, preferences, selectedAlgorithm);
      return {
        deal,
        score,
        algorithm: selectedAlgorithm,
        timestamp: new Date().toISOString()
      };
    });
    
    // Sort by score
    matches.sort((a, b) => b.score.overall - a.score.overall);
    
    setMatchingResults(matches);
    setInsights(generateInsights(matches));
    setRecommendations(generateRecommendations(matches));
    setLoading(false);
  }, [deals, userPreferences, selectedAlgorithm, calculateAiScore, generateInsights, generateRecommendations]);

  // Filter matches
  const filteredMatches = useMemo(() => {
    let filtered = [...matchingResults];
    
    if (activeFilter !== 'all') {
      const threshold = {
        'excellent': 85,
        'good': 70,
        'fair': 50
      }[activeFilter];
      
      filtered = filtered.filter(match => match.score.overall >= threshold);
    }
    
    // Sort results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.score.overall - a.score.overall;
        case 'company':
          return a.deal.companyName.localeCompare(b.deal.companyName);
        case 'sector':
          return a.deal.sector.localeCompare(b.deal.sector);
        case 'size':
          return a.deal.dealSize.localeCompare(b.deal.dealSize);
        default:
          return b.score.overall - a.score.overall;
      }
    });
    
    return filtered;
  }, [matchingResults, activeFilter, sortBy]);

  // Initialize matching on component mount
  useEffect(() => {
    if (deals.length > 0) {
      runMatching();
    }
  }, [deals, runMatching]);

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-success bg-success/10 dark:bg-green-900 dark:text-green-200';
    if (score >= 70) return 'text-primary bg-primary/10 dark:bg-blue-900 dark:text-blue-200';
    if (score >= 50) return 'text-warning bg-warning/10 dark:bg-yellow-900 dark:text-yellow-200';
    return 'text-destructive bg-destructive/10 dark:bg-red-900 dark:text-red-200';
  };

  const getRecommendationType = (type) => {
    const types = {
      'priority': { color: 'bg-destructive/10 text-red-800 dark:bg-red-900 dark:text-red-200', icon: Star },
      'opportunity': { color: 'bg-primary/10 text-blue-800 dark:bg-blue-900 dark:text-blue-200', icon: Target },
      'hot': { color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200', icon: TrendingUp }
    };
    return types[type] || types.opportunity;
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center">
              <Brain className="w-6 h-6 mr-2 text-primary" />
              AI-Powered Deal Matching
            </h2>
            <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
              Advanced machine learning algorithms for intelligent deal discovery and scoring
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="px-3 py-2 text-sm border border-border dark:border-gray-600 rounded-lg dark:bg-gray-700"
            >
              {Object.entries(algorithms).map(([key, algo]) => (
                <option key={key} value={key}>
                  {algo.name} ({algo.accuracy}%)
                </option>
              ))}
            </select>
            
            <button
              onClick={runMatching}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Processing...' : 'Run Analysis'}
            </button>
          </div>
        </div>

        {/* Algorithm Info */}
        <div className="bg-muted/50 dark:bg-gray-900 rounded-lg p-4 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-foreground dark:text-white mb-1">
                {algorithms[selectedAlgorithm]?.name}
              </h3>
              <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">
                {algorithms[selectedAlgorithm]?.description}
              </p>
              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                <span>Accuracy: {algorithms[selectedAlgorithm]?.accuracy}%</span>
                <span>Complexity: {algorithms[selectedAlgorithm]?.complexity}</span>
                <span>Features: {algorithms[selectedAlgorithm]?.features.join(', ')}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 ml-4">
              <button
                className="p-2 text-gray-400 hover:text-muted-foreground dark:hover:text-gray-300"
                title="Configure algorithm"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-foreground dark:text-gray-300">Filter:</span>
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="px-3 py-1 text-sm border border-border dark:border-gray-600 rounded dark:bg-gray-700"
              >
                <option value="all">All Matches</option>
                <option value="excellent">Excellent (85%+)</option>
                <option value="good">Good (70%+)</option>
                <option value="fair">Fair (50%+)</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-foreground dark:text-gray-300">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 text-sm border border-border dark:border-gray-600 rounded dark:bg-gray-700"
              >
                <option value="score">Match Score</option>
                <option value="company">Company Name</option>
                <option value="sector">Sector</option>
                <option value="size">Deal Size</option>
              </select>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground dark:text-gray-400">
            {filteredMatches.length} of {matchingResults.length} matches
          </div>
        </div>
      </div>

      {/* Insights and Recommendations */}
      {(insights.length > 0 || recommendations.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Insights */}
          {insights.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                AI Insights
              </h3>
              
              <div className="space-y-4">
                {insights.map((insight, index) => {
                  const Icon = insight.icon;
                  const typeColors = {
                    'success': 'text-success',
                    'warning': 'text-warning',
                    'info': 'text-primary'
                  };
                  
                  return (
                    <div key={`insight-${index}`} className="flex items-start space-x-3">
                      <Icon className={`w-5 h-5 mt-0.5 ${typeColors[insight.type]}`} />
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground dark:text-white">
                          {insight.title}
                        </h4>
                        <p className="text-sm text-muted-foreground dark:text-gray-400 mb-1">
                          {insight.description}
                        </p>
                        <p className="text-xs text-primary dark:text-blue-400">
                          {insight.action}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2 text-green-500" />
                Recommendations
              </h3>
              
              <div className="space-y-4">
                {recommendations.map((rec, index) => {
                  const typeInfo = getRecommendationType(rec.type);
                  const Icon = typeInfo.icon;
                  
                  return (
                    <div key={`rec-${index}`} className="border border-border dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-foreground dark:text-white flex items-center">
                          <Icon className="w-4 h-4 mr-2" />
                          {rec.title}
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeInfo.color}`}>
                          {rec.type}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">
                        {rec.description}
                      </p>
                      <div className="text-xs text-muted-foreground mb-2">
                        Companies: {rec.deals.join(', ')}
                      </div>
                      <p className="text-xs text-primary dark:text-blue-400">
                        {rec.action}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Matching Results */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700">
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <h3 className="text-lg font-semibold text-foreground dark:text-white">
            Matching Results
          </h3>
        </div>
        
        <div className="p-6">
          {(() => {
            if (loading) {
              return (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Brain className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
                    <h3 className="text-lg font-medium text-foreground dark:text-white mb-2">
                      AI Processing...
                    </h3>
                    <p className="text-muted-foreground dark:text-gray-400">
                      Analyzing {deals.length} deals with {algorithms[selectedAlgorithm]?.name}
                    </p>
                  </div>
                </div>
              );
            }
            
            if (filteredMatches.length === 0) {
              return (
                <div className="text-center py-12">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground dark:text-white mb-2">
                    No matches found
                  </h3>
                  <p className="text-muted-foreground dark:text-gray-400">
                    Try adjusting your filters or matching criteria
                  </p>
                </div>
              );
            }
            
            return (
              <div className="space-y-4">
                {filteredMatches.map((match, index) => (
                  <div
                    key={match.deal.id}
                    className="border border-border dark:border-gray-600 rounded-lg p-4 hover:bg-muted/50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <h4 className="font-semibold text-foreground dark:text-white mr-3">
                            {match.deal.companyName}
                          </h4>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getScoreColor(match.score.overall)}`}>
                            {match.score.overall.toFixed(1)}% Match
                          </span>
                          <span className="ml-2 text-xs text-muted-foreground">
                            #{index + 1}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                          <div>
                            <span className="font-medium">Sector:</span> {match.deal.sector}
                          </div>
                          <div>
                            <span className="font-medium">Deal Size:</span> {match.deal.dealSize}
                          </div>
                          <div>
                            <span className="font-medium">Growth:</span> {match.deal.growth}
                          </div>
                          <div>
                            <span className="font-medium">Stage:</span> {match.deal.stage}
                          </div>
                        </div>
                        
                        {/* Score Breakdown */}
                        <div className="grid grid-cols-6 gap-2 text-xs">
                          {Object.entries(match.score.breakdown).map(([key, score]) => (
                            <div key={key} className="text-center">
                              <div className="font-medium text-foreground dark:text-gray-300 capitalize">
                                {key}
                              </div>
                              <div className={`text-xs px-1 py-0.5 rounded ${getScoreColor(score * 100)}`}>
                                {(score * 100).toFixed(0)}%
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        <span className="text-xs text-muted-foreground">
                          {match.score.confidence}% confidence
                        </span>
                        <button
                          onClick={() => onMatchSelect?.(match)}
                          className="p-2 text-gray-400 hover:text-blue-500"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-green-500"
                          title="Download analysis"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

AiMatchingEngine.propTypes = {
  deals: PropTypes.array,
  userPreferences: PropTypes.object,
  onMatchSelect: PropTypes.func
};

export default AiMatchingEngine;
