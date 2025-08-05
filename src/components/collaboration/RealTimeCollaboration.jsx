import { Users } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { 
  MessageSquare, 
  Edit3, 
  Eye, 
  Activity
} from 'lucide-react';

const RealTimeCollaboration = ({ documentId, onUserActivity }) => {
  const { user } = useAuth();
  const [activeUsers, setActiveUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const presenceRef = useRef(null);

  useEffect(() => {
    if (!documentId || !user) return;

    // Set up real-time presence
    const presenceChannel = supabase.channel(`document:${documentId}`);

    // Track user presence
    presenceRef.current = presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const presenceState = presenceChannel.presenceState();
        const users = Object.values(presenceState).flat();
        setActiveUsers(users);
        
        // Update user presence state
        const presenceMap = {};
        users.forEach(user => {
          presenceMap[user.user_id] = {
            ...user,
            lastSeen: new Date().toISOString()
          };
        });
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', newPresences);
        onUserActivity?.('join', newPresences[0]);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', leftPresences);
        onUserActivity?.('leave', leftPresences[0]);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            user_id: user.id,
            user_email: user.email,
            user_name: user.user_metadata?.full_name || user.email,
            avatar_url: user.user_metadata?.avatar_url,
            is_editing: false,
            last_activity: new Date().toISOString()
          });
        }
      });

    // Set up real-time comments
    const commentsChannel = supabase
      .channel(`comments:${documentId}`)
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'document_comments' 
        }, 
        (payload) => {
          setComments(prev => [...prev, payload.new]);
        }
      )
      .on('postgres_changes', 
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'document_comments' 
        }, 
        (payload) => {
          setComments(prev => 
            prev.map(comment => 
              comment.id === payload.new.id ? payload.new : comment
            )
          );
        }
      )
      .subscribe();

    // Load existing comments
    loadComments();

    return () => {
      presenceChannel.unsubscribe();
      commentsChannel.unsubscribe();
    };
  }, [documentId, user]);

  const loadComments = async () => {
    try {
      const { data, error } = await supabase
        .from('document_comments')
        .select('*')
        .eq('document_id', documentId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const addComment = async () => {
    if (!newComment.trim()) return;

    try {
      const { data, error } = await supabase
        .from('document_comments')
        .insert({
          document_id: documentId,
          user_id: user.id,
          user_name: user.user_metadata?.full_name || user.email,
          content: newComment.trim(),
          created_at: new Date().toISOString()
        });

      if (error) throw error;
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const updatePresence = async (updates) => {
    if (!presenceRef.current) return;

    await presenceRef.current.track({
      user_id: user.id,
      user_email: user.email,
      user_name: user.user_metadata?.full_name || user.email,
      avatar_url: user.user_metadata?.avatar_url,
      ...updates,
      last_activity: new Date().toISOString()
    });
  };



  const getActiveUserCount = () => activeUsers.length;

  const getEditingUsers = () => 
    activeUsers.filter(user => user.is_editing);

  return (
    <div className="space-y-4">
      {/* Active Users */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-sm">
            <Users className="w-4 h-4" />
            <span>Active Users ({getActiveUserCount()})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {activeUsers.map((activeUser, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Avatar className="w-6 h-6">
                  <AvatarImage src={activeUser.avatar_url} />
                  <AvatarFallback>
                    {activeUser.user_name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-gray-600">
                  {activeUser.user_name}
                </span>
                {activeUser.is_editing && (
                  <Badge variant="secondary" className="text-xs">
                    <Edit3 className="w-3 h-3 mr-1" />
                    Editing
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comments */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-sm">
            <MessageSquare className="w-4 h-4" />
            <span>Comments ({comments.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Comments List */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {comments.map((comment) => (
              <div key={comment.id} className="flex space-x-3">
                <Avatar className="w-6 h-6">
                  <AvatarFallback>
                    {comment.user_name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium">
                      {comment.user_name}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mt-1">
                    {comment.content}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Add Comment */}
          <div className="flex space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && addComment()}
            />
            <Button 
              onClick={addComment}
              disabled={!newComment.trim()}
              size="sm"
            >
              Send
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-sm">
            <Activity className="w-4 h-4" />
            <span>Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {getEditingUsers().length > 0 && (
              <div className="flex items-center space-x-2 text-xs text-orange-600">
                <Edit3 className="w-3 h-3" />
                <span>{getEditingUsers().length} user(s) currently editing</span>
              </div>
            )}
            <div className="flex items-center space-x-2 text-xs text-gray-600">
              <Eye className="w-3 h-3" />
              <span>{getActiveUserCount()} user(s) viewing this document</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RealTimeCollaboration;