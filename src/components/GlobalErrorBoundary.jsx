import React from 'react';
import { auditLog } from '../utils/security.js';
import Button from '../components/ui/Button.jsx';

export default class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      errorId: null, 
      errorCount: 0,
      lastErrorTime: null,
      isRecovering: false
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    const errorId =
      (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);

    const now = Date.now();
    const errorCount = this.state.errorCount + 1;

    this.setState({ 
      errorId, 
      errorCount,
      lastErrorTime: now 
    });

    // Security audit log
    auditLog.log('error_boundary_triggered', {
      errorId,
      errorMessage: error?.message,
      errorCount,
      url: window.location?.href,
      componentStack: info?.componentStack?.split('\n')[1]?.trim(),
      timestamp: new Date().toISOString()
    });

    // Enhanced error reporting
    try {
      const errorData = {
        type: 'client_error',
        errorId,
        error: error?.message || String(error),
        stack: error?.stack,
        componentStack: info?.componentStack,
        url: window.location?.href || '',
        userAgent: navigator?.userAgent || '',
        timestamp: new Date().toISOString(),
        errorCount,
        props: this.props.name || 'unknown',
        // Additional context
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        },
        memory: navigator.deviceMemory || 'unknown',
        connection: navigator.connection?.effectiveType || 'unknown'
      };

      // Try multiple endpoints for reliability
      const endpoints = ['/api/logs', '/api/errors', '/health/error-log'];
      
      endpoints.forEach(endpoint => {
        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Request-ID': errorId,
            'X-Error-Count': errorCount.toString()
          },
          body: JSON.stringify(errorData)
        }).catch(() => {
          // Fallback to console logging
          console.error('Failed to report error to', endpoint, errorData);
        });
      });

      // Send to external monitoring if available
      if (window.Sentry?.captureException) {
        window.Sentry.captureException(error, {
          tags: { errorBoundary: true, errorId },
          extra: { componentStack: info?.componentStack }
        });
      }

    } catch (reportingError) {
      console.error('Error reporting failed:', reportingError);
      // Ensure we still log locally
      console.error('Original error:', error, info);
    }
  }

  handleRecover = () => {
    this.setState({ 
      hasError: false, 
      errorId: null, 
      isRecovering: true 
    });
    
    // Log recovery attempt
    auditLog.log('error_boundary_recovery_attempt', {
      errorCount: this.state.errorCount,
      lastErrorId: this.state.errorId
    });

    // Reset recovering state after a short delay
    setTimeout(() => {
      this.setState({ isRecovering: false });
    }, 1000);
  };

  handleReload = () => {
    auditLog.log('error_boundary_page_reload', {
      errorCount: this.state.errorCount,
      errorId: this.state.errorId
    });
    
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const { errorId, errorCount, isRecovering } = this.state;
      const isCritical = errorCount >= 3;

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="mb-4">
              <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.084 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                {isCritical ? 'Critical Error Detected' : 'Something went wrong'}
              </h1>
              <p className="text-gray-600 mb-4">
                {isCritical 
                  ? 'Multiple errors detected. The application may be unstable.'
                  : 'An unexpected error occurred. This has been automatically reported.'
                }
              </p>
            </div>

            <div className="bg-gray-50 rounded p-3 mb-4 text-sm">
              <div className="flex justify-between items-center mb-1">
                <span className="text-gray-500">Error ID:</span>
                <code className="font-mono text-xs bg-white px-2 py-1 rounded border">
                  {errorId}
                </code>
              </div>
              {errorCount > 1 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Error Count:</span>
                  <span className={`font-medium ${isCritical ? 'text-destructive' : 'text-yellow-600'}`}>
                    {errorCount}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {!isCritical && (
                <Button 
                  onClick={this.handleRecover}
                  disabled={isRecovering}
                  className="w-full"
                  variant="default"
                >
                  {isRecovering ? 'Recovering...' : 'Try Again'}
                </Button>
              )}
              
              <Button 
                onClick={this.handleReload}
                variant={isCritical ? "default" : "outline"}
                className="w-full"
              >
                Reload Page
              </Button>

              {isCritical && (
                <div className="mt-4 p-3 bg-red-50 rounded border border-red-200">
                  <p className="text-sm text-red-700">
                    <strong>Critical state detected.</strong> Please reload the page or contact support 
                    with the Error ID above.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200 text-xs text-gray-500">
              <p>
                If this problem persists, please contact support and include the Error ID.
                The error details have been automatically logged for investigation.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
