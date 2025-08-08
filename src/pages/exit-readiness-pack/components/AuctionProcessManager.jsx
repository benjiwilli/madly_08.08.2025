import React, { useState } from 'react';
import { Gavel, Users, Calendar, FileText, TrendingUp, Clock, Award, AlertCircle, CheckCircle2, Eye, MessageSquare, Star, Building } from 'lucide-react';

/**
 * Auction Process Manager
 * Comprehensive auction planning and execution
 */
export default function AuctionProcessManager({ 
  buyerProfiles = [], 
  dealStructures = [],
  onAuctionUpdate, 
  intelligenceEnabled = true 
}) {
  // const [auctionPhase, setAuctionPhase] = useState('preparation');
  const [selectedBidder, setSelectedBidder] = useState(null);
  const [viewMode, setViewMode] = useState('overview');

  // Mock auction process data
  const auctionData = {
    process_overview: {
      status: 'active',
      phase: 'first_round',
      total_bidders: 12,
      active_bidders: 8,
      qualified_bidders: 6,
      target_close: '2024-07-15',
      advisor: 'Goldman Sachs'
    },
    bidding_rounds: [
      {
        round: 1,
        status: 'completed',
        participants: 12,
        deadline: '2024-05-15',
        bids_received: 8,
        top_bid: '$2.8B',
        avg_bid: '$2.4B',
        shortlist_size: 6
      },
      {
        round: 2,
        status: 'in_progress',
        participants: 6,
        deadline: '2024-06-30',
        bids_received: 4,
        top_bid: '$3.1B',
        avg_bid: '$2.9B',
        shortlist_size: 3
      },
      {
        round: 'final',
        status: 'planned',
        participants: 3,
        deadline: '2024-07-15',
        bids_received: 0,
        expected_range: '$3.2B - $3.5B'
      }
    ],
    bidder_tracking: [
      {
        id: 1,
        name: 'Strategic Alpha Corp',
        type: 'strategic',
        status: 'active',
        round_1_bid: '$2.8B',
        round_2_bid: '$3.1B',
        interest_level: 'very_high',
        probability: 85,
        strengths: ['Strategic fit', 'Premium valuation', 'Fast execution'],
        concerns: ['Integration complexity', 'Regulatory approval'],
        last_contact: '2024-02-10',
        decision_makers: ['CEO Sarah Johnson', 'CFO Mike Chen'],
        diligence_progress: 75
      },
      {
        id: 2,
        name: 'Growth Capital Partners',
        type: 'financial',
        status: 'active',
        round_1_bid: '$2.6B',
        round_2_bid: '$3.0B',
        interest_level: 'high',
        probability: 70,
        strengths: ['Management retention', 'Growth capital', 'Sector expertise'],
        concerns: ['Lower valuation', 'Exit timeline pressure'],
        last_contact: '2024-02-08',
        decision_makers: ['Managing Partner Lisa Wang', 'Principal David Rodriguez'],
        diligence_progress: 85
      },
      {
        id: 3,
        name: 'Industry Leader Beta',
        type: 'strategic',
        status: 'qualified',
        round_1_bid: '$2.7B',
        round_2_bid: '$2.95B',
        interest_level: 'medium',
        probability: 55,
        strengths: ['Market access', 'Distribution channels', 'Brand recognition'],
        concerns: ['Cultural fit', 'Slower decision making'],
        last_contact: '2024-02-05',
        decision_makers: ['CEO Emma Davis', 'Head of M&A Tom Wilson'],
        diligence_progress: 60
      },
      {
        id: 4,
        name: 'Private Equity Titan',
        type: 'financial',
        status: 'withdrawn',
        round_1_bid: '$2.4B',
        round_2_bid: null,
        interest_level: 'low',
        probability: 0,
        withdrawal_reason: 'Valuation expectations mismatch',
        last_contact: '2024-01-30'
      }
    ],
    timeline_milestones: [
      { date: '2024-03-01', event: 'Process launch', status: 'completed' },
      { date: '2024-04-01', event: 'CIM distribution', status: 'completed' },
      { date: '2024-05-15', event: 'First round bids', status: 'completed' },
      { date: '2024-06-01', event: 'Management presentations', status: 'in_progress' },
      { date: '2024-06-30', event: 'Second round bids', status: 'pending' },
      { date: '2024-07-15', event: 'Final selection', status: 'pending' },
      { date: '2024-08-15', event: 'Signing & closing', status: 'pending' }
    ]
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'qualified': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'withdrawn': return 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'completed': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending': return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getInterestColor = (level) => {
    switch (level) {
      case 'very_high': return 'text-success dark:text-green-400';
      case 'high': return 'text-primary dark:text-blue-400';
      case 'medium': return 'text-warning dark:text-yellow-400';
      case 'low': return 'text-destructive dark:text-red-400';
      default: return 'text-muted-foreground dark:text-gray-400';
    }
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 75) return 'text-success dark:text-green-400';
    if (probability >= 50) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  const activeBidders = auctionData.bidder_tracking.filter(b => b.status === 'active' || b.status === 'qualified');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <Gavel className="w-6 h-6 text-warning" />
            Auction Process Manager
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Comprehensive auction planning and execution
          </p>
        </div>
        <div className="flex items-center gap-2">
          {intelligenceEnabled && (
            <div className="bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded text-xs font-medium text-orange-700 dark:text-orange-300">
              Process Intelligence
            </div>
          )}
          <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(auctionData.process_overview.status)}`}>
            {auctionData.process_overview.phase.replace('_', ' ').toUpperCase()}
          </div>
        </div>
      </div>

      {/* Process Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Active Bidders</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {auctionData.process_overview.active_bidders}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">
            of {auctionData.process_overview.total_bidders} initial
          </div>
        </div>

        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-success" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Top Bid</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {auctionData.bidding_rounds[1].top_bid}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Current round</div>
        </div>

        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Target Close</span>
          </div>
          <div className="text-lg font-bold text-foreground dark:text-white">
            Jul 15
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">2024</div>
        </div>

        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-warning" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Process Advisor</span>
          </div>
          <div className="text-sm font-bold text-foreground dark:text-white">
            {auctionData.process_overview.advisor}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Investment Bank</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-border dark:border-gray-700">
        {[
          { key: 'overview', label: 'Overview', icon: <Eye className="w-4 h-4" /> },
          { key: 'bidders', label: 'Bidder Tracking', icon: <Users className="w-4 h-4" /> },
          { key: 'timeline', label: 'Timeline', icon: <Calendar className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setViewMode(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${
              viewMode === tab.key
                ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-b-2 border-orange-500'
                : 'text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {viewMode === 'overview' && (
        <div className="space-y-6">
          {/* Bidding Rounds Summary */}
          <div>
            <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Bidding Rounds</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {auctionData.bidding_rounds.map((round, idx) => (
                <div key={idx} className="border border-border dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-foreground dark:text-white">
                      Round {round.round === 'final' ? 'Final' : round.round}
                    </h4>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(round.status)}`}>
                      {round.status.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground dark:text-gray-400">Participants</span>
                      <span className="font-medium text-foreground dark:text-white">{round.participants}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground dark:text-gray-400">Deadline</span>
                      <span className="font-medium text-foreground dark:text-white">{round.deadline}</span>
                    </div>
                    {round.bids_received > 0 && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Bids Received</span>
                          <span className="font-medium text-foreground dark:text-white">{round.bids_received}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Top Bid</span>
                          <span className="font-medium text-success dark:text-green-400">{round.top_bid}</span>
                        </div>
                      </>
                    )}
                    {round.expected_range && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground dark:text-gray-400">Expected Range</span>
                        <span className="font-medium text-foreground dark:text-white">{round.expected_range}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Bidders */}
          <div>
            <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Leading Bidders</h3>
            <div className="space-y-3">
              {activeBidders.slice(0, 3).map((bidder) => (
                <div key={bidder.id} className="flex items-center justify-between p-4 border border-border dark:border-gray-700 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-muted dark:bg-gray-700 rounded-full flex items-center justify-center">
                      {bidder.type === 'strategic' ? <Building className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground dark:text-white">{bidder.name}</h4>
                      <p className="text-sm text-muted-foreground dark:text-gray-400 capitalize">
                        {bidder.type} • {bidder.interest_level.replace('_', ' ')} interest
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-success dark:text-green-400">
                      {bidder.round_2_bid || bidder.round_1_bid}
                    </div>
                    <div className={`text-sm font-medium ${getProbabilityColor(bidder.probability)}`}>
                      {bidder.probability}% probability
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bidders Tab */}
      {viewMode === 'bidders' && (
        <div className="space-y-4">
          {auctionData.bidder_tracking.map((bidder) => (
            <div 
              key={bidder.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                selectedBidder?.id === bidder.id 
                  ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setSelectedBidder(selectedBidder?.id === bidder.id ? null : bidder)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-foreground dark:text-white">{bidder.name}</h3>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(bidder.status)}`}>
                      {bidder.status}
                    </div>
                    <div className="bg-muted dark:bg-gray-700 px-2 py-1 rounded text-xs font-medium text-foreground dark:text-gray-300 capitalize">
                      {bidder.type}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Round 2 Bid</span>
                      <p className="font-medium text-foreground dark:text-white">
                        {bidder.round_2_bid || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Interest Level</span>
                      <p className={`font-medium capitalize ${getInterestColor(bidder.interest_level)}`}>
                        {bidder.interest_level?.replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Probability</span>
                      <p className={`font-medium ${getProbabilityColor(bidder.probability)}`}>
                        {bidder.probability}%
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">DD Progress</span>
                      <p className="font-medium text-foreground dark:text-white">
                        {bidder.diligence_progress || 0}%
                      </p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedBidder?.id === bidder.id && bidder.status !== 'withdrawn' && (
                    <div className="mt-4 pt-4 border-t border-border dark:border-gray-700">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium text-foreground dark:text-white mb-2 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-success" />
                            Strengths
                          </h4>
                          <ul className="space-y-1">
                            {bidder.strengths?.map((strength, idx) => (
                              <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                                <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                                {strength}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground dark:text-white mb-2 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-warning" />
                            Concerns
                          </h4>
                          <ul className="space-y-1">
                            {bidder.concerns?.map((concern, idx) => (
                              <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                                <AlertCircle className="w-3 h-3 text-orange-500 flex-shrink-0" />
                                {concern}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {bidder.status === 'withdrawn' && (
                    <div className="mt-2 p-3 bg-destructive/5 dark:bg-red-900/20 rounded border border-destructive/20 dark:border-red-800">
                      <p className="text-sm text-red-800 dark:text-red-200">
                        <strong>Withdrawal Reason:</strong> {bidder.withdrawal_reason}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-warning hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors">
                    <MessageSquare className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-warning hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Timeline Tab */}
      {viewMode === 'timeline' && (
        <div className="space-y-4">
          {auctionData.timeline_milestones.map((milestone, idx) => (
            <div key={idx} className="flex items-center gap-4 p-4 border border-border dark:border-gray-700 rounded-lg">
              <div className="flex-shrink-0">
                {milestone.status === 'completed' ? (
                  <CheckCircle2 className="w-6 h-6 text-success" />
                ) : milestone.status === 'in_progress' ? (
                  <Clock className="w-6 h-6 text-primary" />
                ) : (
                  <Calendar className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-foreground dark:text-white">{milestone.event}</h4>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(milestone.status)}`}>
                    {milestone.status.replace('_', ' ')}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Target: {milestone.date}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {intelligenceEnabled && (
        <div className="mt-6 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-warning" />
            <h4 className="font-medium text-orange-900 dark:text-orange-100">Process Intelligence</h4>
          </div>
          <p className="text-sm text-orange-800 dark:text-orange-200">
            Current auction dynamics show strong competitive tension with Strategic Alpha Corp leading at $3.1B. 
            Growth Capital Partners remains competitive at $3.0B. Recommend accelerating management presentations 
            to maintain momentum and potentially trigger final round premium bidding.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mt-6">
        <button className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm">
          <Gavel className="w-4 h-4" />
          Update Process
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <FileText className="w-4 h-4" />
          Generate Report
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <MessageSquare className="w-4 h-4" />
          Notify Advisors
        </button>
      </div>
    </div>
  );
}
