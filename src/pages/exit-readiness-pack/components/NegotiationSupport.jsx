import React, { useState, useEffect } from 'react';
import { Gavel, TrendingUp, DollarSign, Award, Users, MessageSquare, Calculator, BarChart3, CheckCircle2, AlertTriangle, Clock, Star } from 'lucide-react';

/**
 * Negotiation Support Component
 * Deal structure optimization and negotiation analytics
 */
export default function NegotiationSupport({ 
  dealStructures = [], 
  valuationScenarios = [],
  onNegotiationUpdate, 
  intelligenceEnabled = true 
}) {
  const [activeScenario, setActiveScenario] = useState('current');
  const [negotiationPhase, setNegotiationPhase] = useState('term_sheet');
  const [selectedTerm, setSelectedTerm] = useState(null);

  // Mock negotiation data
  const negotiationScenarios = {
    current: {
      name: 'Current Offer',
      buyer: 'Strategic Alpha Corp',
      enterprise_value: '$3.1B',
      equity_value: '$2.8B',
      structure: 'All Cash',
      closing_certainty: 85,
      terms: {
        valuation_multiple: '13.8x EBITDA',
        cash_at_closing: '100%',
        seller_financing: '0%',
        earnout: '0%',
        employment_terms: '2 year retention',
        board_representation: 'None',
        closing_timeline: '90 days',
        break_fee: '2.5%',
        financing_contingency: 'None'
      },
      pros: ['Maximum liquidity', 'Fast execution', 'No contingencies'],
      cons: ['No upside participation', 'Full exit']
    },
    alternative: {
      name: 'Growth Capital Alternative',
      buyer: 'Growth Capital Partners',
      enterprise_value: '$2.9B',
      equity_value: '$2.6B',
      structure: 'Partial Sale + Growth Capital',
      closing_certainty: 75,
      terms: {
        valuation_multiple: '12.9x EBITDA',
        cash_at_closing: '70%',
        seller_financing: '0%',
        earnout: '15%',
        employment_terms: '3 year retention',
        board_representation: '2 of 5 seats',
        closing_timeline: '75 days',
        break_fee: '2.0%',
        financing_contingency: 'Limited'
      },
      pros: ['Upside participation', 'Growth capital', 'Management retention'],
      cons: ['Lower initial cash', 'Earnout risk', 'Board oversight']
    },
    optimized: {
      name: 'Optimized Structure',
      buyer: 'Strategic Alpha Corp',
      enterprise_value: '$3.3B',
      equity_value: '$3.0B',
      structure: 'Cash + Stock',
      closing_certainty: 80,
      terms: {
        valuation_multiple: '14.7x EBITDA',
        cash_at_closing: '85%',
        seller_financing: '0%',
        earnout: '10%',
        employment_terms: '18 month retention',
        board_representation: '1 of 7 seats',
        closing_timeline: '105 days',
        break_fee: '3.0%',
        financing_contingency: 'Limited'
      },
      pros: ['Premium valuation', 'Upside participation', 'Flexible terms'],
      cons: ['Moderate contingencies', 'Extended timeline']
    }
  };

  // Negotiation analytics
  const negotiationMetrics = {
    valuation_benchmarks: {
      industry_median: '11.2x EBITDA',
      recent_transactions: '12.8x EBITDA',
      premium_deals: '15.4x EBITDA',
      current_offer: '13.8x EBITDA'
    },
    risk_assessment: {
      execution_risk: 'Low',
      market_risk: 'Medium',
      buyer_risk: 'Low',
      financing_risk: 'Low',
      regulatory_risk: 'Medium'
    },
    leverage_points: [
      { point: 'Strategic Value', strength: 'High', description: 'Unique market position and technology' },
      { point: 'Competitive Process', strength: 'High', description: 'Multiple qualified bidders' },
      { point: 'Financial Performance', strength: 'Medium', description: 'Strong growth trajectory' },
      { point: 'Market Timing', strength: 'Medium', description: 'Favorable M&A environment' },
      { point: 'Management Team', strength: 'High', description: 'Proven leadership and retention' }
    ]
  };

  // Key negotiation terms tracking
  const keyTerms = [
    {
      category: 'Valuation',
      terms: [
        { name: 'Enterprise Value', current: '$3.1B', target: '$3.3B', priority: 'High', status: 'negotiating' },
        { name: 'Valuation Multiple', current: '13.8x', target: '14.5x+', priority: 'High', status: 'negotiating' },
        { name: 'Working Capital Adjustment', current: 'TBD', target: 'Favorable', priority: 'Medium', status: 'pending' }
      ]
    },
    {
      category: 'Structure',
      terms: [
        { name: 'Cash at Closing', current: '100%', target: '85-90%', priority: 'High', status: 'agreed' },
        { name: 'Earnout Component', current: '0%', target: '10-15%', priority: 'Medium', status: 'discussing' },
        { name: 'Seller Financing', current: '0%', target: '0%', priority: 'Low', status: 'agreed' }
      ]
    },
    {
      category: 'Risk & Protections',
      terms: [
        { name: 'Break Fee', current: '2.5%', target: '3.0%', priority: 'Medium', status: 'negotiating' },
        { name: 'Indemnification Cap', current: 'TBD', target: '15% of price', priority: 'High', status: 'pending' },
        { name: 'Survival Period', current: 'TBD', target: '18 months', priority: 'Medium', status: 'pending' }
      ]
    },
    {
      category: 'Closing Conditions',
      terms: [
        { name: 'Financing Contingency', current: 'None', target: 'None', priority: 'High', status: 'agreed' },
        { name: 'Regulatory Approval', current: 'Standard', target: 'Expedited', priority: 'Medium', status: 'discussing' },
        { name: 'Material Adverse Change', current: 'TBD', target: 'Narrow definition', priority: 'High', status: 'pending' }
      ]
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'agreed': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'negotiating': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'discussing': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'pending': return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
      case 'disputed': return 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'text-destructive dark:text-red-400';
      case 'Medium': return 'text-warning dark:text-yellow-400';
      case 'Low': return 'text-success dark:text-green-400';
      default: return 'text-muted-foreground dark:text-gray-400';
    }
  };

  const getStrengthColor = (strength) => {
    switch (strength) {
      case 'High': return 'text-success dark:text-green-400';
      case 'Medium': return 'text-warning dark:text-yellow-400';
      case 'Low': return 'text-destructive dark:text-red-400';
      default: return 'text-muted-foreground dark:text-gray-400';
    }
  };

  const getCertaintyColor = (certainty) => {
    if (certainty >= 80) return 'text-success dark:text-green-400';
    if (certainty >= 70) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <Gavel className="w-6 h-6 text-primary" />
            Negotiation Support
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Deal structure optimization and negotiation analytics
          </p>
        </div>
        {intelligenceEnabled && (
          <div className="bg-purple-50 dark:bg-purple-900/20 px-2 py-1 rounded text-xs font-medium text-purple-700 dark:text-purple-300">
            AI Analytics
          </div>
        )}
      </div>

      {/* Scenario Comparison */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Deal Structure Scenarios</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {Object.entries(negotiationScenarios).map(([key, scenario]) => (
            <div 
              key={key}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                activeScenario === key 
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setActiveScenario(key)}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground dark:text-white">{scenario.name}</h4>
                <div className={`px-2 py-1 rounded text-xs font-medium ${getCertaintyColor(scenario.closing_certainty)} bg-muted dark:bg-gray-700`}>
                  {scenario.closing_certainty}% certainty
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Buyer</span>
                  <span className="font-medium text-foreground dark:text-white">{scenario.buyer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Enterprise Value</span>
                  <span className="font-medium text-success dark:text-green-400">{scenario.enterprise_value}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Equity Value</span>
                  <span className="font-medium text-foreground dark:text-white">{scenario.equity_value}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Structure</span>
                  <span className="font-medium text-foreground dark:text-white">{scenario.structure}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Scenario Details */}
      {activeScenario && (
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="w-6 h-6 text-success" />
            <h3 className="text-xl font-semibold text-foreground dark:text-white">
              {negotiationScenarios[activeScenario].name} - {negotiationScenarios[activeScenario].buyer}
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Key Terms */}
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-3">Key Terms</h4>
              <div className="space-y-2">
                {Object.entries(negotiationScenarios[activeScenario].terms).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground dark:text-gray-400 capitalize">
                      {key.replace('_', ' ')}:
                    </span>
                    <span className="font-medium text-foreground dark:text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Advantages */}
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                Advantages
              </h4>
              <ul className="space-y-1">
                {negotiationScenarios[activeScenario].pros.map((pro, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                    {pro}
                  </li>
                ))}
              </ul>
            </div>

            {/* Considerations */}
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" />
                Considerations
              </h4>
              <ul className="space-y-1">
                {negotiationScenarios[activeScenario].cons.map((con, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-orange-500 flex-shrink-0" />
                    {con}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Negotiation Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Valuation Benchmarks */}
        <div>
          <h3 className="text-lg font-medium text-foreground dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Valuation Benchmarks
          </h3>
          <div className="space-y-3">
            {Object.entries(negotiationMetrics.valuation_benchmarks).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded border">
                <span className="font-medium text-foreground dark:text-white capitalize">
                  {key.replace('_', ' ')}
                </span>
                <span className={`font-semibold ${
                  key === 'current_offer' ? 'text-success dark:text-green-400' : 'text-muted-foreground dark:text-gray-400'
                }`}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Leverage Points */}
        <div>
          <h3 className="text-lg font-medium text-foreground dark:text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-warning" />
            Negotiation Leverage
          </h3>
          <div className="space-y-3">
            {negotiationMetrics.leverage_points.map((point, idx) => (
              <div key={idx} className="p-3 bg-white dark:bg-gray-800 rounded border">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-foreground dark:text-white">{point.point}</span>
                  <span className={`text-sm font-medium ${getStrengthColor(point.strength)}`}>
                    {point.strength}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground dark:text-gray-400">{point.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Key Terms Tracking */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Key Terms Status</h3>
        <div className="space-y-4">
          {keyTerms.map((category, categoryIdx) => (
            <div key={categoryIdx} className="border border-border dark:border-gray-700 rounded-lg">
              <div className="bg-muted/50 dark:bg-gray-900/50 px-4 py-3 rounded-t-lg">
                <h4 className="font-medium text-foreground dark:text-white">{category.category}</h4>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {category.terms.map((term, termIdx) => (
                    <div key={termIdx} className="flex items-center justify-between p-3 bg-muted/50 dark:bg-gray-900/50 rounded">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-medium text-foreground dark:text-white">{term.name}</span>
                          <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(term.status)}`}>
                            {term.status}
                          </div>
                          <span className={`text-xs font-medium ${getPriorityColor(term.priority)}`}>
                            {term.priority} Priority
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground dark:text-gray-400">
                          Current: <span className="font-medium text-foreground dark:text-white">{term.current}</span>
                          {term.target && (
                            <>
                              {' • '}Target: <span className="font-medium text-foreground dark:text-white">{term.target}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-primary hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors">
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {intelligenceEnabled && (
        <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-primary" />
            <h4 className="font-medium text-purple-900 dark:text-purple-100">Negotiation Intelligence</h4>
          </div>
          <p className="text-sm text-purple-800 dark:text-purple-200">
            Current offer at 13.8x EBITDA is above industry median (11.2x) but below premium deals (15.4x). 
            Strong leverage from competitive process and strategic value. Recommend pushing for 14.5x+ multiple 
            and adding 10-15% earnout component to capture upside while maintaining high closing certainty.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm">
          <Calculator className="w-4 h-4" />
          Run Scenario Analysis
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <TrendingUp className="w-4 h-4" />
          Market Comps
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Users className="w-4 h-4" />
          Stakeholder Brief
        </button>
      </div>
    </div>
  );
}
