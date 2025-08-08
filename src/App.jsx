import React, { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import Routes from "./Routes";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { UserPrefsProvider } from "./contexts/UserPrefsContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";
import { ToastProvider } from "./components/ui/Toast";
import ErrorBoundary from "./components/common/ErrorBoundary";
/* ThemeDebugger removed globally */
import openRouterService from './services/openRouterService.js';
import { PWAManager } from './components/mobile/PWAControls.jsx';
import { EntityProvider } from './contexts/EntityContext';
import './styles/accessibility-fixes.css';
import './utils/devEnvironmentHelper.js'; // Initialize development helpers

// Runtime accessibility checking in development
if (process.env.NODE_ENV === 'development') {
  import('@axe-core/react').then((axe) => {
    axe.default(React, document, 1000);
  }).catch(console.error);
}

export default function App() {
  // Initialize services on app load
  useEffect(() => {
    const initializeServices = async () => {
      try {
        // Initialize OpenRouter AI service
        const aiInitialized = await openRouterService.initialize();
        if (aiInitialized) {
          console.log('✅ AI services initialized successfully');
        } else {
          console.warn('⚠️ AI services not available - using fallback features');
        }

        // Initialize PWA features (skip service worker in development)
        const isDev = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
        
        if ('serviceWorker' in navigator && !isDev) {
          try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('✅ Service Worker registered successfully:', registration.scope);
            
            // Initialize PWA Manager
            window.pwaManager = new PWAManager();
            console.log('✅ PWA Manager initialized successfully');
            
            // Check for service worker updates
            registration.addEventListener('updatefound', () => {
              const newWorker = registration.installing;
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  // New version available
                  console.log('🔄 New version available. Refresh to update.');
                  window.dispatchEvent(new CustomEvent('pwa-updateAvailable', { 
                    detail: { updateAvailable: true } 
                  }));
                }
              });
            });
          } catch (error) {
            console.error('❌ Service Worker registration failed:', error);
          }
        } else if (isDev) {
          console.log('🧪 Development mode: Service Worker registration skipped');
          // Clean up any existing service workers in development
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(function(registrations) {
              for(let registration of registrations) {
                registration.unregister();
              }
            }).catch(console.debug);
          }
        } else {
          console.warn('⚠️ Service Worker not supported in this browser');
        }
      } catch (error) {
        console.error('❌ Service initialization error:', error);
      }
    };

    initializeServices();

    // Handle PWA installation prompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.deferredPrompt = e;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      // Clean up global PWA manager
      if (window.pwaManager && typeof window.pwaManager.destroy === 'function') {
        window.pwaManager.destroy();
        window.pwaManager = null;
      }
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <UserPrefsProvider>
            <NotificationsProvider>
              <ToastProvider>
                <EntityProvider>
                  <BrowserRouter>
                    {/* Skip link for accessibility */}
                    <a href="#main-content" className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                      Skip to main content
                    </a>
                    {/* Ensure lazy routes are always wrapped in a Suspense boundary at the top level */}
                    <React.Suspense fallback={<div className="p-6">Loading application...</div>}>
                      <ErrorBoundary>
                        <main id="main-content" role="main">
                          <Routes />
                        </main>
                      </ErrorBoundary>
                    </React.Suspense>
                  </BrowserRouter>
                </EntityProvider>
              </ToastProvider>
            </NotificationsProvider>
          </UserPrefsProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
