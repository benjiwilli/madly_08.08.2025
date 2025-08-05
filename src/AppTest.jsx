import React from "react";

export default function AppTest() {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: '#333', fontSize: '24px', marginBottom: '16px' }}>
        🎉 React is Working!
      </h1>
      <p style={{ color: '#666', fontSize: '16px' }}>
        This is a test component to verify React is rendering correctly.
      </p>
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#e8f5e8', borderRadius: '4px' }}>
        ✅ If you can see this, React is successfully rendering components.
      </div>
    </div>
  );
}
