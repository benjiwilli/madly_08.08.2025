import React from "react";
import { BrowserRouter } from "react-router-dom";

export default function AppDebugRouter() {
  return (
    <BrowserRouter>
      <div style={{ padding: '20px', backgroundColor: '#f0f8ff', minHeight: '100vh' }}>
        <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
          🚗 Debug Mode: With BrowserRouter
        </h1>
        <p style={{ color: '#666', fontSize: '16px' }}>
          Testing App component with BrowserRouter included.
        </p>
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #007acc' }}>
          ✅ BrowserRouter is working correctly.
        </div>
      </div>
    </BrowserRouter>
  );
}
