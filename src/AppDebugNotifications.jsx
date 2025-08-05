import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { UserPrefsProvider } from "./contexts/UserPrefsContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";

export default function AppDebugNotifications() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserPrefsProvider>
          <NotificationsProvider>
            <BrowserRouter>
              <div style={{ padding: '20px', backgroundColor: '#f8d7da', minHeight: '100vh' }}>
                <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
                  🔔 Debug Mode: With NotificationsProvider
                </h1>
                <p style={{ color: '#666', fontSize: '16px' }}>
                  Testing App component with NotificationsProvider included.
                </p>
                <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #dc3545' }}>
                  ✅ NotificationsProvider is working correctly.
                </div>
              </div>
            </BrowserRouter>
          </NotificationsProvider>
        </UserPrefsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
