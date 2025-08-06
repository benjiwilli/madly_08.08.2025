/**
 * Enhanced Error Boundary with Monitoring and Recovery
 * Provides comprehensive error handling with user-friendly fallbacks
 */

import React from 'react';
import { AlertTriangle, RefreshCw, Bug } from 'lucide-react';
import Button from './ui/Button';

class EnhancedErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo
    });

    // Log error with context
    this.logError(error, errorInfo);
    
    // Report to monitoring service
    this.reportError(error, errorInfo);
  }

  logError = (error, errorInfo) => {
    const errorData = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      errorId: this.state.errorId
    };

    console.error('🔥 Application Error:', errorData);
    
    // Store in localStorage for debugging
    try {
      const existingErrors = JSON.parse(localStorage.getItem('app_errors') || '[]');
      existingErrors.push(errorData);
      // Keep only last 10 errors
      if (existingErrors.length > 10) {
        existingErrors.shift();
      }
      localStorage.setItem('app_errors', JSON.stringify(existingErrors));
    } catch (e) {
      console.warn('Failed to store error in localStorage:', e);
    }
  };

  reportError = (error, errorInfo) => {
    // In production, send to error monitoring service
    if (process.env.NODE_ENV === 'production') {
      // Example: Sentry, LogRocket, etc.
      // Sentry.captureException(error, { extra: errorInfo });
    }
  };

  handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1
    }));
  };

  handleReportBug = () => {
    const errorDetails = {
      message: this.state.error?.message,
      stack: this.state.error?.stack,
      timestamp: new Date().toISOString(),
      errorId: this.state.errorId
    };

    // In a real app, this would open a bug report form or send to support
    const subject = encodeURIComponent(`Bug Report: ${errorDetails.message}`);
    const body = encodeURIComponent(`
Error ID: ${errorDetails.errorId}
Timestamp: ${errorDetails.timestamp}
URL: ${window.location.href}

Error Details:
${errorDetails.stack}

Steps to reproduce:
1. [Please describe what you were doing when this error occurred]
2. 
3. 

Additional context:
[Please add any additional context about the problem here]
    `);

    window.open(`mailto:support@madlab.com?subject=${subject}&body=${body}`);
  };

  render() {
    if (this.state.hasError) {
      const { error, errorId, retryCount } = this.state;
      const { fallback: CustomFallback, showDetails = true } = this.props;

      // Use custom fallback if provided
      if (CustomFallback) {
        return (
          <CustomFallback
            error={error}
            errorId={errorId}
            onRetry={this.handleRetry}
            onReportBug={this.handleReportBug}
          />
        );
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            
            <div className="text-center">
              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                Something went wrong
              </h1>
              
              <p className="text-gray-600 mb-6">
                We apologize for the inconvenience. The application encountered an unexpected error.
              </p>

              {showDetails && (
                <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
                  <p className="text-sm font-medium text-gray-700 mb-2">Error Details:</p>
                  <p className="text-xs text-gray-600 font-mono break-all">
                    {error?.message || 'Unknown error'}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Error ID: {errorId}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={this.handleRetry}
                  className="w-full"
                  variant="primary"
                  disabled={retryCount >= 3}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {retryCount >= 3 ? 'Too many retries' : 'Try Again'}
                </Button>

                <Button
                  onClick={this.handleReportBug}
                  className="w-full"
                  variant="outline"
                >
                  <Bug className="w-4 h-4 mr-2" />
                  Report Bug
                </Button>

                <Button
                  onClick={() => window.location.reload()}
                  className="w-full"
                  variant="ghost"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reload Page
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  If this problem persists, please contact{' '}
                  <a
                    href="mailto:support@madlab.com"
                    className="text-primary hover:text-blue-700"
                  >
                    support@madlab.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Utility function to get stored errors for debugging
export const getStoredErrors = () => {
  try {
    return JSON.parse(localStorage.getItem('app_errors') || '[]');
  } catch (e) {
    return [];
  }
};

// Utility function to clear stored errors
export const clearStoredErrors = () => {
  try {
    localStorage.removeItem('app_errors');
  } catch (e) {
    console.warn('Failed to clear stored errors:', e);
  }
};

// Higher-order component for error boundary
export const withErrorBoundary = (Component, errorBoundaryProps = {}) => {
  return function WrappedComponent(props) {
    return (
      <EnhancedErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </EnhancedErrorBoundary>
    );
  };
};

export default EnhancedErrorBoundary;
