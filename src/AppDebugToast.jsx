import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { UserPrefsProvider } from "./contexts/UserPrefsContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";
import { ToastProvider } from "./components/ui/Toast";

export default function AppDebugToast() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserPrefsProvider>
          <NotificationsProvider>
            <ToastProvider>
              <BrowserRouter>
                <div style={{ padding: '20px', backgroundColor: '#fff3e0', minHeight: '100vh' }}>
                  <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
                    🍞 Debug Mode: With ToastProvider
                  </h1>
                  <p style={{ color: '#666', fontSize: '16px' }}>
                    Testing App component with ToastProvider included.
                  </p>
                  <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #ff9800' }}>
                    ✅ ToastProvider is working correctly.
                  </div>
                </div>
              </BrowserRouter>
            </ToastProvider>
          </NotificationsProvider>
        </UserPrefsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
