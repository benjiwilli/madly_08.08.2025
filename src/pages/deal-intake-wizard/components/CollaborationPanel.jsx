import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { 
  Users, 
  UserPlus, 
  MessageSquare, 
  Share2, 
  Send,
  Video,
  Globe,
  X
} from 'lucide-react';

const CollaborationPanel = ({ collaborators, onCollaboratorsChange, dealData }) => {
  // Mock user profile since useAuth hook may be causing issues
  const userProfile = { id: 'mock-user-id', full_name: 'Test User', email: 'test@example.com' };
  const [newCollaborator, setNewCollaborator] = useState({
    email: '',
    role: 'viewer',
    permissions: []
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isTyping, setIsTyping] = useState({});
  
  const commentsEndRef = useRef(null);
  const typingTimeoutRef = useRef({});

  const roleOptions = [
    { value: 'viewer', label: 'Viewer', description: 'Can view deal information' },
    { value: 'editor', label: 'Editor', description: 'Can edit deal information' },
    { value: 'analyst', label: 'Analyst', description: 'Can perform analysis and modeling' },
    { value: 'approver', label: 'Approver', description: 'Can approve deal decisions' }
  ];

  const permissionOptions = [
    { value: 'edit_deal', label: 'Edit Deal' },
    { value: 'upload_files', label: 'Upload Files' },
    { value: 'view_analytics', label: 'View Analytics' },
    { value: 'export_data', label: 'Export Data' }
  ];

  const handleAddCollaborator = async () => {
    if (!newCollaborator.email.trim()) return;

    try {
      const collaborator = {
        id: `temp_${Date.now()}`,
        email: newCollaborator.email,
        role: newCollaborator.role,
        permissions: newCollaborator.permissions,
        full_name: newCollaborator.email.split('@')[0],
        status: 'pending'
      };

      onCollaboratorsChange([...collaborators, collaborator]);
      
      setNewCollaborator({ email: '', role: 'viewer', permissions: [] });
      setShowAddForm(false);
    } catch (error) {
      console.error('Error adding collaborator:', error);
    }
  };

  const handleRemoveCollaborator = async (collaboratorId) => {
    try {
      onCollaboratorsChange(collaborators.filter(c => c.id !== collaboratorId));
    } catch (error) {
      console.error('Error removing collaborator:', error);
    }
  };

  const sendComment = async () => {
    if (!newComment.trim()) return;

    try {
      const comment = {
        id: `temp_${Date.now()}`,
        content: newComment.trim(),
        created_at: new Date().toISOString(),
        user: {
          id: userProfile?.id || 'temp_user',
          email: userProfile?.email || 'user@example.com',
          full_name: userProfile?.full_name || 'User'
        }
      };

      setComments(prev => [...prev, comment]);
      setNewComment('');
      
      // Scroll to bottom
      setTimeout(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Error sending comment:', error);
    }
  };

  const handleTyping = (userId) => {
    setIsTyping(prev => ({ ...prev, [userId]: true }));
    
    if (typingTimeoutRef.current[userId]) {
      clearTimeout(typingTimeoutRef.current[userId]);
    }
    
    typingTimeoutRef.current[userId] = setTimeout(() => {
      setIsTyping(prev => ({ ...prev, [userId]: false }));
    }, 2000);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'online': return <div className="w-2 h-2 bg-success/50 rounded-full" />;
      case 'away': return <div className="w-2 h-2 bg-warning/50 rounded-full" />;
      case 'offline': return <div className="w-2 h-2 bg-gray-400 rounded-full" />;
      default: return <div className="w-2 h-2 bg-gray-400 rounded-full" />;
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Online Users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Team Members ({onlineUsers.length} online)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {onlineUsers.map((user) => (
              <div key={user.user_id || `user-${Math.random()}`} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium">
                      {user.user_name?.charAt(0) || user.user_email?.charAt(0)}
                    </div>
                    {getStatusIcon('online')}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{user.user_name || 'Unknown User'}</p>
                    <p className="text-xs text-muted-foreground">{user.user_email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {isTyping[user.user_id] && (
                    <span className="text-xs text-muted-foreground">typing...</span>
                  )}
                  <Badge variant="outline" className="text-xs">
                    Online
                  </Badge>
                </div>
              </div>
            ))}
            
            {onlineUsers.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No team members currently online
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Real-time Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Live Discussion
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Comments List */}
            <div className="h-64 overflow-y-auto space-y-3 border rounded-lg p-3">
              {comments.map((comment) => (
                <div key={comment.id} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium">
                    {comment.user?.full_name?.charAt(0) || comment.user?.email?.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm">
                        {comment.user?.full_name || comment.user?.email}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatTimeAgo(comment.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-foreground mt-1">{comment.content}</p>
                  </div>
                </div>
              ))}
              <div ref={commentsEndRef} />
            </div>

            {/* Comment Input */}
            <div className="flex space-x-2">
              <Input
                value={newComment}
                onChange={(e) => {
                  setNewComment(e.target.value);
                  handleTyping(userProfile?.id);
                }}
                placeholder="Type your message..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendComment();
                  }
                }}
              />
              <Button onClick={sendComment} disabled={!newComment.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Collaboration Tools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Collaboration Tools
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => {
                console.log('Starting video call...');
              }}
              className="flex items-center space-x-2"
            >
              <Video className="w-4 h-4" />
              <span>Video Call</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                console.log('Starting screen share...');
              }}
              className="flex items-center space-x-2"
            >
              <Globe className="w-4 h-4" />
              <span>Share Screen</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Collaborator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Add Team Member
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!showAddForm ? (
            <Button onClick={() => setShowAddForm(true)} variant="outline">
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Collaborator
            </Button>
          ) : (
            <div className="space-y-4">
              <Input
                type="email"
                placeholder="Email address"
                value={newCollaborator.email}
                onChange={(e) => setNewCollaborator(prev => ({ ...prev, email: e.target.value }))}
              />
              
              <Select
                value={newCollaborator.role}
                onChange={(value) => setNewCollaborator(prev => ({ ...prev, role: value }))}
                options={roleOptions}
              />
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Permissions</div>
                {permissionOptions.map(permission => (
                  <label key={permission.value} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newCollaborator.permissions.includes(permission.value)}
                      onChange={(e) => {
                        const permissions = e.target.checked
                          ? [...newCollaborator.permissions, permission.value]
                          : newCollaborator.permissions.filter(p => p !== permission.value);
                        setNewCollaborator(prev => ({ ...prev, permissions }));
                      }}
                    />
                    <span className="text-sm">{permission.label}</span>
                  </label>
                ))}
              </div>
              
              <div className="flex space-x-2">
                <Button onClick={handleAddCollaborator} disabled={!newCollaborator.email}>
                  Add Member
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Collaborators */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Current Collaborators
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {collaborators.map((collaborator) => (
              <div key={collaborator.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    {collaborator.full_name?.charAt(0) || collaborator.email?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium">{collaborator.full_name || collaborator.email}</p>
                    <p className="text-sm text-muted-foreground">{collaborator.email}</p>
                    <Badge variant="outline" className="text-xs mt-1">
                      {collaborator.role}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveCollaborator(collaborator.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            
            {collaborators.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No collaborators added yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CollaborationPanel; 