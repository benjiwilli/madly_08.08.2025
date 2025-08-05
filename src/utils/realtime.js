/**
 * Real-time Collaboration System
 * Provides live editing, user presence, and real-time notifications
 */

import { supabase } from './supabase.js';

class RealtimeCollaboration {
  constructor() {
    this.supabase = supabase;
    this.channels = new Map();
    this.presence = new Map();
    this.callbacks = new Map();
    this.isConnected = false;
  }

  /**
   * Initialize real-time connection
   */
  async initialize() {
    try {
      // Check if we have a real Supabase client with real-time capabilities
      if (!this.supabase.realtime) {
        if (import.meta.env?.DEV) {
          console.log('Real-time collaboration disabled in demo mode');
        }
        return false;
      }

      // Enable real-time subscriptions
      const session = await this.supabase.auth.getSession();
      await this.supabase.realtime.setAuth(
        session?.data?.session?.access_token
      );
      
      this.isConnected = true;
      if (import.meta.env?.DEV) {
        console.log('Real-time collaboration initialized');
      }
      
      // Set up presence tracking
      this.setupPresence();
      
      return true;
    } catch (error) {
      console.error('Failed to initialize real-time collaboration:', error);
      return false;
    }
  }

  /**
   * Set up user presence tracking
   */
  setupPresence() {
    if (!this.supabase.channel) {
      return; // Skip if in demo mode
    }

    const presenceChannel = this.supabase.channel('presence');
    
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        this.presence = new Map(Object.entries(state));
        this.notifyPresenceUpdate();
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', newPresences);
        this.notifyUserJoined(newPresences[0]);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', leftPresences);
        this.notifyUserLeft(leftPresences[0]);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const session = await this.supabase.auth.getSession();
          const user = session?.data?.session?.user;
          await presenceChannel.track({
            user_id: user?.id,
            user_name: user?.email,
            online_at: new Date().toISOString(),
          });
        }
      });
  }

  /**
   * Join a collaborative document/workspace
   */
  joinWorkspace(workspaceId, userId, userName) {
    if (!this.supabase.channel) {
      return null; // Skip if in demo mode
    }

    const channelKey = `workspace:${workspaceId}`;
    
    if (this.channels.has(channelKey)) {
      return this.channels.get(channelKey);
    }

    const channel = this.supabase.channel(channelKey);
    
    // Set up document editing
    channel
      .on('broadcast', { event: 'document-edit' }, (payload) => {
        this.handleDocumentEdit(payload);
      })
      .on('broadcast', { event: 'cursor-move' }, (payload) => {
        this.handleCursorMove(payload);
      })
      .on('broadcast', { event: 'comment-add' }, (payload) => {
        this.handleCommentAdd(payload);
      })
      .on('broadcast', { event: 'user-typing' }, (payload) => {
        this.handleUserTyping(payload);
      })
      .subscribe();

    this.channels.set(channelKey, channel);
    return channel;
  }

  /**
   * Leave a collaborative workspace
   */
  leaveWorkspace(workspaceId) {
    const channelKey = `workspace:${workspaceId}`;
    const channel = this.channels.get(channelKey);
    
    if (channel) {
      channel.unsubscribe();
      this.channels.delete(channelKey);
    }
  }

  /**
   * Send document edit to collaborators
   */
  async sendDocumentEdit(workspaceId, editData) {
    const channel = this.channels.get(`workspace:${workspaceId}`);
    
    if (channel) {
      await channel.send({
        type: 'broadcast',
        event: 'document-edit',
        payload: {
          ...editData,
          userId: this.supabase.auth.user()?.id,
          timestamp: new Date().toISOString(),
        },
      });

      // Create notifications for other collaborators
      this.notifyDocumentEdit(workspaceId, editData);
    }
  }

  /**
   * Create notifications for document edits
   */
  async notifyDocumentEdit(workspaceId, editData) {
    try {
      const currentUser = this.supabase.auth.user();
      if (!currentUser) return;

      // Get all active collaborators in this workspace
      const collaborators = Array.from(this.presence.values())
        .filter(user => user.user_id !== currentUser.id);

      // Create notifications for each collaborator
      for (const collaborator of collaborators) {
        await this.supabase.rpc('create_notification', {
          p_recipient_id: collaborator.user_id,
          p_sender_id: currentUser.id,
          p_type: 'edit',
          p_title: 'Document Updated',
          p_message: `${currentUser.email} made changes in ${editData.cellKey || 'the document'}`,
          p_document_id: workspaceId,
          p_document_type: 'financial_model',
          p_priority: 'normal'
        });
      }
    } catch (error) {
      console.error('Error creating edit notifications:', error);
    }
  }

  /**
   * Send cursor position to collaborators
   */
  async sendCursorMove(workspaceId, position) {
    const channel = this.channels.get(`workspace:${workspaceId}`);
    
    if (channel) {
      await channel.send({
        type: 'broadcast',
        event: 'cursor-move',
        payload: {
          position,
          userId: this.supabase.auth.user()?.id,
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Add comment to document
   */
  async addComment(workspaceId, comment) {
    const channel = this.channels.get(`workspace:${workspaceId}`);
    
    if (channel) {
      await channel.send({
        type: 'broadcast',
        event: 'comment-add',
        payload: {
          comment,
          userId: this.supabase.auth.user()?.id,
          userName: this.supabase.auth.user()?.email,
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Send typing indicator
   */
  async sendTypingIndicator(workspaceId, isTyping) {
    const channel = this.channels.get(`workspace:${workspaceId}`);
    
    if (channel) {
      await channel.send({
        type: 'broadcast',
        event: 'user-typing',
        payload: {
          isTyping,
          userId: this.supabase.auth.user()?.id,
          userName: this.supabase.auth.user()?.email,
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Handle document edit from other users
   */
  handleDocumentEdit(payload) {
    const callbacks = this.callbacks.get('document-edit') || [];
    callbacks.forEach(callback => callback(payload));
  }

  /**
   * Handle cursor movement from other users
   */
  handleCursorMove(payload) {
    const callbacks = this.callbacks.get('cursor-move') || [];
    callbacks.forEach(callback => callback(payload));
  }

  /**
   * Handle comment addition from other users
   */
  handleCommentAdd(payload) {
    const callbacks = this.callbacks.get('comment-add') || [];
    callbacks.forEach(callback => callback(payload));
  }

  /**
   * Handle typing indicators from other users
   */
  handleUserTyping(payload) {
    const callbacks = this.callbacks.get('user-typing') || [];
    callbacks.forEach(callback => callback(payload));
  }

  /**
   * Register callback for real-time events
   */
  on(event, callback) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event).push(callback);
  }

  /**
   * Remove callback for real-time events
   */
  off(event, callback) {
    const callbacks = this.callbacks.get(event) || [];
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  /**
   * Notify presence updates
   */
  notifyPresenceUpdate() {
    const callbacks = this.callbacks.get('presence-update') || [];
    callbacks.forEach(callback => callback(Array.from(this.presence.values())));
  }

  /**
   * Notify when user joins
   */
  notifyUserJoined(user) {
    const callbacks = this.callbacks.get('user-joined') || [];
    callbacks.forEach(callback => callback(user));
  }

  /**
   * Notify when user leaves
   */
  notifyUserLeft(user) {
    const callbacks = this.callbacks.get('user-left') || [];
    callbacks.forEach(callback => callback(user));
  }

  /**
   * Get current online users
   */
  getOnlineUsers() {
    return Array.from(this.presence.values());
  }

  /**
   * Check if user is online
   */
  isUserOnline(userId) {
    return this.presence.has(userId);
  }

  /**
   * Disconnect from real-time
   */
  disconnect() {
    this.channels.forEach(channel => channel.unsubscribe());
    this.channels.clear();
    this.presence.clear();
    this.callbacks.clear();
    this.isConnected = false;
  }
}

// Create singleton instance
const realtimeCollaboration = new RealtimeCollaboration();

export default realtimeCollaboration;