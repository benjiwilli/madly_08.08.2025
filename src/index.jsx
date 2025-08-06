import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
// Removed unused static debug imports to satisfy linter; they can be dynamically imported when needed.
import "./styles/globals.css";
import "./styles/tailwind.css";
import "./styles/index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import GlobalErrorBoundary from "./components/GlobalErrorBoundary";
import errorTracker from "./utils/errorTracking";
import performanceMonitor from "./utils/performanceMonitoring";
import memoryLeakDetector from "./utils/memoryLeakDetection";

const container = document.getElementById("root");
const root = createRoot(container);

// Initialize error tracking and performance monitoring
errorTracker.init();
performanceMonitor.init();

// Only enable memory leak detection in production or when explicitly enabled
const shouldEnableMemoryDetection = import.meta.env.PROD || import.meta.env.VITE_ENABLE_MEMORY_DETECTION === 'true';

if (shouldEnableMemoryDetection) {
  // Initialize memory leak detection
  memoryLeakDetector.init();
}

// Create a single QueryClient instance with sensible defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
      staleTime: 30 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

root.render(
  <GlobalErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </GlobalErrorBoundary>
);

// Dev-only accessibility checks with axe-core/react
if (import.meta && import.meta.env && import.meta.env.DEV) {
  // Defer import to development builds only
  setTimeout(() => {
    import("@axe-core/react")
      .then(({ default: axe }) => {
        axe(React, root, { debounce: 500 });
        axe.run();
      })
      .catch(() => {});
  }, 1200);
}
