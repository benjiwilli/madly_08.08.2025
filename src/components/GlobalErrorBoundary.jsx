import React from 'react';

export default class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorId: null };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    const errorId =
      (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);

    this.setState({ errorId });

    try {
      fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': errorId
        },
        body: JSON.stringify({
          type: 'client_error',
          error: (error && error.message) ? error.message : String(error),
          stack: error && error.stack,
          componentStack: info && info.componentStack,
          url: (typeof location !== 'undefined') ? location.href : '',
          userAgent: (typeof navigator !== 'undefined') ? navigator.userAgent : '',
          ts: new Date().toISOString()
        })
      }).catch(() => {});
    } catch (_) {
      // no-op
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24 }}>
          <h1>Something went wrong.</h1>
          <p>Error ID: {this.state.errorId}</p>
          <p>Try refreshing the page. If the problem persists, include the Error ID when reporting the issue.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
