import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { UserPrefsProvider } from "./contexts/UserPrefsContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";
import { ToastProvider } from "./components/ui/Toast";
import Routes from "./Routes";

export default function AppDebugRoutes() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserPrefsProvider>
          <NotificationsProvider>
            <ToastProvider>
              <BrowserRouter>
                <div style={{ padding: '20px', backgroundColor: '#e8f5e8', minHeight: '100vh' }}>
                  <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
                    🛣️ Debug Mode: With Routes Component
                  </h1>
                  <p style={{ color: '#666', fontSize: '16px', marginBottom: '20px' }}>
                    Testing App component with all providers and Routes component.
                  </p>
                  <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #4caf50' }}>
                    ⚠️ About to render Routes component...
                  </div>
                  <Routes />
                </div>
              </BrowserRouter>
            </ToastProvider>
          </NotificationsProvider>
        </UserPrefsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
