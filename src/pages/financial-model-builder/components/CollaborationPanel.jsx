import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CollaborationPanel = ({ isOpen, onToggle }) => {
  const [activeTab, setActiveTab] = useState('users');

  const activeUsers = [
    {
      id: 1,
      name: "Sarah Chen",
      role: "VP Finance",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
      status: "online",
      currentCell: "D15",
      color: "#10B981"
    },
    {
      id: 2,
      name: "Michael Rodriguez",
      role: "Senior Analyst",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
      status: "online",
      currentCell: "G23",
      color: "#3B82F6"
    },
    {
      id: 3,
      name: "Emily Johnson",
      role: "Partner",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
      status: "away",
      currentCell: null,
      color: "#8B5CF6"
    }
  ];

  const comments = [
    {
      id: 1,
      user: "Sarah Chen",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
      cell: "D15",
      comment: "The EBITDA multiple seems high for this sector. Should we use 8.5x instead of 10x?",
      timestamp: new Date(Date.now() - 1800000),
      resolved: false
    },
    {
      id: 2,
      user: "Michael Rodriguez",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
      cell: "G23",
      comment: "Updated the working capital assumptions based on the latest management presentation.",
      timestamp: new Date(Date.now() - 3600000),
      resolved: true
    },
    {
      id: 3,
      user: "Emily Johnson",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
      cell: "B8",
      comment: "Please double-check the revenue growth rates for years 3-5. They seem optimistic.",
      timestamp: new Date(Date.now() - 7200000),
      resolved: false
    }
  ];

  const versionHistory = [
    {
      id: 1,
      version: "v2.3",
      label: "IC Presentation",
      user: "Emily Johnson",
      timestamp: new Date(Date.now() - 86400000),
      changes: "Updated exit multiples and synergy assumptions",
      isCurrent: true
    },
    {
      id: 2,
      version: "v2.2",
      label: "Management Review",
      user: "Sarah Chen",
      timestamp: new Date(Date.now() - 172800000),
      changes: "Revised working capital model and capex projections",
      isCurrent: false
    },
    {
      id: 3,
      version: "v2.1",
      label: "LOI Submission",
      user: "Michael Rodriguez",
      timestamp: new Date(Date.now() - 259200000),
      changes: "Initial valuation model with base case scenarios",
      isCurrent: false
    }
  ];

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  const handleResolveComment = (commentId) => {
    console.log(`Resolving comment ${commentId}`);
  };

  const handleRevertVersion = (versionId) => {
    console.log(`Reverting to version ${versionId}`);
  };

  if (!isOpen) {
    return (
      <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-30">
        <Button
          variant="default"
          size="icon"
          onClick={onToggle}
          iconName="Users"
          iconSize={16}
          className="shadow-elevated"
        />
      </div>
    );
  }

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-card border-l border-border shadow-elevated z-30 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Collaboration</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          iconName="X"
          iconSize={16}
          className="text-muted-foreground hover:text-foreground"
        />
      </div>
      {/* Tab Navigation */}
      <div className="flex border-b border-border">
        {[
          { id: 'users', label: 'Users', icon: 'Users' },
          { id: 'comments', label: 'Comments', icon: 'MessageSquare' },
          { id: 'history', label: 'History', icon: 'History' }
        ]?.map((tab) => (
          <button
            key={tab?.id}
            onClick={() => setActiveTab(tab?.id)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 text-sm font-medium transition-smooth ${
              activeTab === tab?.id
                ? 'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon name={tab?.icon} size={14} />
            <span>{tab?.label}</span>
          </button>
        ))}
      </div>
      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'users' && (
          <div className="p-4 space-y-4">
            <div className="text-sm font-medium text-foreground">Active Users ({activeUsers?.length})</div>
            {activeUsers?.map((user) => (
              <div key={user?.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted transition-smooth">
                <div className="relative">
                  <img
                    src={user?.avatar}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${
                    user?.status === 'online' ? 'bg-success' : 'bg-warning'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{user?.name}</div>
                  <div className="text-xs text-muted-foreground">{user?.role}</div>
                  {user?.currentCell && (
                    <div className="text-xs text-primary">Editing {user?.currentCell}</div>
                  )}
                </div>
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: user?.color }}
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="p-4 space-y-4">
            <div className="text-sm font-medium text-foreground">Comments ({comments?.length})</div>
            {comments?.map((comment) => (
              <div key={comment?.id} className={`p-3 rounded-lg border transition-smooth ${
                comment?.resolved ? 'border-success/20 bg-success/5' : 'border-border bg-card'
              }`}>
                <div className="flex items-start space-x-3">
                  <img
                    src={comment?.avatar}
                    alt={comment?.user}
                    className="w-6 h-6 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-foreground">{comment?.user}</span>
                      <span className="text-xs text-primary font-mono">{comment?.cell}</span>
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(comment?.timestamp)}</span>
                    </div>
                    <p className="text-sm text-foreground mb-2">{comment?.comment}</p>
                    {!comment?.resolved && (
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => handleResolveComment(comment?.id)}
                        iconName="Check"
                        iconPosition="left"
                        iconSize={12}
                      >
                        Resolve
                      </Button>
                    )}
                    {comment?.resolved && (
                      <div className="flex items-center space-x-1 text-success">
                        <Icon name="CheckCircle" size={12} />
                        <span className="text-xs">Resolved</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="p-4 space-y-4">
            <div className="text-sm font-medium text-foreground">Version History</div>
            {versionHistory?.map((version) => (
              <div key={version?.id} className={`p-3 rounded-lg border transition-smooth ${
                version?.isCurrent ? 'border-primary bg-primary/5' : 'border-border bg-card'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-foreground">{version?.version}</span>
                      {version?.isCurrent && (
                        <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">{version?.label}</div>
                  </div>
                  {!version?.isCurrent && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleRevertVersion(version?.id)}
                      iconName="RotateCcw"
                      iconSize={12}
                    />
                  )}
                </div>
                <div className="text-xs text-muted-foreground mb-1">
                  {version?.user} • {formatTimeAgo(version?.timestamp)}
                </div>
                <p className="text-sm text-foreground">{version?.changes}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollaborationPanel;