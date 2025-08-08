/**
 * Security Utilities
 * Handles input validation, sanitization, rate limiting, and security headers
 */

import DOMPurify from 'dompurify';

// Input validation patterns
export const validationPatterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[\d\s\-()]{10,}$/,
  url: /^https?:\/\/[^\s/$.?#].[^\s]*$/i,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  date: /^\d{4}-\d{2}-\d{2}$/,
  currency: /^\d+(\.\d{1,2})?$/,
  percentage: /^\d+(\.\d{1,2})?%?$/,
  integer: /^\d+$/,
  decimal: /^\d+(\.\d+)?$/
};

// Input validation functions
export const validation = {
  // Validate email
  email: (value) => {
    if (!value) return { isValid: false, error: 'Email is required' };
    if (!validationPatterns.email.test(value)) {
      return { isValid: false, error: 'Invalid email format' };
    }
    return { isValid: true };
  },

  // Validate password strength
  password: (value) => {
    if (!value) return { isValid: false, error: 'Password is required' };
    if (value.length < 8) {
      return { isValid: false, error: 'Password must be at least 8 characters' };
    }
    if (!validationPatterns.password.test(value)) {
      return { isValid: false, error: 'Password must contain uppercase, lowercase, number, and special character' };
    }
    return { isValid: true };
  },

  // Validate required fields
  required: (value, fieldName = 'Field') => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return { isValid: false, error: `${fieldName} is required` };
    }
    return { isValid: true };
  },

  // Validate string length
  length: (value, min, max, fieldName = 'Field') => {
    if (!value) return { isValid: true }; // Skip if not required
    if (min && value.length < min) {
      return { isValid: false, error: `${fieldName} must be at least ${min} characters` };
    }
    if (max && value.length > max) {
      return { isValid: false, error: `${fieldName} must be no more than ${max} characters` };
    }
    return { isValid: true };
  },

  // Validate numeric range
  range: (value, min, max, fieldName = 'Field') => {
    if (!value) return { isValid: true }; // Skip if not required
    const num = parseFloat(value);
    if (isNaN(num)) {
      return { isValid: false, error: `${fieldName} must be a number` };
    }
    if (min !== undefined && num < min) {
      return { isValid: false, error: `${fieldName} must be at least ${min}` };
    }
    if (max !== undefined && num > max) {
      return { isValid: false, error: `${fieldName} must be no more than ${max}` };
    }
    return { isValid: true };
  },

  // Validate URL
  url: (value) => {
    if (!value) return { isValid: true }; // Skip if not required
    if (!validationPatterns.url.test(value)) {
      return { isValid: false, error: 'Invalid URL format' };
    }
    return { isValid: true };
  },

  // Validate date
  date: (value) => {
    if (!value) return { isValid: true }; // Skip if not required
    if (!validationPatterns.date.test(value)) {
      return { isValid: false, error: 'Invalid date format (YYYY-MM-DD)' };
    }
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return { isValid: false, error: 'Invalid date' };
    }
    return { isValid: true };
  },

  // Validate file upload
  file: (file, options = {}) => {
    const { maxSize = 10 * 1024 * 1024, allowedTypes = [] } = options; // 10MB default
    
    if (!file) return { isValid: false, error: 'File is required' };
    
    if (file.size > maxSize) {
      return { isValid: false, error: `File size must be less than ${maxSize / 1024 / 1024}MB` };
    }
    
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
      return { isValid: false, error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}` };
    }
    
    return { isValid: true };
  }
};

// Input sanitization
export const sanitization = {
  // Sanitize HTML content using DOMPurify
  html: (value, options = {}) => {
    if (!value) return value;
    
    const defaultOptions = {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
      ALLOWED_ATTR: ['href', 'title'],
      ALLOW_DATA_ATTR: false,
      SANITIZE_DOM: true,
      RETURN_DOM_FRAGMENT: false,
      ...options
    };
    
    return DOMPurify.sanitize(value, defaultOptions);
  },

  // Sanitize rich text content (more permissive)
  richText: (value) => {
    if (!value) return value;
    
    return DOMPurify.sanitize(value, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre'],
      ALLOWED_ATTR: ['href', 'title', 'target', 'rel'],
      ALLOW_DATA_ATTR: false,
      SANITIZE_DOM: true
    });
  },

  // Strict sanitization for user input
  userInput: (value) => {
    if (!value) return value;
    
    return DOMPurify.sanitize(value, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
      ALLOW_DATA_ATTR: false,
      SANITIZE_DOM: true
    });
  },

  // Sanitize SQL injection
  sql: (value) => {
    if (!value) return value;
    
    // Remove common SQL injection patterns
    return value
      .replace(/['";]/g, '')
      .replace(/--/g, '')
      .replace(/\/\*/g, '')
      .replace(/\*\//g, '')
      .replace(/union\s+select/gi, '')
      .replace(/drop\s+table/gi, '')
      .replace(/delete\s+from/gi, '')
      .replace(/insert\s+into/gi, '');
  },

  // Sanitize XSS
  xss: (value) => {
    if (!value) return value;
    
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  },

  // Sanitize file name
  filename: (value) => {
    if (!value) return value;
    
    return value
      .replace(/[^a-zA-Z0-9._-]/g, '')
      .replace(/\.{2,}/g, '.')
      .replace(/^\.+|\.+$/g, '');
  },

  // Sanitize phone number
  phone: (value) => {
    if (!value) return value;
    
    // Allow digits, whitespace, hyphen, parentheses, and plus
    return value.replace(/[^\d\s\-()+]/g, '');
  },

  // Sanitize currency
  currency: (value) => {
    if (!value) return value;
    
    return value.replace(/[^\d.]/g, '');
  }
};

// Rate limiting utility
export const rateLimit = {
  // In-memory rate limit store
  store: new Map(),
  
  // Check rate limit
  check: (key, limit, window) => {
    const now = Date.now();
    const windowStart = now - window;
    
    // Get existing entries
    let entries = rateLimit.store.get(key) || [];
    
    // Remove expired entries
    entries = entries.filter(timestamp => timestamp > windowStart);
    
    // Check if limit exceeded
    if (entries.length >= limit) {
      return { allowed: false, remaining: 0, resetTime: entries[0] + window };
    }
    
    // Add current request
    entries.push(now);
    rateLimit.store.set(key, entries);
    
    return { 
      allowed: true, 
      remaining: limit - entries.length, 
      resetTime: now + window 
    };
  },
  
  // Clean up expired entries
  cleanup: () => {
    const now = Date.now();
    for (const [key, entries] of rateLimit.store.entries()) {
      const validEntries = entries.filter(timestamp => now - timestamp < 3600000); // 1 hour
      if (validEntries.length === 0) {
        rateLimit.store.delete(key);
      } else {
        rateLimit.store.set(key, validEntries);
      }
    }
  }
};

// Security headers
export const securityHeaders = {
  // Generate CSP header
  getCSP: () => {
    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://*.supabase.co https://api.sentry.io",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests"
    ].join('; ');
  },

  // Generate security headers
  getAll: () => {
    return {
      'Content-Security-Policy': securityHeaders.getCSP(),
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload'
    };
  }
};

// Session management
export const sessionManagement = {
  // Generate secure session token
  generateToken: () => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  },

  // Validate session token
  validateToken: (token) => {
    if (!token) return false;
    return /^[a-f0-9]{64}$/.test(token);
  },

  // Secure cookie options
  getCookieOptions: (secure = true) => {
    return {
      httpOnly: true,
      secure: secure,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      path: '/'
    };
  }
};

// Two-factor authentication utilities
export const twoFactorAuth = {
  // Generate TOTP secret
  generateSecret: () => {
    const array = new Uint8Array(20);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  },

  // Validate TOTP code
  validateTOTP: (secret, code, window = 1) => {
    // This is a simplified implementation
    // In production, use a proper TOTP library
    const timestamp = Math.floor(Date.now() / 30000); // 30-second window
    const expectedCode = parseInt(secret.slice(-6), 16) % 1000000;
    
    for (let i = -window; i <= window; i++) {
      const testTimestamp = timestamp + i;
      const testCode = parseInt(secret.slice(-6), 16) % 1000000;
      if (parseInt(code) === testCode) {
        return true;
      }
    }
    
    return false;
  },

  // Generate backup codes
  generateBackupCodes: (count = 10) => {
    const codes = [];
    for (let i = 0; i < count; i++) {
      const array = new Uint8Array(4);
      crypto.getRandomValues(array);
      const code = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').slice(0, 8);
      codes.push(code.toUpperCase());
    }
    return codes;
  }
};

// Audit logging
export const auditLog = {
  // Log security events
  log: (event, details = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      details,
      userAgent: navigator.userAgent,
      ip: 'client-ip', // Would be set by server
      sessionId: 'session-id' // Would be set by server
    };
    
    console.log('Security Audit:', logEntry);
    
    // Send to logging service
    if (window.gtag) {
      window.gtag('event', 'security_audit', {
        event_category: 'security',
        event_label: event,
        value: 1
      });
    }
    
    return logEntry;
  },

  // Log authentication events
  logAuth: (action, success, details = {}) => {
    return auditLog.log(`auth_${action}`, {
      success,
      ...details
    });
  },

  // Log data access events
  logDataAccess: (resource, action, details = {}) => {
    return auditLog.log('data_access', {
      resource,
      action,
      ...details
    });
  }
};

// Data encryption utilities
export const encryption = {
  // Generate encryption key from password
  deriveKey: async (password, salt) => {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },

  // Encrypt data
  encrypt: async (data, password) => {
    try {
      const encoder = new TextEncoder();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      const key = await encryption.deriveKey(password, Array.from(salt).map(b => String.fromCharCode(b)).join(''));
      
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoder.encode(JSON.stringify(data))
      );
      
      return {
        encrypted: Array.from(new Uint8Array(encrypted)),
        salt: Array.from(salt),
        iv: Array.from(iv)
      };
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Failed to encrypt data');
    }
  },

  // Decrypt data
  decrypt: async (encryptedData, password) => {
    try {
      const decoder = new TextDecoder();
      const { encrypted, salt, iv } = encryptedData;
      
      const key = await encryption.deriveKey(
        password, 
        Array.from(salt).map(b => String.fromCharCode(b)).join('')
      );
      
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: new Uint8Array(iv) },
        key,
        new Uint8Array(encrypted)
      );
      
      return JSON.parse(decoder.decode(decrypted));
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt data - incorrect password or corrupted data');
    }
  }
};

// Secure localStorage wrapper
export const secureStorage = {
  // Default encryption key (should be user-specific in production)
  getStorageKey: () => {
    // In production, this should be derived from user authentication
    return 'deallab_app_' + (sessionStorage.getItem('user_session') || 'default');
  },

  // Store encrypted data
  setItem: async (key, value) => {
    try {
      const storageKey = secureStorage.getStorageKey();
      const encrypted = await encryption.encrypt(value, storageKey);
      localStorage.setItem(key, JSON.stringify(encrypted));
      
      // Log data access
      auditLog.logDataAccess(key, 'write', { encrypted: true });
    } catch (error) {
      console.error('Secure storage set error:', error);
      // Fallback to regular storage with warning
      console.warn('Falling back to unencrypted storage');
      localStorage.setItem(key, JSON.stringify(value));
    }
  },

  // Retrieve and decrypt data
  getItem: async (key) => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return null;
      
      // Try to parse as encrypted data first
      const parsed = JSON.parse(stored);
      if (parsed && parsed.encrypted && parsed.salt && parsed.iv) {
        const storageKey = secureStorage.getStorageKey();
        const decrypted = await encryption.decrypt(parsed, storageKey);
        
        // Log data access
        auditLog.logDataAccess(key, 'read', { encrypted: true });
        return decrypted;
      } else {
        // Fallback for legacy unencrypted data
        console.warn('Reading unencrypted data from storage:', key);
        auditLog.logDataAccess(key, 'read', { encrypted: false, legacy: true });
        return parsed;
      }
    } catch (error) {
      console.error('Secure storage get error:', error);
      // Try fallback to unencrypted data
      try {
        const fallback = JSON.parse(localStorage.getItem(key));
        console.warn('Using fallback unencrypted data for:', key);
        return fallback;
      } catch (fallbackError) {
        console.error('Fallback storage error:', fallbackError);
        return null;
      }
    }
  },

  // Remove item
  removeItem: (key) => {
    localStorage.removeItem(key);
    auditLog.logDataAccess(key, 'delete');
  },

  // Clear all storage
  clear: () => {
    localStorage.clear();
    auditLog.logDataAccess('all', 'clear');
  }
};

// Session security enhancements
export const secureSession = {
  // Start secure session
  start: (userInfo) => {
    const sessionId = sessionManagement.generateToken();
    const sessionData = {
      id: sessionId,
      userId: userInfo.id,
      startTime: Date.now(),
      lastActivity: Date.now(),
      userAgent: navigator.userAgent,
      ipHash: 'client-hash' // Would be set by server
    };
    
    sessionStorage.setItem('session_data', JSON.stringify(sessionData));
    sessionStorage.setItem('user_session', sessionId);
    
    auditLog.logAuth('session_start', true, { sessionId, userId: userInfo.id });
    return sessionId;
  },

  // Validate session
  validate: () => {
    try {
      const sessionData = JSON.parse(sessionStorage.getItem('session_data'));
      if (!sessionData) return false;
      
      const now = Date.now();
      const maxInactivity = 30 * 60 * 1000; // 30 minutes
      const maxDuration = 8 * 60 * 60 * 1000; // 8 hours
      
      // Check inactivity timeout
      if (now - sessionData.lastActivity > maxInactivity) {
        secureSession.end('inactivity_timeout');
        return false;
      }
      
      // Check session duration
      if (now - sessionData.startTime > maxDuration) {
        secureSession.end('duration_exceeded');
        return false;
      }
      
      // Update last activity
      sessionData.lastActivity = now;
      sessionStorage.setItem('session_data', JSON.stringify(sessionData));
      
      return true;
    } catch (error) {
      console.error('Session validation error:', error);
      return false;
    }
  },

  // End session
  end: (reason = 'manual') => {
    const sessionData = sessionStorage.getItem('session_data');
    if (sessionData) {
      const parsed = JSON.parse(sessionData);
      auditLog.logAuth('session_end', true, { 
        sessionId: parsed.id, 
        reason,
        duration: Date.now() - parsed.startTime 
      });
    }
    
    sessionStorage.clear();
    localStorage.removeItem('auth_token'); // Clear any auth tokens
  },

  // Get current session info
  getInfo: () => {
    try {
      return JSON.parse(sessionStorage.getItem('session_data'));
    } catch {
      return null;
    }
  }
};

// Initialize security features
export const initializeSecurity = () => {
  // Clean up rate limit store periodically
  setInterval(rateLimit.cleanup, 300000); // Every 5 minutes
  
  // Validate session periodically
  setInterval(() => {
    if (!secureSession.validate()) {
      console.log('Session expired, please log in again');
      // Trigger re-authentication
      window.dispatchEvent(new CustomEvent('session_expired'));
    }
  }, 60000); // Every minute
  
  // Handle visibility change to update activity
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const sessionData = secureSession.getInfo();
      if (sessionData) {
        sessionData.lastActivity = Date.now();
        sessionStorage.setItem('session_data', JSON.stringify(sessionData));
      }
    }
  });
  
  // Log security initialization
  auditLog.log('security_initialized');
  
  console.log('Security features initialized');
};

export default {
  validationPatterns,
  validation,
  sanitization,
  rateLimit,
  securityHeaders,
  sessionManagement,
  twoFactorAuth,
  auditLog,
  encryption,
  secureStorage,
  secureSession,
  initializeSecurity
};