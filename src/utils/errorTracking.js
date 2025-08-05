// Error tracking and monitoring utilities
class ErrorTracker {
  constructor() {
    this.isInitialized = false;
    this.environment = import.meta.env.VITE_APP_ENV || 'development';
    this.appName = import.meta.env.VITE_APP_NAME || 'mad lab';
    this.appVersion = import.meta.env.VITE_APP_VERSION || '1.0.0';
  }

  // Initialize error tracking (call this early in app startup)
  init() {
    if (this.isInitialized) return;

    // Set up global error handlers
    this.setupGlobalErrorHandlers();
    
    // Initialize Sentry if DSN is provided
    this.initSentry();
    
    this.isInitialized = true;
    if (import.meta.env?.DEV) {
    console.log('Error tracking initialized');
  }
  }

  // Initialize Sentry for error tracking
  initSentry() {
    const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
    if (!sentryDsn || sentryDsn === 'your-sentry-dsn') return;

    // Only initialize Sentry in production and if explicitly configured
    if (this.environment === 'production' && typeof window !== 'undefined') {
      // Check if Sentry is already loaded externally
      if (window.Sentry) {
        try {
          window.Sentry.init({
            dsn: sentryDsn,
            environment: this.environment,
            release: this.appVersion,
            tracesSampleRate: 0.1,
            replaysSessionSampleRate: 0.1,
            replaysOnErrorSampleRate: 1.0,
          });
          console.log('Sentry initialized with external library');
        } catch (error) {
          console.warn('Sentry initialization failed:', error.message);
        }
      } else if (import.meta.env.VITE_ENABLE_SENTRY === 'true') {
        // Only attempt dynamic import if explicitly enabled
        const loadSentry = async () => {
          try {
            // Note: This requires @sentry/react to be installed
            // For now, we'll skip dynamic import to avoid build issues
            console.log('Sentry dynamic import disabled for build compatibility');
          } catch (error) {
            console.warn('Sentry not available:', error.message);
          }
        };
        
        loadSentry();
      }
    }
  }

  // Set up global error handlers
  setupGlobalErrorHandlers() {
    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError('Unhandled Promise Rejection', {
        reason: event.reason,
        stack: event.reason?.stack,
      });
    });

    // Handle global errors
    window.addEventListener('error', (event) => {
      this.captureError('Global Error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error,
      });
    });
  }

  // Capture an error
  captureError(message, context = {}) {
    const errorInfo = {
      message,
      context,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      environment: this.environment,
      appVersion: this.appVersion,
    };

    // Log to console in development
    if (this.environment === 'development') {
      console.error('Error captured:', errorInfo);
    }

    // Send to Sentry if available
    if (window.Sentry) {
      window.Sentry.captureException(new Error(message), {
        extra: context,
        tags: {
          environment: this.environment,
          appVersion: this.appVersion,
        },
      });
    }

    // Store locally for debugging
    this.storeErrorLocally(errorInfo);
  }

  // Store error locally for debugging
  storeErrorLocally(errorInfo) {
    try {
      const errors = JSON.parse(localStorage.getItem('madlab_errors') || '[]');
      errors.push(errorInfo);
      
      // Keep only last 50 errors
      if (errors.length > 50) {
        errors.splice(0, errors.length - 50);
      }
      
      localStorage.setItem('madlab_errors', JSON.stringify(errors));
    } catch (e) {
      console.warn('Failed to store error locally:', e);
    }
  }

  // Get stored errors for debugging
  getStoredErrors() {
    try {
      return JSON.parse(localStorage.getItem('madlab_errors') || '[]');
    } catch (e) {
      return [];
    }
  }

  // Clear stored errors
  clearStoredErrors() {
    localStorage.removeItem('madlab_errors');
  }

  // Track user action
  trackAction(action, properties = {}) {
    const actionInfo = {
      action,
      properties,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      environment: this.environment,
    };

    // Send to analytics if available
    if (window.gtag) {
      window.gtag('event', action, properties);
    }

          // Log in development
      if (this.environment === 'development') {
        console.log('Action tracked:', actionInfo);
      }
  }

  // Track performance metrics
  trackPerformance(metric, value) {
    const perfInfo = {
      metric,
      value,
      timestamp: new Date().toISOString(),
      url: window.location.href,
    };

    // Send to analytics if available
    if (window.gtag) {
      window.gtag('event', 'performance', {
        metric_name: metric,
        value: value,
      });
    }

          // Log in development
      if (this.environment === 'development') {
        console.log('Performance tracked:', perfInfo);
      }
  }
}

// Create singleton instance
const errorTracker = new ErrorTracker();

// Export for use in components
export default errorTracker;

// Export individual functions for convenience
export const captureError = (message, context) => errorTracker.captureError(message, context);
export const trackAction = (action, properties) => errorTracker.trackAction(action, properties);
export const trackPerformance = (metric, value) => errorTracker.trackPerformance(metric, value);