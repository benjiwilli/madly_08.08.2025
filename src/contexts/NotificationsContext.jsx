import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const NotificationsContext = createContext();

export const NotificationsProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);

  // Fallback "local supabase" shim using in-memory store when supabase client is not present.
  // This keeps the UI functional without breaking imports.
  const hasSupabase = false;
  const localStoreKey = 'cpp-notifications-local';
  const readLocal = () => {
    try { return JSON.parse(localStorage.getItem(localStoreKey) || '[]'); } catch { return []; }
  };
  const writeLocal = (arr) => {
    try { localStorage.setItem(localStoreKey, JSON.stringify(arr)); } catch {}
  };

  // Load notifications from database
  const loadNotifications = useCallback(async () => {
    if (!user) return;

    try {
      setIsLoading(true);

      // If a real backend exists, this block would run. Fallback to local shim otherwise.
      if (hasSupabase) {
        // placeholder: real supabase fetch would go here
        setNotifications([]);
        setUnreadCount(0);
      } else {
        const all = readLocal().filter(n => n.recipient_id === user.id);
        
        // If no notifications exist, create some sample ones
        if (all.length === 0) {
          const sampleNotifications = [
            {
              id: 'sample-1',
              recipient_id: user.id,
              sender_id: 'system',
              title: 'Welcome to mad lab!',
              message: 'Your dashboard is ready. Explore the Smart Insights and Analytics features.',
              notification_type: 'system',
              priority: 'normal',
              is_read: false,
              created_at: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
              action_url: '/dashboard'
            },
            {
              id: 'sample-2',
              recipient_id: user.id,
              sender_id: 'system',
              title: 'Smart Insights Available',
              message: 'Real-time analytics insights are now active on your dashboard.',
              notification_type: 'system',
              priority: 'high',
              is_read: false,
              created_at: new Date(Date.now() - 180000).toISOString(), // 3 minutes ago
              action_url: '/dashboard'
            },
            {
              id: 'sample-3',
              recipient_id: user.id,
              sender_id: 'system',
              title: 'Dark Mode Enabled',
              message: 'You can now switch between light and dark themes in the header.',
              notification_type: 'system',
              priority: 'low',
              is_read: true,
              created_at: new Date(Date.now() - 60000).toISOString(), // 1 minute ago
              action_url: '/settings'
            }
          ];
          
          // Save sample notifications to local storage
          writeLocal(sampleNotifications);
          all.push(...sampleNotifications);
        }
        
        all.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setNotifications(all.slice(0, 50));
        setUnreadCount(all.filter(n => !n.is_read).length);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Set up "realtime" using storage event + polling (no backend required)
  useEffect(() => {
    if (!user) return;

    loadNotifications();

    const onStorage = (e) => {
      if (e.key === localStoreKey) {
        loadNotifications();
      }
    };
    window.addEventListener('storage', onStorage);

    const interval = setInterval(() => loadNotifications(), 5000);

    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(interval);
    };
  }, [user, loadNotifications]);

  // Request notification permission only when user interacts
  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      return await Notification.requestPermission();
    }
    return Notification.permission;
  }, []);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId) => {
    try {
      if (hasSupabase) {
        // placeholder for real supabase update
      } else {
        const all = readLocal();
        const idx = all.findIndex(n => n.id === notificationId);
        if (idx >= 0) {
          all[idx] = { ...all[idx], is_read: true };
          writeLocal(all);
        }
      }

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    try {
      if (hasSupabase) {
        // placeholder for real supabase update
      } else {
        const all = readLocal().map(n => n.recipient_id === user.id ? { ...n, is_read: true } : n);
        writeLocal(all);
      }

      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [user]);

  // Dismiss notification
  const dismissNotification = useCallback(async (notificationId) => {
    try {
      if (hasSupabase) {
        // placeholder for real supabase update
      } else {
        const all = readLocal().filter(n => n.id !== notificationId);
        writeLocal(all);
      }
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error('Error dismissing notification:', error);
    }
  }, []);

  // Create notification (for internal app use)
  const createNotification = useCallback(async (notificationData) => {
    try {
      const newItem = {
        id: crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        is_read: false,
        is_dismissed: false,
        created_at: new Date().toISOString(),
        ...notificationData
      };

      if (hasSupabase) {
        // placeholder for real supabase insert
      } else {
        const all = readLocal();
        all.unshift(newItem);
        writeLocal(all);
      }

      // Optimistically update local state
      setNotifications(prev => [newItem, ...prev]);
      setUnreadCount(prev => prev + 1);

      // Optional: show browser notification (only if permission already granted)
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(newItem.title, {
            body: newItem.message,
            icon: '/icon-192x192.png',
            badge: '/icon-192x192.png'
          });
        } catch (error) {
          console.warn('Browser notification failed:', error);
        }
      }

      return newItem;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }, []);

  // Utility function to create common notification types
  const notifyCollaborationEvent = useCallback(async (recipientId, eventType, details) => {
    const notificationTypes = {
      'user_joined': {
        title: 'New Collaborator',
        message: `${details.userName} joined the ${details.documentType}`,
        notification_type: 'collaboration'
      },
      'document_edited': {
        title: 'Document Updated',
        message: `${details.userName} made changes to ${details.documentName}`,
        notification_type: 'edit'
      },
      'comment_added': {
        title: 'New Comment',
        message: `${details.userName} commented on ${details.documentName}`,
        notification_type: 'comment'
      },
      'mention': {
        title: 'You were mentioned',
        message: `${details.userName} mentioned you in ${details.documentName}`,
        notification_type: 'mention',
        priority: 'high'
      }
    };

    const template = notificationTypes[eventType];
    if (!template) return;

    return await createNotification({
      recipient_id: recipientId,
      sender_id: user?.id,
      ...template,
      related_document_id: details.documentId,
      related_document_type: details.documentType,
      action_url: details.actionUrl,
      priority: template.priority || 'normal'
    });
  }, [user, createNotification]);

  const contextValue = {
    notifications,
    unreadCount,
    isLoading,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    createNotification,
    notifyCollaborationEvent,
    requestNotificationPermission
  };

  return (
    <NotificationsContext.Provider value={contextValue}>
      {children}
    </NotificationsContext.Provider>
  );
};

// Custom hook to use notifications
export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};

export default NotificationsContext;
