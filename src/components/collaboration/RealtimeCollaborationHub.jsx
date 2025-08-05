/**
 * Enhanced Real-time Collaboration Hub
 * Comprehensive collaboration system for deal teams with live editing, presence, and AI assistance
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  MessageSquare,
  Video,
  Share2,
  Bell,
  Edit3,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Phone,
  PhoneOff,
  Monitor,
  FileText,
  Zap,
  Brain,
  Target,
  TrendingUp,
  Activity
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import realtimeCollaboration from '../../utils/realtime';

const RealtimeCollaborationHub = ({ workspaceId, dealId, userId, userName }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [activeUsers, setActiveUsers] = useState([]);
  const [recentEdits, setRecentEdits] = useState([]);
  const [comments, setComments] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [isVideoCall, setIsVideoCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [collaborationScore, setCollaborationScore] = useState(8.5);
  const [isTyping, setIsTyping] = useState(false);
  
  const commentInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Initialize real-time collaboration
    const initializeCollaboration = async () => {
      const connected = await realtimeCollaboration.initialize();
      setIsConnected(connected);
      
      if (connected && workspaceId) {
        // Join the workspace
        realtimeCollaboration.joinWorkspace(workspaceId, userId, userName);
        
        // Set up event listeners
        realtimeCollaboration.on('presence-update', handlePresenceUpdate);
        realtimeCollaboration.on('document-edit', handleDocumentEdit);
        realtimeCollaboration.on('comment-add', handleCommentAdd);
        realtimeCollaboration.on('user-typing', handleUserTyping);
        realtimeCollaboration.on('user-joined', handleUserJoined);
        realtimeCollaboration.on('user-left', handleUserLeft);
        
        // Generate initial AI suggestions
        generateAISuggestions();
      }
    };

    initializeCollaboration();

    return () => {
      if (workspaceId) {
        realtimeCollaboration.leaveWorkspace(workspaceId);
      }
    };
  }, [workspaceId, userId, userName]);

  const handlePresenceUpdate = (users) => {
    setActiveUsers(users.filter(user => user.user_id !== userId));
  };

  const handleDocumentEdit = (payload) => {
    setRecentEdits(prev => [{
      id: Date.now(),
      user: payload.userName || 'Unknown User',
      action: payload.action || 'edited document',
      timestamp: new Date(payload.timestamp),
      details: payload.details || payload.cellKey || 'document'
    }, ...prev.slice(0, 9)]);

    // Update collaboration score based on edit activity
    updateCollaborationScore();
  };

  const handleCommentAdd = (payload) => {
    setComments(prev => [{
      id: payload.comment.id || Date.now(),
      user: payload.userName,
      text: payload.comment.text,
      timestamp: new Date(payload.timestamp),
      mentions: payload.comment.mentions || []
    }, ...prev]);
  };

  const handleUserTyping = (payload) => {
    if (payload.userId !== userId) {
      if (payload.isTyping) {
        setTypingUsers(prev => new Set([...prev, payload.userName]));
        setTimeout(() => {
          setTypingUsers(prev => {
            const newSet = new Set(prev);
            newSet.delete(payload.userName);
            return newSet;
          });
        }, 3000);
      } else {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(payload.userName);
          return newSet;
        });
      }
    }
  };

  const handleUserJoined = (user) => {
    // Show notification
    console.log(`${user.user_name} joined the collaboration`);
  };

  const handleUserLeft = (user) => {
    // Show notification
    console.log(`${user.user_name} left the collaboration`);
  };

  const updateCollaborationScore = () => {
    // Simple algorithm to update collaboration score based on activity
    const activityBonus = Math.min(recentEdits.length * 0.1, 1);
    const teamSizeBonus = Math.min(activeUsers.length * 0.2, 1);
    const newScore = Math.min(8.5 + activityBonus + teamSizeBonus, 10);
    setCollaborationScore(newScore);
  };

  const generateAISuggestions = () => {
    // Simulate AI-powered collaboration suggestions
    const suggestions = [
      {
        id: 1,
        type: 'workflow',
        title: 'Optimize Team Workflow',
        description: 'Consider assigning specific sections to team members to reduce editing conflicts',
        priority: 'medium',
        action: 'Assign Sections'
      },
      {
        id: 2,
        type: 'timing',
        title: 'Schedule Sync Meeting',
        description: 'High activity detected. A quick sync meeting could align the team',
        priority: 'high',
        action: 'Start Video Call'
      },
      {
        id: 3,
        type: 'review',
        title: 'Review Cycle Due',
        description: 'Financial model needs review before the next IC meeting',
        priority: 'high',
        action: 'Request Review'
      }
    ];
    setAiSuggestions(suggestions);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !workspaceId) return;

    const comment = {
      id: Date.now(),
      text: newComment,
      mentions: extractMentions(newComment)
    };

    await realtimeCollaboration.addComment(workspaceId, comment);
    setNewComment('');
    
    // Stop typing indicator
    handleTypingStop();
  };

  const handleCommentInputChange = (e) => {
    setNewComment(e.target.value);
    handleTypingStart();
  };

  const handleTypingStart = () => {
    if (!isTyping && workspaceId) {
      setIsTyping(true);
      realtimeCollaboration.sendTypingIndicator(workspaceId, true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(handleTypingStop, 2000);
  };

  const handleTypingStop = () => {
    if (isTyping && workspaceId) {
      setIsTyping(false);
      realtimeCollaboration.sendTypingIndicator(workspaceId, false);
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };

  const extractMentions = (text) => {
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    return mentions;
  };

  const startVideoCall = () => {
    setIsVideoCall(true);
    // In a real implementation, this would initialize WebRTC connection
  };

  const endVideoCall = () => {
    setIsVideoCall(false);
    setIsMuted(false);
    setIsCameraOff(false);
    setIsScreenSharing(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    setIsCameraOff(!isCameraOff);
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-orange-100 text-orange-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSuggestionIcon = (type) => {
    switch (type) {
      case 'workflow': return <Target className="w-4 h-4" />;
      case 'timing': return <Clock className="w-4 h-4" />;
      case 'review': return <CheckCircle className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Status & Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span>Real-time Collaboration</span>
              <Badge variant="outline">{activeUsers.length} active</Badge>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={isVideoCall ? 'primary' : 'outline'}
                size="sm"
                onClick={isVideoCall ? endVideoCall : startVideoCall}
              >
                {isVideoCall ? <PhoneOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Collaboration Score */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Collaboration Score</div>
                <div className="text-lg font-semibold">{collaborationScore.toFixed(1)}/10</div>
              </div>
            </div>

            {/* Active Edits */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Edit3 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Recent Edits</div>
                <div className="text-lg font-semibold">{recentEdits.length}</div>
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">AI Suggestions</div>
                <div className="text-lg font-semibold">{aiSuggestions.length}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Users & Presence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Active Team Members ({activeUsers.length + 1})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Current User */}
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {userName?.charAt(0)?.toUpperCase() || 'Y'}
                  </div>
                  <div>
                    <div className="font-medium">{userName || 'You'}</div>
                    <div className="text-sm text-gray-600">Deal Lead (You)</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-green-600">Active</span>
                </div>
              </div>

              {/* Other Active Users */}
              {activeUsers.map((user, index) => (
                <div key={user.user_id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {user.user_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div className="font-medium">{user.user_name || 'Team Member'}</div>
                      <div className="text-sm text-gray-600">Financial Analyst</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm text-green-600">Active</span>
                    {typingUsers.has(user.user_name) && (
                      <Badge variant="outline" className="text-xs">
                        typing...
                      </Badge>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing Indicators */}
              {typingUsers.size > 0 && (
                <div className="text-sm text-gray-500 italic">
                  {Array.from(typingUsers).join(', ')} {typingUsers.size === 1 ? 'is' : 'are'} typing...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* AI-Powered Suggestions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Brain className="w-5 h-5 mr-2" />
              AI Collaboration Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {aiSuggestions.map((suggestion) => (
                <div key={suggestion.id} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getSuggestionIcon(suggestion.type)}
                      <div className="font-medium text-sm">{suggestion.title}</div>
                    </div>
                    <Badge className={getPriorityColor(suggestion.priority)}>
                      {suggestion.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                  <Button size="sm" variant="outline" className="text-xs">
                    <Zap className="w-3 h-3 mr-1" />
                    {suggestion.action}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Video Call Interface */}
      {isVideoCall && (
        <Card className="border-blue-500 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Video className="w-5 h-5 mr-2 text-blue-600" />
                <span>Team Video Call</span>
                <Badge variant="outline" className="ml-2">Live</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant={isMuted ? 'primary' : 'outline'}
                  size="sm"
                  onClick={toggleMute}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </Button>
                <Button
                  variant={isCameraOff ? 'primary' : 'outline'}
                  size="sm"
                  onClick={toggleCamera}
                >
                  {isCameraOff ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                </Button>
                <Button
                  variant={isScreenSharing ? 'primary' : 'outline'}
                  size="sm"
                  onClick={toggleScreenShare}
                >
                  <Monitor className="w-4 h-4" />
                </Button>
                <Button variant="destructive" size="sm" onClick={endVideoCall}>
                  <PhoneOff className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 min-h-[200px]">
              {/* Video thumbnails would go here */}
              <div className="bg-gray-800 rounded-lg flex items-center justify-center text-white">
                <div className="text-center">
                  <Camera className="w-8 h-8 mx-auto mb-2" />
                  <div>You</div>
                </div>
              </div>
              {activeUsers.slice(0, 5).map((user, index) => (
                <div key={user.user_id || index} className="bg-gray-800 rounded-lg flex items-center justify-center text-white">
                  <div className="text-center">
                    <Camera className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-sm">{user.user_name}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Live Activity Feed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recentEdits.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <Edit3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No recent activity</p>
                </div>
              ) : (
                recentEdits.map((edit) => (
                  <div key={edit.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Edit3 className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm">
                        <span className="font-medium">{edit.user}</span> {edit.action}
                        {edit.details && (
                          <span className="text-gray-600"> in {edit.details}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {edit.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Comments & Discussion */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="w-5 h-5 mr-2" />
              Team Discussion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Comments List */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium">
                      {comment.user?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm">
                        <span className="font-medium">{comment.user}</span>
                        <span className="text-gray-500 ml-2">
                          {comment.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-sm text-gray-700 mt-1">{comment.text}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Comment Input */}
              <form onSubmit={handleCommentSubmit} className="flex space-x-2">
                <input
                  ref={commentInputRef}
                  type="text"
                  value={newComment}
                  onChange={handleCommentInputChange}
                  onBlur={handleTypingStop}
                  placeholder="Add a comment... (use @name to mention)"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
                <Button type="submit" size="sm" disabled={!newComment.trim()}>
                  <MessageSquare className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RealtimeCollaborationHub;