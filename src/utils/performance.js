/**
 * Performance Optimization Utilities
 * Handles lazy loading, caching, and performance monitoring
 */

import React from 'react';

// Lazy loading utility for components
export const lazyLoadComponent = (importFunc, fallback = null) => {
  const LazyComponent = React.lazy(importFunc);
  
  return (props) => (
    <React.Suspense fallback={fallback || <div className="animate-pulse bg-gray-200 h-32 rounded"></div>}>
      <LazyComponent {...props} />
    </React.Suspense>
  );
};

// Image optimization utility
export const optimizeImage = (src, options = {}) => {
  const { width = 800, quality = 80, format = 'webp' } = options;
  
  // If using Supabase Storage, add optimization parameters
  if (src.includes('supabase.co')) {
    const url = new URL(src);
    url.searchParams.set('width', width);
    url.searchParams.set('quality', quality);
    url.searchParams.set('format', format);
    return url.toString();
  }
  
  return src;
};

// Caching utility
export const cache = {
  // In-memory cache
  memory: new Map(),
  
  // Set cache item with TTL
  set: (key, value, ttl = 300000) => { // 5 minutes default
    const expiry = Date.now() + ttl;
    cache.memory.set(key, { value, expiry });
  },
  
  // Get cache item
  get: (key) => {
    const item = cache.memory.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      cache.memory.delete(key);
      return null;
    }
    
    return item.value;
  },
  
  // Clear expired items
  cleanup: () => {
    const now = Date.now();
    for (const [key, item] of cache.memory.entries()) {
      if (now > item.expiry) {
        cache.memory.delete(key);
      }
    }
  }
};

// Performance monitoring
export const performance = {
  // Measure function execution time
  measure: (name, fn) => {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    
    if (import.meta.env?.DEV) {
      console.log(`Performance [${name}]: ${(end - start).toFixed(2)}ms`);
    }
    return result;
  },
  
  // Track page load performance
  trackPageLoad: () => {
    if (typeof window !== 'undefined') {
      window.addEventListener('load', () => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const loadTime = navigation.loadEventEnd - navigation.loadEventStart;
        
        console.log(`Page Load Time: ${loadTime.toFixed(2)}ms`);
        
        // Send to analytics if available
        if (window.gtag) {
          window.gtag('event', 'timing_complete', {
            name: 'load',
            value: Math.round(loadTime)
          });
        }
      });
    }
  },
  
  // Track component render performance
  trackRender: (componentName) => {
    const start = performance.now();
    
    return () => {
      const end = performance.now();
      if (import.meta.env?.DEV) {
      console.log(`Render [${componentName}]: ${(end - start).toFixed(2)}ms`);
    }
    };
  }
};

// Service Worker utilities
export const serviceWorker = {
  // Register service worker
  register: async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        if (import.meta.env?.DEV) {
      console.log('Service Worker registered:', registration);
    }
        return registration;
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  },
  
  // Check for updates
  checkForUpdates: async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New content available
            if (import.meta.env?.DEV) {
      console.log('New content available');
    }
          }
        });
      });
    }
  }
};

// Bundle optimization utilities
export const bundleOptimization = {
  // Preload critical resources
  preloadCritical: () => {
    const criticalResources = [
      '/fonts/inter-var.woff2',
      '/images/logo.svg'
    ];
    
    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource;
      link.as = resource.endsWith('.woff2') ? 'font' : 'image';
      document.head.appendChild(link);
    });
  },
  
  // Prefetch non-critical resources
  prefetchNonCritical: () => {
    const nonCriticalResources = [
      '/api/deals',
      '/api/analytics'
    ];
    
    nonCriticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = resource;
      document.head.appendChild(link);
    });
  }
};

// Database query optimization
export const queryOptimization = {
  // Debounce API calls
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  
  // Throttle API calls
  throttle: (func, limit) => {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },
  
  // Cache API responses
  cacheApiResponse: (key, ttl = 300000) => {
    return (target, propertyKey, descriptor) => {
      const originalMethod = descriptor.value;
      
      descriptor.value = async function(...args) {
        const cacheKey = `${key}_${JSON.stringify(args)}`;
        const cached = cache.get(cacheKey);
        
        if (cached) {
          return cached;
        }
        
        const result = await originalMethod.apply(this, args);
        cache.set(cacheKey, result, ttl);
        return result;
      };
      
      return descriptor;
    };
  }
};

// Initialize performance optimizations
export const initializePerformance = () => {
  // Track page load performance
  performance.trackPageLoad();
  
  // Register service worker
  serviceWorker.register();
  
  // Preload critical resources
  bundleOptimization.preloadCritical();
  
  // Clean up cache periodically
  setInterval(cache.cleanup, 60000); // Every minute
  
  console.log('Performance optimizations initialized');
};

export default {
  lazyLoadComponent,
  optimizeImage,
  cache,
  performance,
  serviceWorker,
  bundleOptimization,
  queryOptimization,
  initializePerformance
};