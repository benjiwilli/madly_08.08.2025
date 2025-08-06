import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';


const CollaborationPanel = ({ dealId }) => {
  const [newComment, setNewComment] = useState('');
  const [activeTab, setActiveTab] = useState('comments');

  const comments = [
    {
      id: 1,
      author: "Sarah Chen",
      role: "VP, Deal Execution",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
      content: `Revenue projections look conservative based on comparable deals in the Southeast market. Consider adjusting growth assumptions for Year 2-3.`,
      timestamp: new Date(Date.now() - 3600000),
      dealSection: "Financial Model",
      priority: "high"
    },
    {
      id: 2,
      author: "Michael Rodriguez",
      role: "Managing Partner",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
      content: `Integration timeline seems aggressive. We should factor in additional 3-6 months for system consolidation based on our experience with similar clinic acquisitions.`,
      timestamp: new Date(Date.now() - 7200000),
      dealSection: "Integration Plan",
      priority: "medium"
    },
    {
      id: 3,
      author: "Jennifer Park",
      role: "Financial Analyst",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
      content: `Updated WACC calculation to reflect current market conditions. New rate: 12.5% (previously 11.8%). This impacts IRR by approximately -1.2%.`,
      timestamp: new Date(Date.now() - 10800000),
      dealSection: "Valuation Model",
      priority: "high"
    },
    {
      id: 4,
      author: "David Kim",
      role: "Integration Lead",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
      content: `Completed site visit to primary location. Staff retention risk is higher than initially assessed. Recommend increasing retention bonuses in the model.`,
      timestamp: new Date(Date.now() - 14400000),
      dealSection: "Due Diligence",
      priority: "medium"
    }
  ];

  const annotations = [
    {
      id: 1,
      author: "Sarah Chen",
      section: "Revenue Projections",
      field: "Year 2 Growth Rate",
      originalValue: "15%",
      suggestedValue: "18%",
      rationale: "Market analysis shows stronger growth potential in this geography",
      status: "pending",
      timestamp: new Date(Date.now() - 1800000)
    },
    {
      id: 2,
      author: "Michael Rodriguez",
      section: "Integration Costs",
      field: "System Integration",
      originalValue: "$250K",
      suggestedValue: "$400K",
      rationale: "Based on recent similar deals, costs typically run 60% higher",
      status: "approved",
      timestamp: new Date(Date.now() - 3600000)
    },
    {
      id: 3,
      author: "Jennifer Park",
      section: "Exit Assumptions",
      field: "Exit Multiple",
      originalValue: "8.5x",
      suggestedValue: "8.0x",
      rationale: "Conservative approach given market volatility",
      status: "under_review",
      timestamp: new Date(Date.now() - 5400000)
    }
  ];

  const handleAddComment = () => {
    if (newComment?.trim()) {
      console.log('Adding comment:', newComment);
      setNewComment('');
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ago`;
    } else {
      return `${minutes}m ago`;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-success/10 text-success border-success/20';
      case 'pending': return 'bg-warning/10 text-warning border-warning/20';
      case 'under_review': return 'bg-primary/5 text-primary border-primary/20';
      case 'rejected': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Team Collaboration</h3>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('comments')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-smooth ${
                activeTab === 'comments' ?'bg-primary text-primary-foreground' :'text-muted-foreground hover:text-foreground'
              }`}
            >
              Comments ({comments?.length})
            </button>
            
            <button
              onClick={() => setActiveTab('annotations')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-smooth ${
                activeTab === 'annotations' ?'bg-primary text-primary-foreground' :'text-muted-foreground hover:text-foreground'
              }`}
            >
              Annotations ({annotations?.length})
            </button>
          </div>
        </div>
      </div>
      <div className="p-4">
        {activeTab === 'comments' && (
          <div className="space-y-4">
            {/* Add Comment */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-foreground text-sm font-medium">JD</span>
                </div>
                
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e?.target?.value)}
                    placeholder="Add a comment or question about this deal..."
                    className="w-full p-3 border border-border rounded-md text-sm resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                  />
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <Icon name="AtSign" size={14} />
                      <span>Mention team members with @</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewComment('')}
                        disabled={!newComment?.trim()}
                      >
                        Cancel
                      </Button>
                      
                      <Button
                        variant="default"
                        size="sm"
                        onClick={handleAddComment}
                        disabled={!newComment?.trim()}
                      >
                        Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comments List */}
            <div className="space-y-4">
              {comments?.map((comment) => (
                <div key={comment?.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <img
                      src={comment?.avatar}
                      alt={comment?.author}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-medium text-foreground">{comment?.author}</span>
                        <span className="text-xs text-muted-foreground">{comment?.role}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{formatTimeAgo(comment?.timestamp)}</span>
                        
                        {comment?.priority && (
                          <>
                            <span className="text-xs text-muted-foreground">•</span>
                            <Icon 
                              name="Flag" 
                              size={12} 
                              className={getPriorityColor(comment?.priority)}
                            />
                          </>
                        )}
                      </div>
                      
                      <p className="text-sm text-foreground mb-2">{comment?.content}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs px-2 py-1 bg-muted rounded text-muted-foreground">
                            {comment?.dealSection}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <button className="text-muted-foreground hover:text-foreground transition-smooth">
                            <Icon name="ThumbsUp" size={14} />
                          </button>
                          <button className="text-muted-foreground hover:text-foreground transition-smooth">
                            <Icon name="MessageCircle" size={14} />
                          </button>
                          <button className="text-muted-foreground hover:text-foreground transition-smooth">
                            <Icon name="MoreHorizontal" size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'annotations' && (
          <div className="space-y-4">
            {annotations?.map((annotation) => (
              <div key={annotation?.id} className="border border-border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Icon name="Edit3" size={16} className="text-primary" />
                    <span className="font-medium text-foreground">{annotation?.section}</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{annotation?.field}</span>
                  </div>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(annotation?.status)}`}>
                    {annotation?.status?.replace('_', ' ')?.toUpperCase()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <span className="text-xs text-muted-foreground">Original Value</span>
                    <div className="text-sm font-medium text-foreground">{annotation?.originalValue}</div>
                  </div>
                  
                  <div>
                    <span className="text-xs text-muted-foreground">Suggested Value</span>
                    <div className="text-sm font-medium text-primary">{annotation?.suggestedValue}</div>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">{annotation?.rationale}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <span>{annotation?.author}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(annotation?.timestamp)}</span>
                  </div>
                  
                  {annotation?.status === 'pending' && (
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        Reject
                      </Button>
                      <Button variant="default" size="sm">
                        Approve
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollaborationPanel;