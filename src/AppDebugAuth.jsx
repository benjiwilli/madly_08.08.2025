import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";

export default function AppDebugAuth() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div style={{ padding: '20px', backgroundColor: '#d4edda', minHeight: '100vh' }}>
            <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
              🔐 Debug Mode: With AuthProvider
            </h1>
            <p style={{ color: '#666', fontSize: '16px' }}>
              Testing App component with AuthProvider included.
            </p>
            <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #28a745' }}>
              ✅ AuthProvider is working correctly.
            </div>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
