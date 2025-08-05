import React from 'react';
import Icon from '../../../components/AppIcon';

const IntegrationDashboard = ({ dashboardData }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'on-track': return 'text-success bg-success/10 border-success/20';
      case 'at-risk': return 'text-warning bg-warning/10 border-warning/20';
      case 'delayed': return 'text-error bg-error/10 border-error/20';
      case 'completed': return 'text-primary bg-primary/10 border-primary/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const StatCard = ({ title, value, change, icon, status }) => (
    <div className={`p-4 rounded-lg border ${getStatusColor(status)}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <Icon name={icon} size={16} />
          <span className="text-sm font-medium">{title}</span>
        </div>
        {change && (
          <span className={`text-xs px-2 py-1 rounded-full ${
            change > 0 ? 'text-success bg-success/10' : 'text-error bg-error/10'
          }`}>
            {change > 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );

  const PhaseProgress = ({ phase, progress, status, milestones }) => (
    <div className="p-4 bg-card border border-border rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-foreground">{phase}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
          {status.replace('-', ' ')}
        </span>
      </div>
      <div className="flex items-center space-x-3 mb-2">
        <div className="flex-1 bg-muted rounded-full h-2">
          <div 
            className="bg-primary rounded-full h-2 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-sm font-medium text-foreground">{progress}%</span>
      </div>
      <div className="text-xs text-muted-foreground">
        {milestones?.completed}/{milestones?.total} milestones completed
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Integration Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Integrations"
            value={dashboardData?.activeIntegrations}
            icon="Building"
            status="on-track"
          />
          <StatCard
            title="Completed Milestones"
            value={dashboardData?.completedMilestones}
            change={12}
            icon="CheckCircle"
            status="completed"
          />
          <StatCard
            title="At Risk"
            value={dashboardData?.atRiskMilestones}
            change={-5}
            icon="AlertTriangle"
            status="at-risk"
          />
          <StatCard
            title="Avg Completion"
            value={`${dashboardData?.avgCompletion}%`}
            change={8}
            icon="TrendingUp"
            status="on-track"
          />
        </div>
      </div>
      {/* Integration Phases */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Integration Phases</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dashboardData?.phases?.map((phase) => (
            <PhaseProgress
              key={phase?.id}
              phase={phase?.name}
              progress={phase?.progress}
              status={phase?.status}
              milestones={phase?.milestones}
            />
          ))}
        </div>
      </div>
      {/* Recent Activity */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 space-y-3">
            {dashboardData?.recentActivity?.map((activity) => (
              <div key={activity?.id} className="flex items-start space-x-3 p-3 hover:bg-muted/30 rounded transition-smooth">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(activity?.type)}`}>
                  <Icon name={activity?.icon} size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">{activity?.title}</div>
                  <div className="text-xs text-muted-foreground">{activity?.description}</div>
                  <div className="text-xs text-muted-foreground mt-1">{activity?.timestamp}</div>
                </div>
                <div className="text-xs text-muted-foreground">{activity?.company}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Critical Path Items */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Critical Path Items</h2>
        <div className="bg-card border border-border rounded-lg">
          <div className="p-4 space-y-3">
            {dashboardData?.criticalPath?.map((item) => (
              <div key={item?.id} className="flex items-center justify-between p-3 border border-border rounded hover:bg-muted/30 transition-smooth">
                <div className="flex items-center space-x-3">
                  <Icon name={item?.icon} size={16} className="text-error" />
                  <div>
                    <div className="text-sm font-medium text-foreground">{item?.title}</div>
                    <div className="text-xs text-muted-foreground">{item?.company} • {item?.owner}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-foreground">{item?.dueDate}</div>
                  <div className={`text-xs px-2 py-1 rounded-full ${getStatusColor(item?.status)}`}>
                    {item?.daysOverdue > 0 ? `${item?.daysOverdue} days overdue` : 'On track'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationDashboard;