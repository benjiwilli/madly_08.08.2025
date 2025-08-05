/**
 * Pipeline Management Component
 * Manages deal pipeline, lead scoring, and opportunity tracking
 */

import React, { useState } from 'react';
import {
  Target,
  TrendingUp,
  DollarSign,
  Clock,
  Users,
  BarChart3,
  Activity,
  Plus,
  Filter,
  Download,
  Eye,
  Edit,
  ArrowUp,
  ArrowDown,
  Minus,
  Calendar
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const PipelineManagement = () => {
  const [selectedStage, setSelectedStage] = useState('all');
  const [timeframe, setTimeframe] = useState('current');
  const [sortBy, setSortBy] = useState('probability');

  const pipelineStages = [
    { id: 'lead', name: 'Lead', color: 'bg-blue-500', count: 45 },
    { id: 'qualified', name: 'Qualified', color: 'bg-indigo-500', count: 23 },
    { id: 'proposal', name: 'Proposal', color: 'bg-purple-500', count: 12 },
    { id: 'negotiation', name: 'Negotiation', color: 'bg-orange-500', count: 8 },
    { id: 'closing', name: 'Closing', color: 'bg-red-500', count: 5 },
    { id: 'closed', name: 'Closed Won', color: 'bg-green-500', count: 18 }
  ];

  // Sample pipeline data
  const [pipelineData] = useState({
    metrics: {
      totalValue: 1750000000,
      dealCount: 93,
      avgDealSize: 18800000,
      conversionRate: 0.18,
      avgSalesCycle: 156, // days
      quarterlyTarget: 800000000,
      qtdProgress: 0.65
    },
    opportunities: [
      {
        id: 1,
        name: 'HealthTech Acquisition',
        company: 'MedFlow Systems',
        stage: 'negotiation',
        value: 125000000,
        probability: 0.75,
        expectedClose: '2024-09-15',
        lastActivity: '2024-08-02',
        owner: 'Sarah Chen',
        source: 'Referral',
        priority: 'HIGH',
        daysInStage: 23,
        totalDaysInPipeline: 89,
        nextSteps: 'Final terms negotiation, board approval required',
        contacts: ['Michael Rodriguez', 'Jennifer Walsh'],
        tags: ['Healthcare', 'Technology', 'Growth']
      },
      {
        id: 2,
        name: 'SaaS Platform Investment',
        company: 'CloudOps Pro',
        stage: 'proposal',
        value: 85000000,
        probability: 0.60,
        expectedClose: '2024-10-01',
        lastActivity: '2024-08-01',
        owner: 'David Kim',
        source: 'Direct Outreach',
        priority: 'HIGH',
        daysInStage: 15,
        totalDaysInPipeline: 67,
        nextSteps: 'Proposal presentation scheduled, pricing discussions',
        contacts: ['Amanda Foster'],
        tags: ['SaaS', 'B2B', 'Subscription']
      },
      {
        id: 3,
        name: 'Manufacturing Expansion',
        company: 'Precision Components',
        stage: 'qualified',
        value: 65000000,
        probability: 0.40,
        expectedClose: '2024-11-30',
        lastActivity: '2024-07-31',
        owner: 'Robert Taylor',
        source: 'Industry Conference',
        priority: 'MEDIUM',
        daysInStage: 31,
        totalDaysInPipeline: 45,
        nextSteps: 'Due diligence planning, management team meetings',
        contacts: ['Robert Taylor'],
        tags: ['Manufacturing', 'Industrial', 'Expansion']
      },
      {
        id: 4,
        name: 'Fintech Growth Round',
        company: 'PaymentFlow Inc',
        stage: 'closing',
        value: 150000000,
        probability: 0.90,
        expectedClose: '2024-08-20',
        lastActivity: '2024-08-03',
        owner: 'Sarah Chen',
        source: 'Network',
        priority: 'HIGH',
        daysInStage: 8,
        totalDaysInPipeline: 234,
        nextSteps: 'Final documentation review, closing scheduled',
        contacts: ['Sarah Chen', 'Michael Rodriguez'],
        tags: ['Fintech', 'Payments', 'Growth']
      },
      {
        id: 5,
        name: 'E-commerce Platform',
        company: 'RetailTech Solutions',
        stage: 'lead',
        value: 45000000,
        probability: 0.25,
        expectedClose: '2025-01-15',
        lastActivity: '2024-07-29',
        owner: 'Jennifer Walsh',
        source: 'Website',
        priority: 'LOW',
        daysInStage: 5,
        totalDaysInPipeline: 5,
        nextSteps: 'Initial screening call, team introductions',
        contacts: ['Jennifer Walsh'],
        tags: ['E-commerce', 'Retail', 'Platform']
      }
    ]
  });

  const getPriorityColor = (priority) => {
    const colors = {
      HIGH: 'bg-red-100 text-red-800',
      MEDIUM: 'bg-orange-100 text-orange-800',
      LOW: 'bg-green-100 text-green-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getStageInfo = (stageId) => {
    return pipelineStages.find(stage => stage.id === stageId) || 
           { name: stageId, color: 'bg-gray-500' };
  };

  const getProbabilityIcon = (probability) => {
    if (probability >= 0.8) return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (probability >= 0.5) return <Minus className="w-4 h-4 text-orange-600" />;
    return <ArrowDown className="w-4 h-4 text-red-600" />;
  };

  const getActivityStatus = (lastActivity) => {
    const daysSinceActivity = Math.floor((new Date() - new Date(lastActivity)) / (1000 * 60 * 60 * 24));
    
    if (daysSinceActivity <= 7) {
      return { status: 'recent', color: 'text-green-600', label: 'Recent' };
    } else if (daysSinceActivity <= 14) {
      return { status: 'warning', color: 'text-orange-600', label: 'Follow up needed' };
    } else {
      return { status: 'overdue', color: 'text-red-600', label: 'Overdue' };
    }
  };

  const filteredOpportunities = pipelineData.opportunities.filter(opp => {
    if (selectedStage === 'all') return true;
    return opp.stage === selectedStage;
  });

  const sortedOpportunities = [...filteredOpportunities].sort((a, b) => {
    switch (sortBy) {
      case 'probability':
        return b.probability - a.probability;
      case 'value':
        return b.value - a.value;
      case 'expectedClose':
        return new Date(a.expectedClose) - new Date(b.expectedClose);
      case 'lastActivity':
        return new Date(b.lastActivity) - new Date(a.lastActivity);
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      {/* Pipeline Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pipeline Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(pipelineData.metrics.totalValue / 1000000000).toFixed(1)}B
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">Strong pipeline</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Deals</p>
                <p className="text-2xl font-bold text-gray-900">
                  {pipelineData.metrics.dealCount}
                </p>
              </div>
              <Target className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Activity className="h-4 w-4 text-blue-600 mr-1" />
              <span className="text-blue-600">Active pipeline</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(pipelineData.metrics.conversionRate * 100).toFixed(1)}%
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <ArrowUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-green-600">Above target</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Sales Cycle</p>
                <p className="text-2xl font-bold text-gray-900">
                  {pipelineData.metrics.avgSalesCycle}d
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Minus className="h-4 w-4 text-gray-600 mr-1" />
              <span className="text-gray-600">Industry avg</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Stages Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Pipeline Stages Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {pipelineStages.map((stage) => (
              <div
                key={stage.id}
                className={`p-4 rounded-lg text-center cursor-pointer transition-all ${
                  selectedStage === stage.id 
                    ? 'ring-2 ring-blue-500 bg-blue-50' 
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedStage(stage.id === selectedStage ? 'all' : stage.id)}
              >
                <div className={`w-8 h-8 ${stage.color} rounded-full mx-auto mb-2`} />
                <div className="font-medium text-gray-900">{stage.name}</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">{stage.count}</div>
                <div className="text-sm text-gray-500">deals</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Deal Opportunities ({sortedOpportunities.length})
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-1" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Deal
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stage Filter
              </label>
              <select
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Stages</option>
                {pipelineStages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name} ({stage.count})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="probability">Probability</option>
                <option value="value">Deal Value</option>
                <option value="expectedClose">Expected Close</option>
                <option value="lastActivity">Last Activity</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Timeframe
              </label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="current">Current Quarter</option>
                <option value="next">Next Quarter</option>
                <option value="year">This Year</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>

          {/* Opportunities List */}
          <div className="space-y-4">
            {sortedOpportunities.map((opportunity) => {
              const stageInfo = getStageInfo(opportunity.stage);
              const activityStatus = getActivityStatus(opportunity.lastActivity);
              
              return (
                <div
                  key={opportunity.id}
                  className="p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className={`w-3 h-12 ${stageInfo.color} rounded-full`} />
                      <div>
                        <h3 className="font-semibold text-gray-900">{opportunity.name}</h3>
                        <p className="text-sm text-gray-600">{opportunity.company}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{stageInfo.name}</Badge>
                          <Badge className={getPriorityColor(opportunity.priority)}>
                            {opportunity.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">
                        ${(opportunity.value / 1000000).toFixed(1)}M
                      </p>
                      <div className="flex items-center justify-end gap-1 mt-1">
                        {getProbabilityIcon(opportunity.probability)}
                        <span className="text-sm font-medium">
                          {(opportunity.probability * 100).toFixed(0)}% probability
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600">Expected Close</div>
                      <div className="font-medium">
                        {new Date(opportunity.expectedClose).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Owner</div>
                      <div className="font-medium">{opportunity.owner}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Source</div>
                      <div className="font-medium">{opportunity.source}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Days in Stage</div>
                      <div className="font-medium">{opportunity.daysInStage} days</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Last Activity</div>
                      <div className={`font-medium ${activityStatus.color}`}>
                        {activityStatus.label}
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm text-gray-600 mb-1">Next Steps</div>
                    <p className="text-sm text-gray-900">{opportunity.nextSteps}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {opportunity.contacts.length} contact(s)
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {opportunity.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Calendar className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {sortedOpportunities.length === 0 && (
            <div className="text-center py-12">
              <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No opportunities found</h3>
              <p className="text-gray-500 mb-4">
                No deals match your current filter criteria.
              </p>
              <Button variant="primary">
                <Plus className="w-4 h-4 mr-2" />
                Add New Deal
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pipeline Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Pipeline Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                ${(pipelineData.metrics.quarterlyTarget / 1000000000).toFixed(1)}B
              </div>
              <div className="text-sm text-blue-700">Quarterly Target</div>
              <div className="mt-2">
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${pipelineData.metrics.qtdProgress * 100}%` }}
                  />
                </div>
                <div className="text-xs text-blue-600 mt-1">
                  {(pipelineData.metrics.qtdProgress * 100).toFixed(0)}% complete
                </div>
              </div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                ${(pipelineData.metrics.avgDealSize / 1000000).toFixed(1)}M
              </div>
              <div className="text-sm text-green-700">Avg Deal Size</div>
              <div className="mt-2 flex items-center justify-center text-sm">
                <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-green-600">Increasing</span>
              </div>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {pipelineData.metrics.avgSalesCycle}
              </div>
              <div className="text-sm text-orange-700">Avg Days to Close</div>
              <div className="mt-2 flex items-center justify-center text-sm">
                <Clock className="w-4 h-4 text-orange-600 mr-1" />
                <span className="text-orange-600">Standard cycle</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PipelineManagement;
