import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const PortfolioCompanyList = ({ companies, selectedCompany, onCompanySelect }) => {
  const [expandedCompanies, setExpandedCompanies] = useState(new Set(['1', '2']));

  const toggleExpanded = (companyId) => {
    const newExpanded = new Set(expandedCompanies);
    if (newExpanded?.has(companyId)) {
      newExpanded?.delete(companyId);
    } else {
      newExpanded?.add(companyId);
    }
    setExpandedCompanies(newExpanded);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'on-track': return 'text-success bg-success/10';
      case 'at-risk': return 'text-warning bg-warning/10';
      case 'delayed': return 'text-error bg-error/10';
      case 'completed': return 'text-primary bg-primary/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'on-track': return 'CheckCircle';
      case 'at-risk': return 'AlertTriangle';
      case 'delayed': return 'XCircle';
      case 'completed': return 'CheckCircle2';
      default: return 'Clock';
    }
  };

  return (
    <div className="h-full bg-card border-r border-border overflow-y-auto">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Portfolio Companies</h2>
        <p className="text-sm text-muted-foreground">Integration Status Overview</p>
      </div>
      <div className="p-2">
        {companies?.map((company) => (
          <div key={company?.id} className="mb-2">
            <div
              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-smooth ${
                selectedCompany?.id === company?.id
                  ? 'bg-primary/10 border border-primary/20' :'hover:bg-muted/50'
              }`}
              onClick={() => onCompanySelect(company)}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <button
                  onClick={(e) => {
                    e?.stopPropagation();
                    toggleExpanded(company?.id);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Icon 
                    name={expandedCompanies?.has(company?.id) ? "ChevronDown" : "ChevronRight"} 
                    size={16} 
                  />
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-medium text-foreground truncate">{company?.name}</h3>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(company?.overallStatus)}`}>
                      <Icon name={getStatusIcon(company?.overallStatus)} size={12} className="inline mr-1" />
                      {company?.overallStatus?.replace('-', ' ')}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {company?.location} • Acquired {company?.acquisitionDate}
                  </div>
                  <div className="flex items-center space-x-4 mt-1">
                    <div className="text-xs text-muted-foreground">
                      Progress: {company?.completionPercentage}%
                    </div>
                    <div className="flex-1 bg-muted rounded-full h-1.5">
                      <div 
                        className="bg-primary rounded-full h-1.5 transition-all duration-300"
                        style={{ width: `${company?.completionPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {expandedCompanies?.has(company?.id) && (
              <div className="ml-6 mt-2 space-y-1">
                {company?.integrationPhases?.map((phase) => (
                  <div key={phase?.id} className="flex items-center justify-between p-2 rounded bg-muted/30">
                    <div className="flex items-center space-x-2">
                      <Icon name={getStatusIcon(phase?.status)} size={14} className={getStatusColor(phase?.status)} />
                      <span className="text-sm text-foreground">{phase?.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {phase?.completedTasks}/{phase?.totalTasks}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PortfolioCompanyList;