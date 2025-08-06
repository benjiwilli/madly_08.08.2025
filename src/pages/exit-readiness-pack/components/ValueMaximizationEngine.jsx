import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Zap, Award, Calculator, LineChart, PieChart, ArrowUp, Target, CheckCircle2 } from 'lucide-react';

/**
 * Value Maximization Engine
 * Strategic initiatives to enhance exit valuation with performance tracking
 */
export default function ValueMaximizationEngine({ 
  valuationScenarios = [], 
  performanceMetrics, 
  onScenarioUpdate, 
  intelligenceEnabled = true 
}) {
  const [activeScenario, setActiveScenario] = useState('base');
  const [selectedInitiatives, setSelectedInitiatives] = useState([]);

  // Mock data for value maximization scenarios
  const scenarios = {
    base: {
      name: 'Current State',
      multiple: '8.5x',
      value: '$1.9B',
      ebitda: '$225M',
      growth: '12%',
      margin: '18%'
    },
    operational: {
      name: 'Operational Excellence',
      multiple: '10.2x',
      value: '$2.3B',
      ebitda: '$265M',
      growth: '15%',
      margin: '24%',
      upside: '+$400M'
    },
    strategic: {
      name: 'Strategic Positioning',
      multiple: '12.8x',
      value: '$2.8B',
      ebitda: '$285M',
      growth: '22%',
      margin: '26%',
      upside: '+$900M'
    },
    maximum: {
      name: 'Maximum Value',
      multiple: '15.5x',
      value: '$3.4B',
      ebitda: '$315M',
      growth: '28%',
      margin: '32%',
      upside: '+$1.5B'
    }
  };

  // Value creation initiatives
  const initiatives = [
    {
      id: 1,
      category: 'Operational',
      name: 'Digital Transformation',
      impact: '+$180M',
      timeline: '12 months',
      probability: 85,
      effort: 'High',
      status: 'in_progress',
      description: 'Implement AI-driven operations and automation',
      kpis: ['Cost reduction: 15%', 'Efficiency gain: 25%', 'Revenue uplift: 8%']
    },
    {
      id: 2,
      category: 'Strategic',
      name: 'Market Expansion',
      impact: '+$250M',
      timeline: '18 months',
      probability: 70,
      effort: 'Medium',
      status: 'planned',
      description: 'Enter new geographic markets and verticals',
      kpis: ['Market share: +12%', 'Revenue growth: +35%', 'Customer base: +40%']
    },
    {
      id: 3,
      category: 'Financial',
      name: 'Capital Structure Optimization',
      impact: '+$120M',
      timeline: '6 months',
      probability: 95,
      effort: 'Low',
      status: 'ready',
      description: 'Optimize debt structure and working capital',
      kpis: ['WACC reduction: 150bp', 'FCF improvement: 20%', 'Leverage optimization']
    },
    {
      id: 4,
      category: 'Operational',
      name: 'Supply Chain Excellence',
      impact: '+$95M',
      timeline: '9 months',
      probability: 80,
      effort: 'Medium',
      status: 'evaluation',
      description: 'Streamline supply chain and vendor relationships',
      kpis: ['Cost savings: 12%', 'Lead time: -30%', 'Quality improvement: 15%']
    },
    {
      id: 5,
      category: 'Strategic',
      name: 'ESG Leadership Program',
      impact: '+$75M',
      timeline: '15 months',
      probability: 90,
      effort: 'Medium',
      status: 'planned',
      description: 'Implement comprehensive ESG framework',
      kpis: ['ESG score improvement', 'Brand value uplift', 'Investor premium']
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'in_progress': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'ready': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'planned': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'evaluation': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Operational': return <Zap className="w-4 h-4" />;
      case 'Strategic': return <Target className="w-4 h-4" />;
      case 'Financial': return <DollarSign className="w-4 h-4" />;
      default: return <Award className="w-4 h-4" />;
    }
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 85) return 'text-success dark:text-green-400';
    if (probability >= 70) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  const toggleInitiative = (initiativeId) => {
    setSelectedInitiatives(prev => 
      prev.includes(initiativeId) 
        ? prev.filter(id => id !== initiativeId)
        : [...prev, initiativeId]
    );
  };

  const getTotalImpact = () => {
    return initiatives
      .filter(init => selectedInitiatives.includes(init.id))
      .reduce((sum, init) => sum + parseFloat(init.impact.replace(/[+$BM]/g, '')), 0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-success" />
            Value Maximization Engine
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Strategic initiatives to enhance exit valuation
          </p>
        </div>
        {intelligenceEnabled && (
          <div className="bg-success/5 dark:bg-green-900/20 px-2 py-1 rounded text-xs font-medium text-success dark:text-green-300">
            AI Optimized
          </div>
        )}
      </div>

      {/* Valuation Scenarios */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-3">Valuation Scenarios</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(scenarios).map(([key, scenario]) => (
            <div 
              key={key}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                activeScenario === key 
                  ? 'border-green-500 bg-success/5 dark:bg-green-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setActiveScenario(key)}
            >
              <h4 className="font-medium text-foreground dark:text-white text-sm mb-2">
                {scenario.name}
              </h4>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground dark:text-gray-400">Value</span>
                  <span className="font-medium text-foreground dark:text-white">{scenario.value}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground dark:text-gray-400">Multiple</span>
                  <span className="font-medium text-foreground dark:text-white">{scenario.multiple}</span>
                </div>
                {scenario.upside && (
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground dark:text-gray-400">Upside</span>
                    <span className="font-medium text-success dark:text-green-400">{scenario.upside}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Scenario Details */}
      {activeScenario !== 'base' && (
        <div className="bg-success/5 dark:bg-green-900/20 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <ArrowUp className="w-5 h-5 text-success" />
            <h3 className="text-lg font-medium text-green-900 dark:text-green-100">
              {scenarios[activeScenario].name} Scenario
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="text-sm text-success dark:text-green-300">EBITDA</span>
              <p className="text-xl font-bold text-green-900 dark:text-green-100">
                {scenarios[activeScenario].ebitda}
              </p>
            </div>
            <div>
              <span className="text-sm text-success dark:text-green-300">Growth Rate</span>
              <p className="text-xl font-bold text-green-900 dark:text-green-100">
                {scenarios[activeScenario].growth}
              </p>
            </div>
            <div>
              <span className="text-sm text-success dark:text-green-300">EBITDA Margin</span>
              <p className="text-xl font-bold text-green-900 dark:text-green-100">
                {scenarios[activeScenario].margin}
              </p>
            </div>
            <div>
              <span className="text-sm text-success dark:text-green-300">Value Upside</span>
              <p className="text-xl font-bold text-green-900 dark:text-green-100">
                {scenarios[activeScenario].upside}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Value Creation Initiatives */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-foreground dark:text-white">Value Creation Initiatives</h3>
          <div className="text-sm text-muted-foreground dark:text-gray-400">
            Selected Impact: <span className="font-medium text-success dark:text-green-400">
              +${getTotalImpact()}M
            </span>
          </div>
        </div>
        
        <div className="space-y-3">
          {initiatives.map((initiative) => (
            <div 
              key={initiative.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedInitiatives.includes(initiative.id)
                  ? 'border-green-500 bg-success/5 dark:bg-green-900/20'
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => toggleInitiative(initiative.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(initiative.category)}
                      <span className="text-sm font-medium text-foreground dark:text-gray-300">
                        {initiative.category}
                      </span>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(initiative.status)}`}>
                      {initiative.status.replace('_', ' ')}
                    </div>
                    {selectedInitiatives.includes(initiative.id) && (
                      <CheckCircle2 className="w-4 h-4 text-success" />
                    )}
                  </div>
                  
                  <h4 className="font-semibold text-foreground dark:text-white mb-1">
                    {initiative.name}
                  </h4>
                  <p className="text-sm text-muted-foreground dark:text-gray-400 mb-3">
                    {initiative.description}
                  </p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Impact</span>
                      <p className="font-medium text-success dark:text-green-400">{initiative.impact}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Timeline</span>
                      <p className="font-medium text-foreground dark:text-white">{initiative.timeline}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Probability</span>
                      <p className={`font-medium ${getProbabilityColor(initiative.probability)}`}>
                        {initiative.probability}%
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Effort</span>
                      <p className="font-medium text-foreground dark:text-white">{initiative.effort}</p>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <span className="text-xs text-muted-foreground dark:text-gray-400">Key KPIs:</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {initiative.kpis.map((kpi, idx) => (
                        <span key={idx} className="text-xs bg-muted dark:bg-gray-700 px-2 py-1 rounded">
                          {kpi}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mt-6">
        <button className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm">
          <Calculator className="w-4 h-4" />
          Calculate Impact
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <LineChart className="w-4 h-4" />
          Scenario Analysis
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <PieChart className="w-4 h-4" />
          Portfolio Impact
        </button>
      </div>
    </div>
  );
}
