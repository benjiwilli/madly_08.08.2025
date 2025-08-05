import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";

export default function AppDebugTheme() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div style={{ padding: '20px', backgroundColor: '#fff3cd', minHeight: '100vh' }}>
          <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
            🎨 Debug Mode: With ThemeProvider
          </h1>
          <p style={{ color: '#666', fontSize: '16px' }}>
            Testing App component with ThemeProvider included.
          </p>
          <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #ffc107' }}>
            ✅ ThemeProvider is working correctly.
          </div>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
