import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
// Removed unused static debug imports to satisfy linter; they can be dynamically imported when needed.
import "./styles/globals.css";
import "./styles/tailwind.css";
import "./styles/index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const container = document.getElementById("root");
const root = createRoot(container);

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
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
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
