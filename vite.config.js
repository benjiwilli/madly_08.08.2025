import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    react(),
    // Dev-only mock API middleware
    {
      name: 'mock-api-middleware',
      apply: 'serve',
      async configureServer(server) {
        try {
          const { registerProspectsApi } = await import('./src/mocks/api/prospects.js');

          // Simple express-like wrapper
          const app = {
            get: (path, handler) => {
              server.middlewares.use((req, res, next) => {
                if (req.method !== 'GET') return next();
                if (!req.url.startsWith(path)) return next();
                const url = new URL(req.url, 'http://localhost');
                req.query = Object.fromEntries(url.searchParams.entries());
                // params support for /api/prospects/:id
                const parts = url.pathname.split('/').filter(Boolean);
                req.params = { id: parts[2] };
                res.setHeader('Content-Type', 'application/json');
                return handler(req, res, next);
              });
            },
            post: (path, handler) => {
              server.middlewares.use((req, res, next) => {
                if (req.method !== 'POST') return next();
                if (!req.url.startsWith(path)) return next();
                // parse JSON body
                let data = '';
                req.on('data', chunk => (data += chunk));
                req.on('end', () => {
                  try { req.body = data ? JSON.parse(data) : {}; } catch { req.body = {}; }
                  res.setHeader('Content-Type', 'application/json');
                  return handler(req, res, next);
                });
              });
            },
            head: (path, handler) => {
              server.middlewares.use((req, res, next) => {
                if (req.method !== 'HEAD') return next();
                if (!req.url.startsWith(path)) return next();
                return handler(req, res, next);
              });
            },
            patch: (path, handler) => {
              server.middlewares.use((req, res, next) => {
                if (req.method !== 'PATCH') return next();
                if (!req.url.startsWith(path)) return next();
                res.setHeader('Content-Type', 'application/json');
                return handler(req, res, next);
              });
            },
            delete: (path, handler) => {
              server.middlewares.use((req, res, next) => {
                if (req.method !== 'DELETE') return next();
                if (!req.url.startsWith(path)) return next();
                res.setHeader('Content-Type', 'application/json');
                return handler(req, res, next);
              });
            },
          };

          // Existing demo endpoints
          registerProspectsApi(app);

          // New: DEV stub endpoints to satisfy app health checks and logging
          const ok = (res, payload = { status: 'ok' }) => {
            res.statusCode = 200;
            res.end(JSON.stringify(payload));
          };

          // Health endpoints
          app.get('/api/health', (_req, res) => ok(res, { status: 'ok', service: 'app', ts: Date.now() }));
          app.get('/api/database/health', (_req, res) => ok(res, { status: 'ok', service: 'database', ts: Date.now() }));
          app.get('/api/storage/health', (_req, res) => ok(res, { status: 'ok', service: 'storage', ts: Date.now() }));

          // HEAD health checks used by apiFailureDegradation
          const headOk = (res) => { res.statusCode = 200; res.end(); };
          app.head('/api/auth/health', (_req, res) => headOk(res));
          app.head('/api/deals/health', (_req, res) => headOk(res));
          app.head('/api/portfolio/health', (_req, res) => headOk(res));
          app.head('/api/analytics/health', (_req, res) => headOk(res));
          app.head('/api/ai/health', (_req, res) => headOk(res));
          app.head('/api/notifications/health', (_req, res) => headOk(res));
          app.head('/api/uploads/health', (_req, res) => headOk(res));
          app.head('/api/search/health', (_req, res) => headOk(res));

          // Error logging endpoints
          app.post('/api/logs', (req, res) => ok(res, { received: true, type: 'logs' }));
          app.post('/api/errors', (req, res) => ok(res, { received: true, type: 'errors' }));
          app.post('/health/error-log', (req, res) => ok(res, { received: true, type: 'health-error' }));

          // Log once
          server.httpServer?.once('listening', () => {
            console.log('[mock-api] /api/prospects mock endpoints active');
            console.log('[dev-stubs] Health + logging endpoints active: /api/health, /api/database/health, /api/storage/health, /api/{logs,errors}, /health/error-log and HEAD /api/*/health');
          });
        } catch (err) {
          console.warn('[mock-api] Failed to register mock API:', err?.message);
        }
      },
    }
  ],
  define: {
    global: 'globalThis',
    'process.env': {}
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    sourcemap: true,
    // Enable tree shaking and minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      mangle: {
        safari10: true,
      },
    },
    rollupOptions: {
      external: [
        // Exclude Node.js modules from browser bundle
        'fs',
        'path',
        'stream',
        'crypto',
        'pdf-parse'
      ],
      output: {
        manualChunks: (id) => {
          // Vendor chunks - split large libraries
          if (id.includes('node_modules')) {
            // React ecosystem
            if (id.includes('react') || id.includes('react-dom')) {
              return 'react-vendor';
            }
            if (id.includes('react-router')) {
              return 'router-vendor';
            }
            // UI libraries
            if (id.includes('lucide-react')) {
              return 'icons-vendor';
            }
            if (id.includes('framer-motion')) {
              return 'animation-vendor';
            }
            if (id.includes('@radix-ui')) {
              return 'ui-vendor';
            }
            // Data handling
            if (id.includes('supabase') || id.includes('axios')) {
              return 'http-vendor';
            }
            if (id.includes('d3') || id.includes('recharts')) {
              return 'charts-vendor';
            }
            if (id.includes('@tanstack/react-table')) {
              return 'table-vendor';
            }
            // Form handling
            if (id.includes('react-hook-form') || id.includes('react-dropzone')) {
              return 'form-vendor';
            }
            // PDF and document handling
            if (id.includes('html2canvas') || id.includes('jspdf') || id.includes('pdf-parse')) {
              return 'pdf-vendor';
            }
            // 3D libraries (heavy, lazy loaded)
            if (id.includes('three') || id.includes('@react-three/')) {
              return 'three-vendor';
            }
            // State management
            if (id.includes('redux') || id.includes('@reduxjs/toolkit')) {
              return 'redux-vendor';
            }
            // Utilities
            if (id.includes('date-fns') || id.includes('clsx') || id.includes('tailwind-merge') || id.includes('uuid')) {
              return 'utils-vendor';
            }
            // Crypto and security
            if (id.includes('crypto-js') || id.includes('jsonwebtoken')) {
              return 'crypto-vendor';
            }
            // Math and calculations
            if (id.includes('mathjs')) {
              return 'math-vendor';
            }
            // Catch-all for remaining node_modules
            return 'vendor';
          }
          
          // Application code splitting by feature
          if (id.includes('src/pages/')) {
            const match = id.match(/src\/pages\/([^\/]+)/);
            if (match) {
              const pageName = match[1];
              // Group related pages
              if (['deal-valuation-workbench', 'portfolio-operations', 'pipeline-sourcing'].includes(pageName)) {
                return 'financial-pages';
              }
              if (['dashboard', 'fund-formation', 'exit-readiness'].includes(pageName)) {
                return 'core-pages';
              }
              return `page-${pageName}`;
            }
          }
          
          // Utility modules
          if (id.includes('src/utils/valuation/')) {
            return 'valuation-engine';
          }
          if (id.includes('src/utils/analytics') || id.includes('src/utils/recommendations')) {
            return 'analytics-engine';
          }
          if (id.includes('src/ai/') || id.includes('src/services/openRouter')) {
            return 'ai-services';
          }
        },
        // Optimize chunk filenames for better caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const extType = assetInfo.name.split('.').pop();
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(extType)) {
            return 'assets/images/[name]-[hash][extname]';
          }
          if (/css/i.test(extType)) {
            return 'assets/css/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
    chunkSizeWarningLimit: 500, // More aggressive chunk size limits for better performance
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@supabase/supabase-js',
    ],
    exclude: [
      // Exclude Node.js specific modules
      'pdf-parse',
      'fs',
      'path'
    ]
  },
  server: {
    // Align dev server port with package.json dev script
    port: 3000,
    host: 'localhost',
    open: true,
    // Ensure Vite does not pick a random free port, which can break HMR client resolution
    strictPort: true,
    // Pin HMR to same origin and force ws to avoid mismatched ports
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 3000
    },
    watch: {
      usePolling: true,
      interval: 100
    },
    cors: true
  },
  preview: {
    port: 3000,
    host: true,
  },
})
