import React, { useState, useEffect } from 'react';
import { Users, Building, Globe, TrendingUp, Star, Search, Filter, Eye, MessageSquare, Network, Award, DollarSign, CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * Buyer Intelligence Hub
 * Strategic and financial buyer identification and analysis
 */
export default function BuyerIntelligenceHub({ 
  buyerProfiles = [], 
  marketAnalysis, 
  dealStructures = [],
  onBuyerUpdate, 
  intelligenceEnabled = true 
}) {
  const [selectedBuyerType, setSelectedBuyerType] = useState('all');
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showContactModal, setShowContactModal] = useState(false);

  // Mock buyer intelligence data
  const buyers = [
    {
      id: 1,
      name: 'Strategic Acquirer Alpha',
      type: 'strategic',
      industry: 'Technology',
      market_cap: '$45B',
      acquisition_appetite: 'high',
      fit_score: 92,
      financial_capacity: '$5B+',
      strategic_rationale: 'Market consolidation and vertical integration',
      recent_activity: '3 deals in 18 months',
      contact_warm: true,
      decision_makers: ['CEO John Smith', 'CFO Sarah Johnson', 'Head of Corp Dev Mike Chen'],
      key_metrics: {
        revenue_multiple: '8.5x',
        ebitda_multiple: '14.2x',
        integration_success: '85%',
        average_timeline: '8 months'
      },
      pros: ['Strong strategic fit', 'Premium valuations', 'Integration expertise'],
      cons: ['Lengthy process', 'Cultural integration risks', 'Regulatory scrutiny'],
      probability: 85,
      last_contact: '2 weeks ago'
    },
    {
      id: 2,
      name: 'Growth Equity Partners',
      type: 'financial',
      focus: 'Growth Stage',
      aum: '$12B',
      acquisition_appetite: 'very_high',
      fit_score: 88,
      financial_capacity: '$2B',
      strategic_rationale: 'High-growth market expansion',
      recent_activity: '7 deals in 12 months',
      contact_warm: false,
      decision_makers: ['Managing Partner Lisa Wang', 'Principal David Rodriguez'],
      key_metrics: {
        revenue_multiple: '6.8x',
        ebitda_multiple: '12.1x',
        portfolio_performance: '22% IRR',
        average_timeline: '5 months'
      },
      pros: ['Fast execution', 'Growth capital', 'Operational support'],
      cons: ['Lower multiples', 'Exit pressure', 'Board control'],
      probability: 70,
      last_contact: 'Never contacted'
    },
    {
      id: 3,
      name: 'Industry Leader Beta',
      type: 'strategic',
      industry: 'Healthcare',
      market_cap: '$28B',
      acquisition_appetite: 'medium',
      fit_score: 76,
      financial_capacity: '$3B',
      strategic_rationale: 'Adjacent market entry',
      recent_activity: '1 deal in 24 months',
      contact_warm: true,
      decision_makers: ['CEO Emma Davis', 'Head of Strategy Tom Wilson'],
      key_metrics: {
        revenue_multiple: '7.2x',
        ebitda_multiple: '11.8x',
        integration_success: '70%',
        average_timeline: '12 months'
      },
      pros: ['Market access', 'Distribution channels', 'Regulatory expertise'],
      cons: ['Slower decision-making', 'Cultural differences', 'Integration challenges'],
      probability: 60,
      last_contact: '1 month ago'
    },
    {
      id: 4,
      name: 'Venture Capital Titan',
      type: 'financial',
      focus: 'Late Stage',
      aum: '$8B',
      acquisition_appetite: 'high',
      fit_score: 82,
      financial_capacity: '$1.5B',
      strategic_rationale: 'Portfolio company synergies',
      recent_activity: '4 deals in 18 months',
      contact_warm: false,
      decision_makers: ['General Partner Alex Kim', 'Investment Director Rachel Chen'],
      key_metrics: {
        revenue_multiple: '5.5x',
        ebitda_multiple: '10.8x',
        portfolio_performance: '25% IRR',
        average_timeline: '4 months'
      },
      pros: ['Quick decisions', 'Synergy opportunities', 'Tech expertise'],
      cons: ['Valuation pressure', 'Competition focus', 'Short timeline'],
      probability: 75,
      last_contact: 'Never contacted'
    }
  ];

  const filteredBuyers = buyers.filter(buyer => {
    const matchesType = selectedBuyerType === 'all' || buyer.type === selectedBuyerType;
    const matchesSearch = searchTerm === '' || 
      buyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      buyer.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      buyer.focus?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getTypeIcon = (type) => {
    return type === 'strategic' ? <Building className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />;
  };

  const getAppetiteColor = (appetite) => {
    switch (appetite) {
      case 'very_high': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'high': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'medium': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getFitScoreColor = (score) => {
    if (score >= 85) return 'text-success dark:text-green-400';
    if (score >= 70) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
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
            <Users className="w-6 h-6 text-primary" />
            Buyer Intelligence Hub
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Strategic and financial buyer identification and analysis
          </p>
        </div>
        {intelligenceEnabled && (
          <div className="bg-purple-50 dark:bg-purple-900/20 px-2 py-1 rounded text-xs font-medium text-purple-700 dark:text-purple-300">
            AI Enhanced
          </div>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search buyers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-foreground dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'strategic', 'financial'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedBuyerType(type)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                selectedBuyerType === type
                  ? 'bg-purple-600 text-white'
                  : 'bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {type === 'all' ? 'All Buyers' : `${type} Buyers`}
            </button>
          ))}
        </div>
      </div>

      {/* Buyer Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Strategic</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {buyers.filter(b => b.type === 'strategic').length}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Identified</div>
        </div>
        
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-success" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Financial</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {buyers.filter(b => b.type === 'financial').length}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Identified</div>
        </div>
        
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Network className="w-5 h-5 text-warning" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Warm Contacts</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {buyers.filter(b => b.contact_warm).length}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Relationships</div>
        </div>
        
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Avg Fit Score</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {Math.round(buyers.reduce((sum, b) => sum + b.fit_score, 0) / buyers.length)}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Out of 100</div>
        </div>
      </div>

      {/* Buyer Cards */}
      <div className="space-y-4">
        {filteredBuyers.map((buyer) => (
          <div 
            key={buyer.id}
            className={`border rounded-lg p-4 cursor-pointer transition-all ${
              selectedBuyer?.id === buyer.id 
                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
                : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
            }`}
            onClick={() => setSelectedBuyer(selectedBuyer?.id === buyer.id ? null : buyer)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(buyer.type)}
                    <h3 className="font-semibold text-foreground dark:text-white">{buyer.name}</h3>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium capitalize ${getAppetiteColor(buyer.acquisition_appetite)}`}>
                    {buyer.acquisition_appetite.replace('_', ' ')} Appetite
                  </div>
                  {buyer.contact_warm && (
                    <div className="bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400 px-2 py-1 rounded text-xs font-medium">
                      Warm Contact
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground dark:text-gray-400">Fit Score</span>
                    <p className={`font-medium ${getFitScoreColor(buyer.fit_score)}`}>{buyer.fit_score}/100</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground dark:text-gray-400">Capacity</span>
                    <p className="font-medium text-foreground dark:text-white">{buyer.financial_capacity}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground dark:text-gray-400">Probability</span>
                    <p className={`font-medium ${getProbabilityColor(buyer.probability)}`}>{buyer.probability}%</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground dark:text-gray-400">Last Contact</span>
                    <p className="font-medium text-foreground dark:text-white">{buyer.last_contact}</p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground dark:text-gray-400 mt-2">
                  {buyer.strategic_rationale} • {buyer.recent_activity}
                </p>
              </div>

              <div className="flex items-center gap-2 ml-4">
                <button 
                  onClick={(e) => { e.stopPropagation(); setShowContactModal(buyer); }}
                  className="p-2 text-gray-400 hover:text-primary hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                  title="Contact buyer"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button 
                  className="p-2 text-gray-400 hover:text-primary hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                  title="View details"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Expanded Details */}
            {selectedBuyer?.id === buyer.id && (
              <div className="mt-4 pt-4 border-t border-border dark:border-gray-700">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Key Metrics */}
                  <div>
                    <h4 className="font-medium text-foreground dark:text-white mb-3 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-success" />
                      Key Metrics
                    </h4>
                    <div className="space-y-2">
                      {Object.entries(buyer.key_metrics).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-muted-foreground dark:text-gray-400 capitalize">
                            {key.replace('_', ' ')}:
                          </span>
                          <span className="font-medium text-foreground dark:text-white">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pros & Cons */}
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-foreground dark:text-white mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-success" />
                        Advantages
                      </h4>
                      <ul className="space-y-1">
                        {buyer.pros.map((pro, idx) => (
                          <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-foreground dark:text-white mb-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-warning" />
                        Considerations
                      </h4>
                      <ul className="space-y-1">
                        {buyer.cons.map((con, idx) => (
                          <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                            <AlertCircle className="w-3 h-3 text-orange-500 flex-shrink-0" />
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Decision Makers */}
                  <div>
                    <h4 className="font-medium text-foreground dark:text-white mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      Decision Makers
                    </h4>
                    <div className="space-y-2">
                      {buyer.decision_makers.map((person, idx) => (
                        <div key={idx} className="text-sm text-foreground dark:text-gray-300">
                          {person}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {intelligenceEnabled && (
        <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-primary" />
            <h4 className="font-medium text-purple-900 dark:text-purple-100">AI Recommendations</h4>
          </div>
          <p className="text-sm text-purple-800 dark:text-purple-200">
            Based on your company profile and market analysis, Strategic Acquirer Alpha shows the highest fit score (92) 
            and strong acquisition appetite. Recommend prioritizing warm outreach through existing contacts. 
            Growth Equity Partners offers faster execution timeline if speed is prioritized over valuation.
          </p>
        </div>
      )}
    </div>
  );
}
