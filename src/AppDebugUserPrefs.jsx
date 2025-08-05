import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { UserPrefsProvider } from "./contexts/UserPrefsContext";

export default function AppDebugUserPrefs() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserPrefsProvider>
          <BrowserRouter>
            <div style={{ padding: '20px', backgroundColor: '#e8f4fd', minHeight: '100vh' }}>
              <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
                ⚙️ Debug Mode: With UserPrefsProvider
              </h1>
              <p style={{ color: '#666', fontSize: '16px' }}>
                Testing App component with UserPrefsProvider included.
              </p>
              <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #007acc' }}>
                ✅ UserPrefsProvider is working correctly.
              </div>
            </div>
          </BrowserRouter>
        </UserPrefsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
