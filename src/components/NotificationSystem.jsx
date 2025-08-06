import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info, Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

/**
 * Fintech-grade Notification System
 * Supports security alerts, compliance notifications, and user feedback
 * Follows WCAG accessibility guidelines and supports screen readers
 */

const NotificationContext = createContext();

// Notification types with security implications
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
  SECURITY: 'security',
  COMPLIANCE: 'compliance',
  LOADING: 'loading'
};

// Security levels for sensitive operations
export const SECURITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification = {
      id,
      timestamp: new Date(),
      autoHide: true,
      duration: 5000,
      persistent: false,
      ...notification
    };

    // Security and compliance notifications should be persistent
    if (notification.type === NOTIFICATION_TYPES.SECURITY || 
        notification.type === NOTIFICATION_TYPES.COMPLIANCE ||
        notification.securityLevel === SECURITY_LEVELS.CRITICAL) {
      newNotification.persistent = true;
      newNotification.autoHide = false;
    }

    setNotifications(prev => [...prev, newNotification]);

    // Auto-hide non-persistent notifications
    if (newNotification.autoHide && !newNotification.persistent) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }, newNotification.duration);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateNotification = useCallback((id, updates) => {
    setNotifications(prev => prev.map(notification => 
      notification.id === id ? { ...notification, ...updates } : notification
    ));
  }, []);

  // Helper methods for common fintech notifications
  const showSuccess = useCallback((message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.SUCCESS,
      title: 'Success',
      message,
      ...options
    });
  }, [addNotification]);

  const showError = useCallback((message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.ERROR,
      title: 'Error',
      message,
      persistent: true,
      autoHide: false,
      ...options
    });
  }, [addNotification]);

  const showSecurityAlert = useCallback((message, securityLevel = SECURITY_LEVELS.MEDIUM, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.SECURITY,
      title: 'Security Alert',
      message,
      securityLevel,
      persistent: true,
      autoHide: false,
      requiresAcknowledgment: securityLevel === SECURITY_LEVELS.CRITICAL,
      ...options
    });
  }, [addNotification]);

  const showComplianceNotification = useCallback((message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.COMPLIANCE,
      title: 'Compliance Notice',
      message,
      persistent: true,
      autoHide: false,
      ...options
    });
  }, [addNotification]);

  const showLoading = useCallback((message, options = {}) => {
    return addNotification({
      type: NOTIFICATION_TYPES.LOADING,
      title: 'Processing',
      message,
      persistent: true,
      autoHide: false,
      showSpinner: true,
      ...options
    });
  }, [addNotification]);

  const value = {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    updateNotification,
    showSuccess,
    showError,
    showSecurityAlert,
    showComplianceNotification,
    showLoading
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationContainer />
    </NotificationContext.Provider>
  );
}

function NotificationContainer() {
  const { notifications, removeNotification, updateNotification } = useContext(NotificationContext);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-md">
      {notifications.map(notification => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onClose={() => removeNotification(notification.id)}
          onAcknowledge={
            notification.requiresAcknowledgment 
              ? () => updateNotification(notification.id, { acknowledged: true })
              : undefined
          }
        />
      ))}
    </div>
  );
}

function NotificationItem({ notification, onClose, onAcknowledge }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const getNotificationConfig = (type, securityLevel) => {
    switch (type) {
      case NOTIFICATION_TYPES.SUCCESS:
        return {
          icon: CheckCircle,
          iconColor: 'text-success dark:text-green-400',
          bgColor: 'bg-green-50 dark:bg-green-900/20',
          borderColor: 'border-green-200 dark:border-green-800',
          textColor: 'text-green-800 dark:text-green-200'
        };
      case NOTIFICATION_TYPES.ERROR:
        return {
          icon: AlertCircle,
          iconColor: 'text-destructive dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          borderColor: 'border-red-200 dark:border-red-800',
          textColor: 'text-red-800 dark:text-red-200'
        };
      case NOTIFICATION_TYPES.WARNING:
        return {
          icon: AlertTriangle,
          iconColor: 'text-yellow-600 dark:text-yellow-400',
          bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
          borderColor: 'border-yellow-200 dark:border-yellow-800',
          textColor: 'text-yellow-800 dark:text-yellow-200'
        };
      case NOTIFICATION_TYPES.SECURITY:
        const securityColors = {
          [SECURITY_LEVELS.LOW]: {
            iconColor: 'text-primary dark:text-blue-400',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20',
            borderColor: 'border-blue-200 dark:border-blue-800',
            textColor: 'text-blue-800 dark:text-blue-200'
          },
          [SECURITY_LEVELS.MEDIUM]: {
            iconColor: 'text-yellow-600 dark:text-yellow-400',
            bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
            borderColor: 'border-yellow-200 dark:border-yellow-800',
            textColor: 'text-yellow-800 dark:text-yellow-200'
          },
          [SECURITY_LEVELS.HIGH]: {
            iconColor: 'text-orange-600 dark:text-orange-400',
            bgColor: 'bg-orange-50 dark:bg-orange-900/20',
            borderColor: 'border-orange-200 dark:border-orange-800',
            textColor: 'text-orange-800 dark:text-orange-200'
          },
          [SECURITY_LEVELS.CRITICAL]: {
            iconColor: 'text-destructive dark:text-red-400',
            bgColor: 'bg-red-50 dark:bg-red-900/20',
            borderColor: 'border-red-200 dark:border-red-800',
            textColor: 'text-red-800 dark:text-red-200'
          }
        };
        return {
          icon: AlertTriangle,
          ...securityColors[securityLevel || SECURITY_LEVELS.MEDIUM]
        };
      case NOTIFICATION_TYPES.COMPLIANCE:
        return {
          icon: Info,
          iconColor: 'text-purple-600 dark:text-purple-400',
          bgColor: 'bg-purple-50 dark:bg-purple-900/20',
          borderColor: 'border-purple-200 dark:border-purple-800',
          textColor: 'text-purple-800 dark:text-purple-200'
        };
      case NOTIFICATION_TYPES.LOADING:
        return {
          icon: Loader2,
          iconColor: 'text-indigo-600 dark:text-indigo-400',
          bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
          borderColor: 'border-indigo-200 dark:border-indigo-800',
          textColor: 'text-indigo-800 dark:text-indigo-200'
        };
      default:
        return {
          icon: Info,
          iconColor: 'text-gray-600 dark:text-gray-400',
          bgColor: 'bg-gray-50 dark:bg-gray-900/20',
          borderColor: 'border-gray-200 dark:border-gray-800',
          textColor: 'text-gray-800 dark:text-gray-200'
        };
    }
  };

  const config = getNotificationConfig(notification.type, notification.securityLevel);
  const Icon = config.icon;

  const handleClose = () => {
    if (!notification.requiresAcknowledgment || notification.acknowledged) {
      setIsVisible(false);
      setTimeout(onClose, 200); // Wait for animation
    }
  };

  const handleAcknowledge = () => {
    if (onAcknowledge) {
      onAcknowledge();
    }
  };

  return (
    <div
      className={cn(
        'transform transition-all duration-300 ease-in-out',
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      )}
      role="alert"
      aria-live={notification.type === NOTIFICATION_TYPES.ERROR ? 'assertive' : 'polite'}
    >
      <div className={cn(
        'p-4 rounded-lg border shadow-lg backdrop-blur-sm',
        config.bgColor,
        config.borderColor,
        config.textColor
      )}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Icon 
              className={cn(
                'w-5 h-5',
                config.iconColor,
                notification.showSpinner && 'animate-spin'
              )} 
            />
          </div>
          
          <div className="ml-3 flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-medium">
                  {notification.title}
                  {notification.securityLevel && (
                    <span className="ml-2 px-2 py-0.5 bg-white dark:bg-gray-800 rounded text-xs font-mono uppercase">
                      {notification.securityLevel}
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-sm opacity-90">
                  {notification.message}
                </p>
                
                {notification.timestamp && (
                  <p className="mt-2 text-xs opacity-70">
                    {notification.timestamp.toLocaleTimeString()}
                  </p>
                )}
              </div>
              
              {!notification.persistent && (
                <button
                  onClick={handleClose}
                  className="ml-4 flex-shrink-0 rounded-md p-1 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {notification.requiresAcknowledgment && !notification.acknowledged && (
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleAcknowledge}
                  className="px-3 py-1 bg-white dark:bg-gray-800 rounded text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Acknowledge
                </button>
              </div>
            )}
            
            {notification.actions && (
              <div className="mt-3 flex gap-2">
                {notification.actions.map((action, index) => (
                  <button
                    key={index}
                    onClick={action.onClick}
                    className={cn(
                      'px-3 py-1 rounded text-xs font-medium transition-colors',
                      action.primary 
                        ? 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                        : 'hover:bg-black/10 dark:hover:bg-white/10'
                    )}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

export default NotificationProvider;
