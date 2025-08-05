/**
 * Development Environment Helper
 * Handles graceful degradation for missing browser APIs and extensions
 */

class DevEnvironmentHelper {
  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
    this.init();
  }

  init() {
    if (this.isDevelopment) {
      this.suppressMetaMaskErrors();
      this.addGlobalErrorHandler();
    }
  }

  /**
   * Suppress MetaMask connection errors in development
   */
  suppressMetaMaskErrors() {
    // Override console.error to filter MetaMask-related errors
    const originalError = console.error;
    console.error = (...args) => {
      const message = args.join(' ').toLowerCase();
      
      // Filter out MetaMask related errors in development
      if (message.includes('metamask') || 
          message.includes('failed to connect') ||
          message.includes('extension not found')) {
        console.debug('[DEV] Suppressed MetaMask error:', ...args);
        return;
      }
      
      originalError.apply(console, args);
    };

    // Handle uncaught promise rejections related to MetaMask
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason?.message || event.reason || '';
      if (typeof reason === 'string' && 
          (reason.toLowerCase().includes('metamask') ||
           reason.toLowerCase().includes('extension not found') ||
           reason.toLowerCase().includes('failed to connect'))) {
        
        console.debug('[DEV] Suppressed MetaMask promise rejection:', reason);
        event.preventDefault();
      }
    });
  }

  /**
   * Add global error handler for development
   */
  addGlobalErrorHandler() {
    window.addEventListener('error', (event) => {
      const message = event.message?.toLowerCase() || '';
      
      if (message.includes('metamask') || 
          message.includes('extension not found')) {
        console.debug('[DEV] Suppressed MetaMask script error:', event.message);
        event.preventDefault();
      }
    });
  }

  /**
   * Check if a browser API is available
   */
  isAPIAvailable(apiName) {
    try {
      switch (apiName) {
        case 'ethereum':
          return typeof window !== 'undefined' && window.ethereum;
        case 'serviceWorker':
          return 'serviceWorker' in navigator;
        case 'webWorker':
          return typeof Worker !== 'undefined';
        default:
          return false;
      }
    } catch {
      return false;
    }
  }

  /**
   * Safe API wrapper that doesn't throw errors
   */
  async safeAPICall(fn, fallback = null) {
    try {
      return await fn();
    } catch (error) {
      if (this.isDevelopment) {
        console.debug('[DEV] Safe API call failed:', error.message);
      }
      return fallback;
    }
  }
}

// Initialize helper in development
let devHelper = null;
if (typeof window !== 'undefined') {
  devHelper = new DevEnvironmentHelper();
}

export default devHelper;
