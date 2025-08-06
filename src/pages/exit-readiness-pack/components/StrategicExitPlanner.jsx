import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, Layers, Globe, Briefcase, ArrowRight, Plus, BarChart3, CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * Strategic Exit Planning Engine
 * Multi-route exit analysis and optimization with value maximization planning
 */
export default function StrategicExitPlanner({ 
  exitStrategies = [], 
  marketAnalysis, 
  onStrategyUpdate, 
  tenantId, 
  entityId, 
  intelligenceEnabled = true 
}) {
  const [activeStrategy, setActiveStrategy] = useState(null);
  const [showCreateStrategy, setShowCreateStrategy] = useState(false);
  const [optimizationScenarios, setOptimizationScenarios] = useState([]);

  // Mock data for institutional-grade exit strategies
  const defaultStrategies = [
    {
      id: 1,
      name: 'Strategic Sale - Industry Leader',
      type: 'strategic_sale',
      expectedMultiple: '12.5x',
      timeline: '12-18 months',
      probability: 85,
      valueMax: '$2.8B',
      keyAdvantages: ['Market consolidation play', 'Synergy potential', 'Strong strategic fit'],
      risks: ['Regulatory approval', 'Integration complexity'],
      status: 'active'
    },
    {
      id: 2,
      name: 'Financial Buyer - Growth Capital',
      type: 'financial_buyer',
      expectedMultiple: '10.2x',
      timeline: '8-12 months',
      probability: 70,
      valueMax: '$2.3B',
      keyAdvantages: ['Faster execution', 'Management retention', 'Growth financing'],
      risks: ['Market conditions', 'Valuation pressure'],
      status: 'evaluation'
    },
    {
      id: 3,
      name: 'IPO - Public Markets',
      type: 'ipo',
      expectedMultiple: '15.8x',
      timeline: '18-24 months',
      probability: 45,
      valueMax: '$3.5B',
      keyAdvantages: ['Maximum valuation potential', 'Liquidity options', 'Brand recognition'],
      risks: ['Market volatility', 'Regulatory requirements', 'Execution complexity'],
      status: 'preparation'
    }
  ];

  const strategies = exitStrategies.length > 0 ? exitStrategies : defaultStrategies;

  const getStrategyIcon = (type) => {
    switch (type) {
      case 'strategic_sale': return <Briefcase className="w-5 h-5" />;
      case 'financial_buyer': return <TrendingUp className="w-5 h-5" />;
      case 'ipo': return <Globe className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'evaluation': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'preparation': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 80) return 'text-success dark:text-green-400';
    if (probability >= 60) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" />
            Strategic Exit Planning
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Multi-route exit analysis and optimization
          </p>
        </div>
        <div className="flex items-center gap-2">
          {intelligenceEnabled && (
            <div className="bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded text-xs font-medium text-indigo-700 dark:text-indigo-300">
              AI Optimized
            </div>
          )}
          <button 
            onClick={() => setShowCreateStrategy(true)}
            className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            New Strategy
          </button>
        </div>
      </div>

      {/* Strategy Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {strategies.map((strategy) => (
          <div 
            key={strategy.id}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
              activeStrategy?.id === strategy.id 
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
            }`}
            onClick={() => setActiveStrategy(strategy)}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-foreground dark:text-gray-300">
                {getStrategyIcon(strategy.type)}
                <span className="font-medium text-sm">{strategy.type.replace('_', ' ').toUpperCase()}</span>
              </div>
              <div className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(strategy.status)}`}>
                {strategy.status}
              </div>
            </div>
            
            <h3 className="font-semibold text-foreground dark:text-white mb-2 text-sm">
              {strategy.name}
            </h3>
            
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground dark:text-gray-400">Expected Multiple</span>
                <span className="font-medium text-foreground dark:text-white">{strategy.expectedMultiple}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground dark:text-gray-400">Timeline</span>
                <span className="font-medium text-foreground dark:text-white">{strategy.timeline}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground dark:text-gray-400">Probability</span>
                <span className={`font-medium ${getProbabilityColor(strategy.probability)}`}>
                  {strategy.probability}%
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground dark:text-gray-400">Value Max</span>
                <span className="font-medium text-foreground dark:text-white">{strategy.valueMax}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Strategy Analysis */}
      {activeStrategy && (
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-4">
            {getStrategyIcon(activeStrategy.type)}
            <h3 className="text-lg font-semibold text-foreground dark:text-white">
              {activeStrategy.name}
            </h3>
            <ArrowRight className="w-4 h-4 text-gray-400" />
            <div className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(activeStrategy.status)}`}>
              {activeStrategy.status}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                Key Advantages
              </h4>
              <ul className="space-y-1">
                {activeStrategy.keyAdvantages.map((advantage, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                    {advantage}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-warning" />
                Key Risks
              </h4>
              <ul className="space-y-1">
                {activeStrategy.risks.map((risk, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                    <AlertCircle className="w-3 h-3 text-orange-500 flex-shrink-0" />
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {intelligenceEnabled && (
            <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded border border-indigo-200 dark:border-indigo-800">
              <h4 className="font-medium text-indigo-900 dark:text-indigo-100 mb-2 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                AI Optimization Insights
              </h4>
              <p className="text-sm text-indigo-800 dark:text-indigo-200">
                Based on current market conditions and comparable transactions, this strategy shows {activeStrategy.probability}% success probability. 
                Recommended next steps: Engage strategic buyers, optimize operational metrics, and prepare comprehensive data room.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-2 mt-4">
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Layers className="w-4 h-4" />
          Compare Strategies
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <TrendingUp className="w-4 h-4" />
          Run Optimization
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Globe className="w-4 h-4" />
          Market Analysis
        </button>
      </div>
    </div>
  );
}
