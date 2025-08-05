import React from 'react';

class DiligenceHubErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo
    });
    
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
      console.error('DiligenceHub Error:', error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main id="main-content" className="container mx-auto px-4 py-6" role="main">
          <div className="space-y-6">
            <header className="space-y-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Diligence Hub</h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                Centralized insights for diligence workflows.
              </p>
            </header>

            <section className="space-y-4" aria-labelledby="error-heading">
              <div className="border border-red-200 dark:border-red-800 rounded-lg p-6 bg-red-50 dark:bg-red-900/20">
                <h2 id="error-heading" className="text-xl font-semibold mb-3 text-red-900 dark:text-red-100">
                  Loading Error
                </h2>
                <p className="text-red-800 dark:text-red-200 mb-4">
                  Some components failed to load properly. This may be due to missing dependencies or network issues.
                </p>
                
                <div className="space-y-3">
                  <button
                    onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Try Again
                  </button>
                  
                  <button
                    onClick={() => window.location.reload()}
                    className="ml-3 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    Reload Page
                  </button>
                </div>

                {process.env.NODE_ENV === 'development' && this.state.error && (
                  <details className="mt-4 p-4 bg-red-100 dark:bg-red-900/40 rounded border border-red-300 dark:border-red-700">
                    <summary className="cursor-pointer font-medium text-red-900 dark:text-red-100">
                      Error Details (Development Only)
                    </summary>
                    <pre className="mt-2 text-xs text-red-800 dark:text-red-200 whitespace-pre-wrap">
                      {this.state.error.toString()}
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            </section>

            {/* Fallback content */}
            <section className="space-y-4" aria-labelledby="fallback-section-heading">
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 shadow-sm">
                <h2 id="fallback-section-heading" className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
                  Basic Diligence Tools
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Document Review</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Track and manage due diligence documents</p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Risk Assessment</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Comprehensive risk analysis and mitigation</p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Compliance Check</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Regulatory and compliance validation</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default DiligenceHubErrorBoundary;
