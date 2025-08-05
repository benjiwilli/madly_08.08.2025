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
    <div className="h-full bg-card border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground">Deal Navigator</h2>
          <Button variant="ghost" size="icon" iconName="Plus" iconSize={16} />
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" iconName="Search" iconSize={14} className="flex-1">
            Search deals...
          </Button>
          <Button variant="ghost" size="icon" iconName="Filter" iconSize={14} />
        </div>
      </div>
      {/* Deal List */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-1">
          {deals?.map((deal) => (
            <div key={deal?.id} className="space-y-1">
              {/* Deal Header */}
              <div
                className={`flex items-center justify-between p-2 rounded-md cursor-pointer transition-smooth ${
                  selectedDeal === deal?.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
                onClick={() => {
                  onDealSelect(deal?.id);
                  toggleDealExpansion(deal?.id);
                }}
              >
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  <Icon 
                    name={expandedDeals?.includes(deal?.id) ? "ChevronDown" : "ChevronRight"} 
                    size={14} 
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{deal?.name}</div>
                    <div className="flex items-center space-x-2 text-xs opacity-80">
                      <span className={getStatusColor(deal?.status)}>{deal?.stage}</span>
                      <span>•</span>
                      <span>{formatTime(deal?.lastModified)}</span>
                    </div>
                  </div>
                </div>
                <div className={`w-2 h-2 rounded-full ${
                  deal?.status === 'active' ? 'bg-accent' : 
                  deal?.status === 'pending' ? 'bg-warning' : 'bg-success'
                }`} />
              </div>

              {/* Scenarios */}
              {expandedDeals?.includes(deal?.id) && (
                <div className="ml-6 space-y-1">
                  {deal?.scenarios?.map((scenario) => (
                    <div
                      key={scenario?.id}
                      className={`flex items-center space-x-2 p-2 rounded-md cursor-pointer transition-smooth ${
                        selectedScenario === scenario?.id ? 'bg-secondary text-secondary-foreground border-l-4 border-primary' : 'hover:bg-muted'
                      }`}
                      onClick={() => onScenarioSelect(scenario?.id)}
                    >
                      <Icon name={getScenarioIcon(scenario?.type)} size={14} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{scenario?.name}</div>
                        <div className="text-xs text-muted-foreground">{formatTime(scenario?.lastModified)}</div>
                      </div>
                      {selectedScenario === scenario?.id && (
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                      )}
                      <Button variant="ghost" size="icon" iconName="MoreHorizontal" iconSize={12} />
                    </div>
                  ))}
                  
                  {/* Add Scenario */}
                  <Button
                    variant="ghost"
                    size="sm"
                    iconName="Plus"
                    iconPosition="left"
                    iconSize={12}
                    className="w-full justify-start text-muted-foreground hover:text-foreground ml-0"
                  >
                    Add Scenario
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="space-y-2">
          <Button variant="outline" size="sm" iconName="Upload" iconPosition="left" iconSize={14} className="w-full">
            Import Deal
          </Button>
          <Button variant="ghost" size="sm" iconName="Archive" iconPosition="left" iconSize={14} className="w-full">
            Archived Deals
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DealNavigationSidebar;