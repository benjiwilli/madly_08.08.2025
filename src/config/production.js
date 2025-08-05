/**
 * Production Configuration for CPP DealLab
 * Centralized configuration for production deployment with Phase 5 features
 */

export const PRODUCTION_CONFIG = {
  // Application Info
  app: {
    name: 'mad lab',
    version: '1.0.0',
    environment: 'production',
    buildTime: import.meta.env.VITE_BUILD_TIMESTAMP || new Date().toISOString(),
    features: {
      phase5Enabled: true,
      immersiveExperience: true,
      contextualAI: true,
      realTimeAnalytics: true
    }
  },

  // API Configuration
  api: {
    timeout: 10000,
    retryAttempts: 3,
    retryDelay: 1000,
    enableCaching: true,
    cacheMaxAge: 300000, // 5 minutes
    baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.madlab.com'
  },

  // Supabase Configuration
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    enableRealtime: true,
    enableStorage: true,
    enableAuth: true
  },

  // Security Configuration
  security: {
    corsOrigins: (import.meta.env.VITE_CORS_ORIGINS || '').split(',').filter(Boolean),
    rateLimiting: {
      windowMs: parseInt(import.meta.env.VITE_RATE_LIMIT_WINDOW) || 900000, // 15 minutes
      max: parseInt(import.meta.env.VITE_RATE_LIMIT_MAX) || 100
    },
    enableCSRF: true,
    enableSameSite: true
  },

  // Monitoring & Analytics
  monitoring: {
    sentry: {
      dsn: import.meta.env.VITE_SENTRY_DSN,
      environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || 'production',
      sampleRate: parseFloat(import.meta.env.VITE_SENTRY_SAMPLE_RATE) || 0.1,
      enabled: !!import.meta.env.VITE_SENTRY_DSN
    },
    analytics: {
      trackingId: import.meta.env.VITE_GA_TRACKING_ID,
      enabled: import.meta.env.VITE_ENABLE_ANALYTICS === 'true'
    },
    performance: {
      enableWebVitals: true,
      enableResourceTiming: true,
      enableNavigationTiming: true,
      reportingThreshold: {
        fcp: 2000,   // First Contentful Paint
        lcp: 2500,   // Largest Contentful Paint
        fid: 100,    // First Input Delay
        cls: 0.1,    // Cumulative Layout Shift
        ttfb: 600    // Time to First Byte
      }
    }
  },

  // AI/ML Configuration
  ai: {
    openRouter: {
      enabled: import.meta.env.VITE_OPENROUTER_API_KEY ? true : false,
      apiKey: import.meta.env.VITE_OPENROUTER_API_KEY,
      baseUrl: import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
      defaultModel: import.meta.env.VITE_OPENROUTER_DEFAULT_MODEL || 'openrouter/horizon-beta',
      rateLimit: {
        requestsPerMinute: 60,
        enabled: true
      }
    },
    features: {
      dealInsights: true,
      financialAnalysis: true,
      workflowOptimization: true,
      patternDetection: true,
      contextualAssistance: true
    }
  },

  // Immersive Experience Configuration
  immersive: {
    threeDVisualization: {
      enabled: import.meta.env.VITE_ENABLE_3D_VISUALIZATION === 'true',
      fallbackTo2D: true,
      performance: {
        maxTriangles: 100000,
        enableShadows: true,
        antialias: true,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2)
      }
    },
    vrSupport: {
      enabled: import.meta.env.VITE_ENABLE_VR_SUPPORT === 'true',
      fallbackTo3D: true,
      features: {
        handTracking: true,
        voiceCommands: true,
        spatialAudio: true
      }
    },
    contextualAI: {
      enabled: import.meta.env.VITE_ENABLE_CONTEXTUAL_AI === 'true',
      features: {
        voiceRecognition: true,
        smartSuggestions: true,
        contextualHelp: true,
        learningMode: true
      },
      limits: {
        maxSuggestions: 5,
        suggestionRefreshInterval: 30000, // 30 seconds
        maxChatHistory: 50
      }
    },
    immersiveAnalytics: {
      enabled: import.meta.env.VITE_ENABLE_IMMERSIVE_ANALYTICS === 'true',
      features: {
        realTime3DCharts: true,
        interactiveDataPoints: true,
        spatialDataVisualization: true,
        collaborativeAnalysis: true
      }
    }
  },

  // PWA Configuration
  pwa: {
    enabled: import.meta.env.VITE_ENABLE_SW === 'true',
    cacheVersion: import.meta.env.VITE_CACHE_VERSION || '1.0.0',
    offlinePages: [
      '/',
      '/dashboard',
      '/deals',
      '/health'
    ],
    cachingStrategies: {
      api: 'StaleWhileRevalidate',
      static: 'CacheFirst',
      dynamic: 'NetworkFirst'
    }
  },

  // Error Handling
  errorHandling: {
    enableErrorBoundary: true,
    enableGlobalErrorHandler: true,
    enableUnhandledRejectionHandler: true,
    maxErrorsPerSession: 10,
    errorReportingEnabled: true
  },

  // Feature Flags
  featureFlags: {
    enableBetaFeatures: false,
    enableAdvancedReporting: true,
    enableRealTimeCollaboration: true,
    enableAIAssistant: true,
    enableImmersiveMode: true,
    enableVoiceCommands: true,
    enableMobileOptimizations: true
  },

  // Performance Optimization
  performance: {
    enableLazyLoading: true,
    enableCodeSplitting: true,
    enableImageOptimization: true,
    enablePrefetching: true,
    chunkSizeWarningLimit: 1000,
    maxBundleSize: 2000000 // 2MB
  },

  // Development vs Production Overrides
  ...(import.meta.env.NODE_ENV === 'development' && {
    // Development-specific overrides
    monitoring: {
      ...this?.monitoring,
      sentry: {
        ...this?.monitoring?.sentry,
        enabled: false
      }
    },
    performance: {
      ...this?.performance,
      maxBundleSize: 5000000 // 5MB for development
    }
  })
};

// Helper functions for feature detection
export const FEATURE_DETECTION = {
  isWebXRSupported: () => {
    return typeof navigator !== 'undefined' && 'xr' in navigator;
  },

  isWebGLSupported: () => {
    try {
      const canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && canvas.getContext('webgl'));
    } catch (e) {
      return false;
    }
  },

  isVoiceRecognitionSupported: () => {
    return typeof window !== 'undefined' && 'webkitSpeechRecognition' in window;
  },

  isPWASupported: () => {
    return 'serviceWorker' in navigator && 'caches' in window;
  },

  getDeviceCapabilities: () => {
    return {
      isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      isTablet: /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent),
      isDesktop: !/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      hasTouch: 'ontouchstart' in window,
      pixelRatio: window.devicePixelRatio || 1,
      screenSize: {
        width: window.screen.width,
        height: window.screen.height
      },
      memory: navigator.deviceMemory || 'unknown',
      cores: navigator.hardwareConcurrency || 'unknown'
    };
  }
};

// Validation and setup
export const validateConfiguration = () => {
  const errors = [];
  
  // Required environment variables for production
  const requiredEnvVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_OPENROUTER_API_KEY'
  ];
  
  requiredEnvVars.forEach(key => {
    if (!process.env[key]) {
      errors.push(`Missing required environment variable: ${key}`);
    }
  });
  
  // Feature compatibility checks
  if (PRODUCTION_CONFIG.immersive.vrSupport.enabled && !FEATURE_DETECTION.isWebXRSupported()) {
    console.warn('VR support enabled but WebXR not available - falling back to 3D mode');
  }
  
  if (PRODUCTION_CONFIG.immersive.threeDVisualization.enabled && !FEATURE_DETECTION.isWebGLSupported()) {
    console.warn('3D visualization enabled but WebGL not available - falling back to 2D mode');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings: []
  };
};

// Initialize configuration
export const initializeProductionConfig = () => {
  const validation = validateConfiguration();
  
  if (!validation.isValid) {
    console.error('Configuration validation failed:', validation.errors);
    throw new Error('Invalid configuration');
  }
  
  // Log successful initialization
  console.log('✅ Production configuration initialized:', {
    version: PRODUCTION_CONFIG.app.version,
    environment: PRODUCTION_CONFIG.app.environment,
    features: Object.keys(PRODUCTION_CONFIG.app.features).filter(
      key => PRODUCTION_CONFIG.app.features[key]
    ),
    capabilities: FEATURE_DETECTION.getDeviceCapabilities()
  });
  
  return PRODUCTION_CONFIG;
};

export default PRODUCTION_CONFIG;
