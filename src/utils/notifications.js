/**
 * Advanced Notification System
 * Provides real-time notifications, user preferences, and notification management
 */

import { createClient } from '@supabase/supabase-js';

class NotificationSystem {
  constructor() {
    this.supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    );
    this.notifications = [];
    this.callbacks = new Map();
    this.preferences = {};
    this.isInitialized = false;
    this.soundEnabled = true;
    this.desktopEnabled = true;
  }

  /**
   * Initialize notification system
   */
  async initialize() {
    try {
      // Load user preferences
      await this.loadPreferences();
      
      // Set up real-time notifications
      await this.setupRealtimeNotifications();
      
      // Request notification permissions
      await this.requestPermissions();
      
      this.isInitialized = true;
      if (import.meta.env?.DEV) {
    console.log('Notification system initialized');
  }
      
      return true;
    } catch (error) {
      console.error('Failed to initialize notification system:', error);
      return false;
    }
  }

  /**
   * Load user notification preferences
   */
  async loadPreferences() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (user) {
        const { data, error } = await this.supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (data) {
          this.preferences = data.notification_preferences || {};
        } else {
          // Set default preferences
          this.preferences = {
            email: true,
            push: true,
            in_app: true,
            deal_updates: true,
            milestone_completions: true,
            team_activity: true,
            system_alerts: true,
            quiet_hours: {
              enabled: false,
              start: '22:00',
              end: '08:00',
            },
          };
          
          await this.savePreferences();
        }
      }
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
    }
  }

  /**
   * Save user notification preferences
   */
  async savePreferences() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (user) {
        const { error } = await this.supabase
          .from('user_preferences')
          .upsert({
            user_id: user.id,
            notification_preferences: this.preferences,
            updated_at: new Date().toISOString(),
          });

        if (error) throw error;
      }
    } catch (error) {
      console.error('Failed to save notification preferences:', error);
    }
  }

  /**
   * Set up real-time notification subscriptions
   */
  async setupRealtimeNotifications() {
    const { data: { user } } = await this.supabase.auth.getUser();
    
    if (!user) return;

    // Subscribe to notifications table
    this.supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          this.handleNewNotification(payload.new);
        }
      )
      .subscribe();

    // Subscribe to deal updates
    this.supabase
      .channel('deal_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'deals',
        },
        (payload) => {
          this.handleDealUpdate(payload);
        }
      )
      .subscribe();
  }

  /**
   * Request notification permissions
   */
  async requestPermissions() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        this.desktopEnabled = true;
      } else {
        this.desktopEnabled = false;
        console.log('Desktop notifications not permitted');
      }
    }
  }

  /**
   * Create a new notification
   */
  async createNotification({
    type = 'info',
    title,
    message,
    userId,
    dealId = null,
    actionUrl = null,
    priority = 'normal',
    expiresAt = null,
  }) {
    try {
      const notification = {
        type,
        title,
        message,
        user_id: userId,
        deal_id: dealId,
        action_url: actionUrl,
        priority,
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
        read: false,
      };

      const { data, error } = await this.supabase
        .from('notifications')
        .insert(notification)
        .select()
        .single();

      if (error) throw error;

      // Send real-time notification
      await this.sendRealtimeNotification(data);

      // Send desktop notification if enabled
      if (this.desktopEnabled && this.preferences.push) {
        this.sendDesktopNotification(data);
      }

      // Play sound if enabled
      if (this.soundEnabled) {
        this.playNotificationSound(type);
      }

      return data;
    } catch (error) {
      console.error('Failed to create notification:', error);
      throw error;
    }
  }

  /**
   * Send real-time notification to user
   */
  async sendRealtimeNotification(notification) {
    try {
      await this.supabase.channel('user_notifications').send({
        type: 'broadcast',
        event: 'new_notification',
        payload: notification,
      });
    } catch (error) {
      console.error('Failed to send real-time notification:', error);
    }
  }

  /**
   * Send desktop notification
   */
  sendDesktopNotification(notification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const desktopNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: notification.id,
        requireInteraction: notification.priority === 'high',
        actions: notification.action_url ? [
          {
            action: 'view',
            title: 'View',
          },
          {
            action: 'dismiss',
            title: 'Dismiss',
          },
        ] : undefined,
      });

      desktopNotification.onclick = () => {
        if (notification.action_url) {
          window.open(notification.action_url, '_blank');
        }
        desktopNotification.close();
      };

      // Auto-close after 10 seconds for normal priority
      if (notification.priority === 'normal') {
        setTimeout(() => {
          desktopNotification.close();
        }, 10000);
      }
    }
  }

  /**
   * Play notification sound
   */
  playNotificationSound(type) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    const frequencies = {
      info: [800, 1000],
      success: [1000, 1200],
      warning: [600, 800],
      error: [400, 600],
    };

    const freq = frequencies[type] || frequencies.info;
    
    // Create oscillator
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(freq[0], audioContext.currentTime);
    oscillator.frequency.setValueAtTime(freq[1], audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  }

  /**
   * Handle new notification from real-time
   */
  handleNewNotification(notification) {
    // Add to local notifications array
    this.notifications.unshift(notification);
    
    // Limit to 100 notifications
    if (this.notifications.length > 100) {
      this.notifications = this.notifications.slice(0, 100);
    }

    // Notify callbacks
    const callbacks = this.callbacks.get('new_notification') || [];
    callbacks.forEach(callback => callback(notification));
  }

  /**
   * Handle deal updates
   */
  handleDealUpdate(payload) {
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    // Create notification based on deal update type
    let notification = null;
    
    switch (eventType) {
      case 'INSERT':
        notification = {
          type: 'success',
          title: 'New Deal Created',
          message: `Deal "${newRecord.name}" has been created`,
          dealId: newRecord.id,
          actionUrl: `/deals/${newRecord.id}`,
        };
        break;
        
      case 'UPDATE':
        if (newRecord.status !== oldRecord.status) {
          notification = {
            type: 'info',
            title: 'Deal Status Updated',
            message: `Deal "${newRecord.name}" status changed to ${newRecord.status}`,
            dealId: newRecord.id,
            actionUrl: `/deals/${newRecord.id}`,
          };
        }
        break;
        
      case 'DELETE':
        notification = {
          type: 'warning',
          title: 'Deal Deleted',
          message: `Deal "${oldRecord.name}" has been deleted`,
        };
        break;
    }

    if (notification && this.preferences.deal_updates) {
      this.createNotification({
        ...notification,
        userId: newRecord.created_by || oldRecord.created_by,
      });
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    try {
      const { error } = await this.supabase
        .from('notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .eq('id', notificationId);

      if (error) throw error;

      // Update local notification
      const notification = this.notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.read = true;
        notification.read_at = new Date().toISOString();
      }

      // Notify callbacks
      const callbacks = this.callbacks.get('notification_read') || [];
      callbacks.forEach(callback => callback(notificationId));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (!user) return;

      const { error } = await this.supabase
        .from('notifications')
        .update({ 
          read: true, 
          read_at: new Date().toISOString() 
        })
        .eq('user_id', user.id)
        .eq('read', false);

      if (error) throw error;

      // Update local notifications
      this.notifications.forEach(notification => {
        if (!notification.read) {
          notification.read = true;
          notification.read_at = new Date().toISOString();
        }
      });

      // Notify callbacks
      const callbacks = this.callbacks.get('all_notifications_read') || [];
      callbacks.forEach(callback => callback());
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId) {
    try {
      const { error } = await this.supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) throw error;

      // Remove from local notifications
      this.notifications = this.notifications.filter(n => n.id !== notificationId);

      // Notify callbacks
      const callbacks = this.callbacks.get('notification_deleted') || [];
      callbacks.forEach(callback => callback(notificationId));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }

  /**
   * Get user notifications
   */
  async getNotifications(limit = 50, offset = 0) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (!user) return [];

      const { data, error } = await this.supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Failed to get notifications:', error);
      return [];
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (!user) return 0;

      const { count, error } = await this.supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false);

      if (error) throw error;

      return count || 0;
    } catch (error) {
      console.error('Failed to get unread count:', error);
      return 0;
    }
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(newPreferences) {
    this.preferences = { ...this.preferences, ...newPreferences };
    await this.savePreferences();

    // Notify callbacks
    const callbacks = this.callbacks.get('preferences_updated') || [];
    callbacks.forEach(callback => callback(this.preferences));
  }

  /**
   * Register callback for notification events
   */
  on(event, callback) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event).push(callback);
  }

  /**
   * Remove callback for notification events
   */
  off(event, callback) {
    const callbacks = this.callbacks.get(event) || [];
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  /**
   * Enable/disable notification sound
   */
  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
  }

  /**
   * Enable/disable desktop notifications
   */
  setDesktopEnabled(enabled) {
    this.desktopEnabled = enabled;
  }

  /**
   * Check if in quiet hours
   */
  isInQuietHours() {
    if (!this.preferences.quiet_hours?.enabled) {
      return false;
    }

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMinute] = this.preferences.quiet_hours.start.split(':').map(Number);
    const [endHour, endMinute] = this.preferences.quiet_hours.end.split(':').map(Number);
    
    const startTime = startHour * 60 + startMinute;
    const endTime = endHour * 60 + endMinute;

    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      // Handles overnight quiet hours (e.g., 22:00 to 08:00)
      return currentTime >= startTime || currentTime <= endTime;
    }
  }

  /**
   * Clean up notification system
   */
  cleanup() {
    this.supabase.removeAllChannels();
    this.callbacks.clear();
    this.isInitialized = false;
  }
}

// Create singleton instance
const notificationSystem = new NotificationSystem();

export default notificationSystem;