import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const TaskDetailsPanel = ({ selectedMilestone, onTaskUpdate, onCommentAdd }) => {
  const [activeTab, setActiveTab] = useState('details');
  const [newComment, setNewComment] = useState('');
  const [editingTask, setEditingTask] = useState(null);

  const tabs = [
    { id: 'details', label: 'Details', icon: 'FileText' },
    { id: 'tasks', label: 'Tasks', icon: 'CheckSquare' },
    { id: 'comments', label: 'Comments', icon: 'MessageSquare' },
    { id: 'documents', label: 'Documents', icon: 'Paperclip' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success bg-success/10';
      case 'in-progress': return 'text-primary bg-primary/10';
      case 'at-risk': return 'text-warning bg-warning/10';
      case 'delayed': return 'text-error bg-error/10';
      case 'not-started': return 'text-muted-foreground bg-muted';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'text-error border-error';
      case 'high': return 'text-warning border-warning';
      case 'medium': return 'text-primary border-primary';
      case 'low': return 'text-muted-foreground border-muted-foreground';
      default: return 'text-muted-foreground border-muted-foreground';
    }
  };

  const handleTaskToggle = (taskId) => {
    if (selectedMilestone && onTaskUpdate) {
      const task = selectedMilestone?.tasks?.find(t => t?.id === taskId);
      onTaskUpdate(taskId, { completed: !task?.completed });
    }
  };

  const handleCommentSubmit = () => {
    if (newComment?.trim() && onCommentAdd) {
      onCommentAdd({
        id: Date.now()?.toString(),
        text: newComment,
        author: 'Current User',
        timestamp: new Date()?.toISOString(),
        avatar: 'https://randomuser.me/api/portraits/men/1.jpg'
      });
      setNewComment('');
    }
  };

  const renderDetailsTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-foreground mb-3">Milestone Information</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedMilestone?.status)}`}>
              {selectedMilestone?.status?.replace('-', ' ')}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Priority:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(selectedMilestone?.priority)}`}>
              {selectedMilestone?.priority}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Owner:</span>
            <span className="text-sm font-medium text-foreground">{selectedMilestone?.owner}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Start Date:</span>
            <span className="text-sm font-medium text-foreground">{selectedMilestone?.startDate}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Due Date:</span>
            <span className="text-sm font-medium text-foreground">{selectedMilestone?.endDate}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Progress:</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 bg-muted rounded-full h-2">
                <div 
                  className="bg-primary rounded-full h-2 transition-all duration-300"
                  style={{ width: `${selectedMilestone?.progress}%` }}
                />
              </div>
              <span className="text-sm font-medium text-foreground">{selectedMilestone?.progress}%</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-foreground mb-3">Description</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {selectedMilestone?.description}
        </p>
      </div>

      {selectedMilestone?.dependencies && selectedMilestone?.dependencies?.length > 0 && (
        <div>
          <h3 className="font-semibold text-foreground mb-3">Dependencies</h3>
          <div className="space-y-2">
            {selectedMilestone?.dependencies?.map((dep, idx) => (
              <div key={idx} className="flex items-center space-x-2 p-2 bg-muted/30 rounded">
                <Icon name="ArrowRight" size={14} className="text-muted-foreground" />
                <span className="text-sm text-foreground">{dep?.title}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(dep?.status)}`}>
                  {dep?.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex space-x-2">
        <Button variant="default" size="sm" iconName="Edit" iconSize={14}>
          Edit Milestone
        </Button>
        <Button variant="outline" size="sm" iconName="Calendar" iconSize={14}>
          Reschedule
        </Button>
      </div>
    </div>
  );

  const renderTasksTab = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Tasks</h3>
        <Button variant="outline" size="sm" iconName="Plus" iconSize={14}>
          Add Task
        </Button>
      </div>

      <div className="space-y-2">
        {selectedMilestone?.tasks?.map((task) => (
          <div key={task?.id} className="flex items-start space-x-3 p-3 border border-border rounded hover:bg-muted/30 transition-smooth">
            <button
              onClick={() => handleTaskToggle(task?.id)}
              className={`mt-0.5 ${task?.completed ? 'text-success' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Icon name={task?.completed ? "CheckCircle2" : "Circle"} size={16} />
            </button>
            
            <div className="flex-1 min-w-0">
              <div className={`text-sm font-medium ${task?.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                {task?.title}
              </div>
              {task?.description && (
                <div className="text-xs text-muted-foreground mt-1">
                  {task?.description}
                </div>
              )}
              <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                {task?.assignee && (
                  <div className="flex items-center space-x-1">
                    <Icon name="User" size={12} />
                    <span>{task?.assignee}</span>
                  </div>
                )}
                {task?.dueDate && (
                  <div className="flex items-center space-x-1">
                    <Icon name="Calendar" size={12} />
                    <span>{task?.dueDate}</span>
                  </div>
                )}
                {task?.priority && (
                  <span className={`px-1.5 py-0.5 rounded text-xs ${getPriorityColor(task?.priority)}`}>
                    {task?.priority}
                  </span>
                )}
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              iconName="MoreVertical"
              iconSize={14}
              className="text-muted-foreground hover:text-foreground"
            />
          </div>
        ))}
      </div>
    </div>
  );

  const renderCommentsTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-foreground mb-3">Comments</h3>
        
        <div className="space-y-3 mb-4">
          <Input
            type="text"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e?.target?.value)}
            className="mb-2"
          />
          <Button
            variant="default"
            size="sm"
            onClick={handleCommentSubmit}
            disabled={!newComment?.trim()}
            iconName="Send"
            iconSize={14}
          >
            Post Comment
          </Button>
        </div>

        <div className="space-y-3">
          {selectedMilestone?.commentHistory?.map((comment) => (
            <div key={comment?.id} className="flex space-x-3 p-3 bg-muted/30 rounded">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-medium">
                {comment?.author?.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-foreground">{comment?.author}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(comment.timestamp)?.toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{comment?.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDocumentsTab = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Documents</h3>
        <Button variant="outline" size="sm" iconName="Upload" iconSize={14}>
          Upload
        </Button>
      </div>

      <div className="space-y-2">
        {selectedMilestone?.documents?.map((doc) => (
          <div key={doc?.id} className="flex items-center space-x-3 p-3 border border-border rounded hover:bg-muted/30 transition-smooth">
            <Icon name="FileText" size={16} className="text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-foreground truncate">{doc?.name}</div>
              <div className="text-xs text-muted-foreground">
                {doc?.size} • Uploaded {doc?.uploadDate}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              iconName="Download"
              iconSize={14}
              className="text-muted-foreground hover:text-foreground"
            />
          </div>
        ))}
      </div>
    </div>
  );

  if (!selectedMilestone) {
    return (
      <div className="h-full bg-card border-l border-border flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <Icon name="Calendar" size={48} className="mx-auto mb-4 opacity-50" />
          <p>Select a milestone to view details</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-card border-l border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-start space-x-3 mb-4">
          <Icon name={selectedMilestone?.icon} size={20} className={getPriorityColor(selectedMilestone?.priority)} />
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-foreground leading-tight">{selectedMilestone?.title}</h2>
            <p className="text-sm text-muted-foreground">{selectedMilestone?.phase}</p>
          </div>
        </div>

        <div className="flex space-x-1 border-b border-border">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium transition-smooth ${
                activeTab === tab?.id
                  ? 'text-primary border-b-2 border-primary' :'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon name={tab?.icon} size={14} />
              <span>{tab?.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'details' && renderDetailsTab()}
        {activeTab === 'tasks' && renderTasksTab()}
        {activeTab === 'comments' && renderCommentsTab()}
        {activeTab === 'documents' && renderDocumentsTab()}
      </div>
    </div>
  );
};

export default TaskDetailsPanel;