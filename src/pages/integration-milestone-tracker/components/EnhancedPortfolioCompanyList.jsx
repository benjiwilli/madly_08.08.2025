import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const EnhancedPortfolioCompanyList = ({ companies, selectedCompany, onCompanySelect }) => {
  const [expandedCompanies, setExpandedCompanies] = useState(new Set(['1', '2']));
  const [viewMode, setViewMode] = useState('list'); // list, grid, analytics
  const [sortBy, setSortBy] = useState('progress'); // progress, risk, acquisitionDate, name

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
      case 'on-track': return 'text-success bg-success/10 border-success/20';
      case 'at-risk': return 'text-warning bg-warning/10 border-warning/20';
      case 'delayed': return 'text-error bg-error/10 border-error/20';
      case 'completed': return 'text-primary bg-primary/10 border-primary/20';
      default: return 'text-muted-foreground bg-muted border-border';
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

  const getRiskScore = (company) => {
    const riskFactors = {
      delayedPhases: company.integrationPhases.filter(p => p.status === 'delayed').length,
      atRiskPhases: company.integrationPhases.filter(p => p.status === 'at-risk').length,
      lowProgress: company.completionPercentage < 50 ? 1 : 0,
      recentAcquisition: new Date(company.acquisitionDate) > new Date('2024-12-01') ? 1 : 0
    };
    
    const totalRisk = Object.values(riskFactors).reduce((sum, factor) => sum + factor, 0);
    const maxRisk = 4;
    const riskPercentage = (totalRisk / maxRisk) * 100;
    
    if (riskPercentage >= 75) return { score: riskPercentage, level: 'high', color: 'text-error' };
    if (riskPercentage >= 50) return { score: riskPercentage, level: 'medium', color: 'text-warning' };
    return { score: riskPercentage, level: 'low', color: 'text-success' };
  };

  // Enhanced analytics
  const analytics = useMemo(() => {
    const totalCompanies = companies.length;
    const onTrackCount = companies.filter(c => c.overallStatus === 'on-track').length;
    const atRiskCount = companies.filter(c => c.overallStatus === 'at-risk').length;
    const delayedCount = companies.filter(c => c.overallStatus === 'delayed').length;
    const avgProgress = companies.reduce((sum, c) => sum + c.completionPercentage, 0) / totalCompanies;
    
    const phaseStats = {
      preIntegration: { completed: 0, total: 0 },
      day1Readiness: { completed: 0, total: 0 },
      first100Days: { completed: 0, total: 0 },
      stabilization: { completed: 0, total: 0 },
      optimization: { completed: 0, total: 0 }
    };

    companies.forEach(company => {
      company.integrationPhases.forEach(phase => {
        const phaseKey = phase.name.toLowerCase().replace(/\s+/g, '');
        if (phaseStats[phaseKey]) {
          phaseStats[phaseKey].completed += phase.completedTasks;
          phaseStats[phaseKey].total += phase.totalTasks;
        }
      });
    });

    return {
      totalCompanies,
      onTrackCount,
      atRiskCount,
      delayedCount,
      avgProgress,
      phaseStats
    };
  }, [companies]);

  // Sort companies
  const sortedCompanies = useMemo(() => {
    return [...companies].sort((a, b) => {
      switch (sortBy) {
        case 'progress':
          return b.completionPercentage - a.completionPercentage;
        case 'risk':
          return getRiskScore(b).score - getRiskScore(a).score;
        case 'acquisitionDate':
          return new Date(b.acquisitionDate) - new Date(a.acquisitionDate);
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
  }, [companies, sortBy]);

  const renderListView = () => (
    <div className="space-y-2">
      {sortedCompanies.map((company) => {
        const riskScore = getRiskScore(company);
        
        return (
          <div key={company.id} className="mb-2">
            <div
              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-smooth ${
                selectedCompany?.id === company.id
                  ? 'bg-primary/10 border border-primary/20' 
                  : 'hover:bg-muted/50 border border-transparent'
              }`}
              onClick={() => onCompanySelect(company)}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <button
                  onClick={(e) => {
                    e?.stopPropagation();
                    toggleExpanded(company.id);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Icon 
                    name={expandedCompanies?.has(company.id) ? "ChevronDown" : "ChevronRight"} 
                    size={16} 
                  />
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-medium text-foreground truncate">{company.name}</h3>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(company.overallStatus)}`}>
                      <Icon name={getStatusIcon(company.overallStatus)} size={12} className="inline mr-1" />
                      {company.overallStatus.replace('-', ' ')}
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${riskScore.color} bg-muted`}>
                      Risk: {riskScore.level}
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-2">
                    {company.location} • Acquired {company.acquisitionDate}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-muted-foreground">Progress:</span>
                      <span className="text-xs font-medium text-foreground">{company.completionPercentage}%</span>
                    </div>
                    <div className="flex-1 bg-muted rounded-full h-1.5">
                      <div 
                        className="bg-primary rounded-full h-1.5 transition-all duration-300"
                        style={{ width: `${company.completionPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {expandedCompanies?.has(company.id) && (
              <div className="ml-6 mt-2 space-y-2">
                {company.integrationPhases?.map((phase) => (
                  <div key={phase.id} className="flex items-center justify-between p-2 rounded bg-muted/30">
                    <div className="flex items-center space-x-2">
                      <Icon name={getStatusIcon(phase.status)} size={14} className={getStatusColor(phase.status).split(' ')[0]} />
                      <span className="text-sm text-foreground">{phase.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-xs text-muted-foreground">
                        {phase.completedTasks}/{phase.totalTasks}
                      </div>
                      <div className="w-16 bg-muted rounded-full h-1">
                        <div 
                          className="bg-primary rounded-full h-1 transition-all duration-300"
                          style={{ width: `${(phase.completedTasks / phase.totalTasks) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderGridView = () => (
    <div className="grid grid-cols-1 gap-3">
      {sortedCompanies.map((company) => {
        const riskScore = getRiskScore(company);
        
        return (
          <div
            key={company.id}
            className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedCompany?.id === company.id
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/30'
            }`}
            onClick={() => onCompanySelect(company)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-medium text-foreground mb-1">{company.name}</h3>
                <p className="text-sm text-muted-foreground">{company.location}</p>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(company.overallStatus)}`}>
                  {company.overallStatus.replace('-', ' ')}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{company.completionPercentage}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary rounded-full h-2 transition-all duration-300"
                  style={{ width: `${company.completionPercentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Risk Score</span>
                <span className={`font-medium ${riskScore.color}`}>{riskScore.level}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Acquired</span>
                <span className="font-medium">{company.acquisitionDate}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderAnalyticsView = () => (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-card border border-border rounded">
          <div className="text-2xl font-bold text-foreground">{analytics.totalCompanies}</div>
          <div className="text-xs text-muted-foreground">Total Companies</div>
        </div>
        <div className="p-3 bg-card border border-border rounded">
          <div className="text-2xl font-bold text-foreground">{analytics.avgProgress.toFixed(1)}%</div>
          <div className="text-xs text-muted-foreground">Avg Progress</div>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="p-3 bg-card border border-border rounded">
        <h4 className="text-sm font-medium text-foreground mb-3">Status Distribution</h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success rounded-full"></div>
              <span className="text-sm text-foreground">On Track</span>
            </div>
            <span className="text-sm font-medium">{analytics.onTrackCount}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-warning rounded-full"></div>
              <span className="text-sm text-foreground">At Risk</span>
            </div>
            <span className="text-sm font-medium">{analytics.atRiskCount}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-error rounded-full"></div>
              <span className="text-sm text-foreground">Delayed</span>
            </div>
            <span className="text-sm font-medium">{analytics.delayedCount}</span>
          </div>
        </div>
      </div>

      {/* Phase Progress */}
      <div className="p-3 bg-card border border-border rounded">
        <h4 className="text-sm font-medium text-foreground mb-3">Phase Progress</h4>
        <div className="space-y-2">
          {Object.entries(analytics.phaseStats).map(([phase, stats]) => {
            const progress = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
            return (
              <div key={phase} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground capitalize">{phase.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="font-medium">{progress.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1">
                  <div 
                    className="bg-primary rounded-full h-1 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full bg-card border-r border-border overflow-y-auto">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Portfolio Companies</h2>
            <p className="text-sm text-muted-foreground">Integration Status Overview</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2 py-1 text-xs border border-border rounded bg-background"
            >
              <option value="progress">Progress</option>
              <option value="risk">Risk</option>
              <option value="acquisitionDate">Acquisition Date</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-1 border border-border rounded">
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            iconName="List"
            iconSize={12}
            className="rounded-r-none text-xs"
          >
            List
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
            iconName="Grid"
            iconSize={12}
            className="rounded-none border-l border-r text-xs"
          >
            Grid
          </Button>
          <Button
            variant={viewMode === 'analytics' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('analytics')}
            iconName="BarChart3"
            iconSize={12}
            className="rounded-l-none text-xs"
          >
            Analytics
          </Button>
        </div>
      </div>

      <div className="p-3">
        {viewMode === 'list' && renderListView()}
        {viewMode === 'grid' && renderGridView()}
        {viewMode === 'analytics' && renderAnalyticsView()}
      </div>
    </div>
  );
};

export default EnhancedPortfolioCompanyList; 