import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const TimelineVisualization = ({ selectedDeal, onMilestoneSelect }) => {
  const [timelineView, setTimelineView] = useState('detailed');

  const mockTimeline = [
    {
      id: 'initial',
      type: 'model_created',
      title: 'Initial Model Created',
      description: 'Base financial model established with preliminary assumptions',
      timestamp: '2024-01-15T09:00:00Z',
      user: 'Mike Analyst',
      milestone: null,
      changes: 45,
      icon: 'FileText',
      color: 'blue'
    },
    {
      id: 'ioi',
      type: 'milestone',
      title: 'IOI Submitted',
      description: 'Indication of Interest submitted to seller',
      timestamp: '2024-01-22T14:30:00Z',
      user: 'John Partner',
      milestone: 'IOI',
      changes: 12,
      icon: 'Send',
      color: 'green'
    },
    {
      id: 'dd_update',
      type: 'model_updated',
      title: 'Due Diligence Updates',
      description: 'Model updated with management presentation data and Q&A responses',
      timestamp: '2024-02-05T11:15:00Z',
      user: 'Sarah VP',
      milestone: null,
      changes: 28,
      icon: 'Edit',
      color: 'orange'
    },
    {
      id: 'loi',
      type: 'milestone',
      title: 'LOI Executed',
      description: 'Letter of Intent signed with seller',
      timestamp: '2024-02-18T16:45:00Z',
      user: 'John Partner',
      milestone: 'LOI',
      changes: 8,
      icon: 'FileCheck',
      color: 'green'
    },
    {
      id: 'financial_dd',
      type: 'model_updated',
      title: 'Financial DD Complete',
      description: 'Comprehensive financial due diligence findings incorporated',
      timestamp: '2024-03-10T13:20:00Z',
      user: 'Lisa Director',
      milestone: null,
      changes: 34,
      icon: 'Calculator',
      color: 'purple'
    },
    {
      id: 'ic_approval',
      type: 'milestone',
      title: 'IC Approval',
      description: 'Investment Committee approval received',
      timestamp: '2024-03-25T10:00:00Z',
      user: 'John Partner',
      milestone: 'IC',
      changes: 5,
      icon: 'CheckCircle',
      color: 'green'
    },
    {
      id: 'final_model',
      type: 'model_finalized',
      title: 'Final Model Locked',
      description: 'Model finalized for closing documentation',
      timestamp: '2024-04-08T15:30:00Z',
      user: 'Mike Analyst',
      milestone: null,
      changes: 7,
      icon: 'Lock',
      color: 'gray'
    }
  ];

  const getColorClasses = (color) => {
    const colorMap = {
      blue: 'bg-primary/10 text-blue-800 border-primary/20',
      green: 'bg-success/10 text-green-800 border-success/20',
      orange: 'bg-orange-100 text-orange-800 border-orange-200',
      purple: 'bg-purple-100 text-purple-800 border-purple-200',
      gray: 'bg-muted text-foreground border-border'
    };
    return colorMap?.[color] || colorMap?.gray;
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp)?.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const calculateDaysBetween = (date1, date2) => {
    const diffTime = Math.abs(new Date(date2) - new Date(date1));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Model Evolution Timeline</h3>
            <p className="text-sm text-muted-foreground">
              {selectedDeal || 'Radiance MedSpa'} • {mockTimeline?.length} events
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant={timelineView === 'compact' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimelineView('compact')}
            >
              Compact
            </Button>
            <Button
              variant={timelineView === 'detailed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimelineView('detailed')}
            >
              Detailed
            </Button>
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border"></div>

          {/* Timeline Events */}
          <div className="space-y-6">
            {mockTimeline?.map((event, index) => (
              <div key={event.id} className="relative flex items-start space-x-4">
                {/* Timeline Dot */}
                <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 ${getColorClasses(event.color)}`}>
                  <Icon name={event.icon} size={16} />
                </div>

                {/* Event Content */}
                <div className="flex-1 min-w-0">
                  <div className={`p-4 rounded-lg border transition-all cursor-pointer hover:shadow-sm ${
                    event.milestone ? 'border-primary bg-primary/5' : 'border-border bg-card'
                  }`}
                  onClick={() => onMilestoneSelect && onMilestoneSelect(event)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-sm font-semibold text-foreground">{event.title}</h4>
                          {event.milestone && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-primary text-primary-foreground rounded">
                              {event.milestone}
                            </span>
                          )}
                        </div>
                        
                        {timelineView === 'detailed' && (
                          <p className="text-sm text-muted-foreground mb-2">{event.description}</p>
                        )}
                        
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <div className="flex items-center space-x-1">
                            <Icon name="User" size={12} />
                            <span>{event.user}</span>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <Icon name="Calendar" size={12} />
                            <span>{formatDate(event.timestamp)}</span>
                            {timelineView === 'detailed' && (
                              <span>at {formatTime(event.timestamp)}</span>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <Icon name="Edit" size={12} />
                            <span>{event.changes} changes</span>
                          </div>
                        </div>
                      </div>
                      
                      <Button variant="ghost" size="sm" iconName="ChevronRight" iconSize={14} />
                    </div>

                    {/* Duration between events */}
                    {timelineView === 'detailed' && index < mockTimeline?.length - 1 && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                          <Icon name="Clock" size={12} />
                          <span>
                            {calculateDaysBetween(event.timestamp, mockTimeline?.[index + 1]?.timestamp)} days to next event
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Summary */}
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-semibold text-foreground">
                {calculateDaysBetween(mockTimeline?.[0]?.timestamp, mockTimeline?.[mockTimeline?.length - 1]?.timestamp)}
              </div>
              <div className="text-xs text-muted-foreground">Total Days</div>
            </div>
            
            <div>
              <div className="text-lg font-semibold text-foreground">
                {mockTimeline?.filter(e => e?.milestone)?.length}
              </div>
              <div className="text-xs text-muted-foreground">Milestones</div>
            </div>
            
            <div>
              <div className="text-lg font-semibold text-foreground">
                {mockTimeline?.reduce((sum, e) => sum + e?.changes, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Total Changes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineVisualization;