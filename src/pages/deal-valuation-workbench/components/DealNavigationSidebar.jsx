import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { cppFinancialData, getSensitivityAnalysis } from '../../../utils/demoData/financialData';

const DealNavigationSidebar = ({ selectedDeal, onDealSelect, selectedScenario, onScenarioSelect }) => {
  const [expandedDeals, setExpandedDeals] = useState(['cpp-target-clinic']);

  // Get sensitivity analysis data for scenarios
  const sensitivityData = getSensitivityAnalysis();

  const deals = [
    {
      id: 'cpp-target-clinic',
      name: 'CPP Target Clinic Company',
      status: 'active',
      stage: 'Valuation & Due Diligence',
      lastModified: '2025-01-31T15:30:00Z',
      scenarios: [
        { 
          id: 'base', 
          name: 'Base Case (10% Rate)', 
          type: 'base', 
          lastModified: '2025-01-31T14:20:00Z',
          description: 'Base case with 10% blended rate'
        },
        { 
          id: 'conservative', 
          name: 'Conservative (12% Rate)', 
          type: 'conservative', 
          lastModified: '2025-01-31T13:45:00Z',
          description: 'Higher debt rate scenario'
        },
        { 
          id: 'optimistic', 
          name: 'Optimistic (8% Rate)', 
          type: 'optimistic', 
          lastModified: '2025-01-31T12:15:00Z',
          description: 'Lower debt rate scenario'
        },
        { 
          id: 'synergy', 
          name: 'Synergy Case', 
          type: 'synergy', 
          lastModified: '2025-01-31T11:30:00Z',
          description: 'Post-acquisition synergies'
        }
      ]
    },
    {
      id: 'deal-2',
      name: 'Wellness Center Portfolio',
      status: 'pending',
      stage: 'LOI Submitted',
      lastModified: '2025-07-30T16:45:00Z',
      scenarios: [
        { id: 'base-2', name: 'Base Case', type: 'base', lastModified: '2025-07-30T16:45:00Z' },
        { id: 'conservative-2', name: 'Conservative', type: 'conservative', lastModified: '2025-07-30T15:20:00Z' }
      ]
    },
    {
      id: 'deal-3',
      name: 'Aesthetic Clinic Chain',
      status: 'completed',
      stage: 'IC Approved',
      lastModified: '2025-07-29T10:15:00Z',
      scenarios: [
        { id: 'final', name: 'Final Model', type: 'final', lastModified: '2025-07-29T10:15:00Z' }
      ]
    }
  ];

  const toggleDealExpansion = (dealId) => {
    setExpandedDeals(prev => 
      prev?.includes(dealId) 
        ? prev?.filter(id => id !== dealId)
        : [...prev, dealId]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-accent';
      case 'pending': return 'text-warning';
      case 'completed': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getScenarioIcon = (type) => {
    switch (type) {
      case 'base': return 'Target';
      case 'optimistic': return 'TrendingUp';
      case 'conservative': return 'TrendingDown';
      case 'synergy': return 'Zap';
      case 'final': return 'CheckCircle';
      default: return 'FileText';
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return date?.toLocaleDateString();
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-foreground">Deal Navigator</h3>
          <button className="p-1 text-muted-foreground hover:text-foreground rounded">
            <Icon name="Plus" size={16} />
          </button>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search deals..."
            className="w-full px-3 py-2 pl-8 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground text-sm"
          />
          <Icon 
            name="Search" 
            size={14} 
            className="absolute left-2.5 top-2.5 text-muted-foreground" 
          />
        </div>
      </div>

      {/* Deals List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {deals.map((deal) => (
          <div key={deal.id} className="border border-border dark:border-gray-700 rounded-lg overflow-hidden">
            {/* Deal Header */}
            <div 
              className={`p-3 cursor-pointer transition-colors ${
                selectedDeal === deal.id 
                  ? 'bg-primary/5 dark:bg-blue-950/50 border-l-4 border-l-blue-500' 
                  : 'bg-muted/50 dark:bg-gray-900/50 hover:bg-muted dark:hover:bg-gray-800/50'
              }`}
              onClick={() => toggleDealExpansion(deal.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${
                      deal.status === 'active' ? 'bg-success/50' :
                      deal.status === 'pending' ? 'bg-warning/50' :
                      'bg-muted/500'
                    }`} />
                    <h4 className="text-sm font-medium text-foreground truncate">{deal.name}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{deal.stage}</p>
                </div>
                <Icon 
                  name={expandedDeals.includes(deal.id) ? "ChevronDown" : "ChevronRight"} 
                  size={14} 
                  className="text-muted-foreground flex-shrink-0" 
                />
              </div>
            </div>

            {/* Scenarios */}
            {expandedDeals.includes(deal.id) && (
              <div className="border-t border-border dark:border-gray-700 bg-white dark:bg-gray-900">
                {deal.scenarios.map((scenario) => (
                  <div
                    key={scenario.id}
                    className={`px-3 py-2 cursor-pointer transition-colors ${
                      selectedScenario === scenario.id
                        ? 'bg-primary/10 dark:bg-blue-900/50'
                        : 'hover:bg-muted/50 dark:hover:bg-gray-800/50'
                    }`}
                    onClick={() => {
                      onDealSelect(deal.id);
                      onScenarioSelect(scenario.id);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Icon 
                        name={getScenarioIcon(scenario.type)} 
                        size={12} 
                        className={`${
                          selectedScenario === scenario.id 
                            ? 'text-primary' 
                            : 'text-muted-foreground'
                        }`} 
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-medium truncate ${
                          selectedScenario === scenario.id 
                            ? 'text-primary dark:text-blue-300' 
                            : 'text-foreground'
                        }`}>
                          {scenario.name}
                        </p>
                        {scenario.description && (
                          <p className="text-xs text-muted-foreground truncate">
                            {scenario.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-4 pt-4 border-t border-border dark:border-gray-700">
        <div className="space-y-2">
          <button className="w-full px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            New Deal
          </button>
          <button className="w-full px-3 py-2 text-sm bg-muted dark:bg-gray-800 text-foreground rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            Import Model
          </button>
        </div>
      </div>
    </div>
  );
};

export default DealNavigationSidebar;