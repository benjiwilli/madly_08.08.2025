/**
 * Comprehensive Input Validation Middleware
 * Provides form validation, sanitization, and security checks
 */

import { validation, sanitization, auditLog } from './security.js';

// Form validation schemas
export const validationSchemas = {
  // User registration/profile
  user: {
    email: {
      required: true,
      validator: validation.email,
      sanitizer: sanitization.userInput
    },
    password: {
      required: true,
      validator: validation.password,
      // Don't sanitize passwords to preserve special characters
    },
    firstName: {
      required: true,
      validator: (value) => validation.length(value, 2, 50, 'First name'),
      sanitizer: sanitization.userInput
    },
    lastName: {
      required: true,
      validator: (value) => validation.length(value, 2, 50, 'Last name'),
      sanitizer: sanitization.userInput
    },
    phone: {
      required: false,
      validator: (value) => {
        if (!value) return { isValid: true };
  // Allow optional +, digits, whitespace, hyphens, and parentheses (no escapes needed inside [...])
  return /^\+?[\d\s\-()]{10,}$/.test(value) 
          ? { isValid: true } 
          : { isValid: false, error: 'Invalid phone number format' };
      },
      sanitizer: sanitization.phone
    }
  },

  // Deal/company data
  deal: {
    companyName: {
      required: true,
      validator: (value) => validation.length(value, 2, 100, 'Company name'),
      sanitizer: sanitization.userInput
    },
    sector: {
      required: false,
      validator: (value) => validation.length(value, 0, 100, 'Sector'),
      sanitizer: sanitization.userInput
    },
    stage: {
      required: true,
      validator: (value) => {
        const validStages = ['research', 'initial', 'engaged', 'qualified', 'due_diligence', 'negotiation', 'closed'];
        return validStages.includes(value) 
          ? { isValid: true }
          : { isValid: false, error: 'Invalid deal stage' };
      },
      sanitizer: sanitization.userInput
    },
    estimatedValue: {
      required: false,
      validator: (value) => {
        if (!value) return { isValid: true };
        const num = parseFloat(value);
        return !isNaN(num) && num >= 0 && num <= 1000000000000 // 1 trillion max
          ? { isValid: true }
          : { isValid: false, error: 'Invalid estimated value' };
      },
      sanitizer: sanitization.currency
    },
    priority: {
      required: false,
      validator: (value) => {
        const validPriorities = ['low', 'medium', 'high', 'critical'];
        return !value || validPriorities.includes(value)
          ? { isValid: true }
          : { isValid: false, error: 'Invalid priority level' };
      },
      sanitizer: sanitization.userInput
    }
  },

  // File upload
  file: {
    document: {
      required: true,
      validator: (file) => validation.file(file, {
        maxSize: 10 * 1024 * 1024, // 10MB
        allowedTypes: [
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
          'text/plain',
          'text/csv'
        ]
      })
    },
    image: {
      required: false,
      validator: (file) => validation.file(file, {
        maxSize: 5 * 1024 * 1024, // 5MB
        allowedTypes: [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/gif',
          'image/webp'
        ]
      })
    }
  },

  // Comments/notes
  content: {
    comment: {
      required: true,
      validator: (value) => validation.length(value, 1, 2000, 'Comment'),
      sanitizer: sanitization.html
    },
    note: {
      required: true,
      validator: (value) => validation.length(value, 1, 5000, 'Note'),
      sanitizer: sanitization.richText
    },
    description: {
      required: false,
      validator: (value) => validation.length(value, 0, 1000, 'Description'),
      sanitizer: sanitization.html
    }
  },

  // Search and filters
  search: {
    query: {
      required: false,
      validator: (value) => validation.length(value, 0, 200, 'Search query'),
      sanitizer: sanitization.userInput
    },
    filter: {
      required: false,
      validator: (value) => validation.length(value, 0, 100, 'Filter value'),
      sanitizer: sanitization.userInput
    }
  }
};

// Validation middleware
export class ValidationMiddleware {
  constructor(schema) {
    this.schema = schema;
    this.errors = {};
    this.sanitizedData = {};
  }

  // Validate a single field
  validateField(fieldName, value, fieldSchema = null) {
    const schema = fieldSchema || this.schema[fieldName];
    if (!schema) {
      return { isValid: true, value };
    }

    // Check if field is required
    if (schema.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return {
        isValid: false,
        error: `${fieldName} is required`,
        value
      };
    }

    // Skip validation if not required and empty
    if (!schema.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return { isValid: true, value };
    }

    // Sanitize value first
    let sanitizedValue = value;
    if (schema.sanitizer && typeof value === 'string') {
      sanitizedValue = schema.sanitizer(value);
    }

    // Validate sanitized value
    if (schema.validator) {
      const validationResult = schema.validator(sanitizedValue);
      if (!validationResult.isValid) {
        return {
          ...validationResult,
          value: sanitizedValue
        };
      }
    }

    return {
      isValid: true,
      value: sanitizedValue
    };
  }

  // Validate entire data object
  validateData(data) {
    this.errors = {};
    this.sanitizedData = {};
    let isValid = true;

    // Validate each field in the schema
    for (const [fieldName, fieldSchema] of Object.entries(this.schema)) {
      const fieldValue = data[fieldName];
      const result = this.validateField(fieldName, fieldValue, fieldSchema);

      if (result.isValid) {
        this.sanitizedData[fieldName] = result.value;
      } else {
        this.errors[fieldName] = result.error;
        isValid = false;
      }
    }

    // Include any additional fields not in schema (with basic sanitization)
    for (const [key, value] of Object.entries(data)) {
      if (!this.schema[key] && typeof value === 'string') {
        this.sanitizedData[key] = sanitization.userInput(value);
      } else if (!this.schema[key]) {
        this.sanitizedData[key] = value;
      }
    }

    // Log validation attempt
    auditLog.log('input_validation', {
      fields: Object.keys(data),
      valid: isValid,
      errors: Object.keys(this.errors)
    });

    return {
      isValid,
      errors: this.errors,
      data: this.sanitizedData
    };
  }

  // Get errors
  getErrors() {
    return this.errors;
  }

  // Get sanitized data
  getSanitizedData() {
    return this.sanitizedData;
  }

  // Check if specific field has error
  hasError(fieldName) {
    return fieldName in this.errors;
  }

  // Get error for specific field
  getError(fieldName) {
    return this.errors[fieldName];
  }
}

// Convenience functions for common validation scenarios
export const validateUserInput = (data) => {
  const validator = new ValidationMiddleware(validationSchemas.user);
  return validator.validateData(data);
};

export const validateDealInput = (data) => {
  const validator = new ValidationMiddleware(validationSchemas.deal);
  return validator.validateData(data);
};

export const validateFileUpload = (file, type = 'document') => {
  const validator = new ValidationMiddleware(validationSchemas.file);
  return validator.validateField(type, file);
};

export const validateContentInput = (data) => {
  const validator = new ValidationMiddleware(validationSchemas.content);
  return validator.validateData(data);
};

export const validateSearchInput = (data) => {
  const validator = new ValidationMiddleware(validationSchemas.search);
  return validator.validateData(data);
};

// React hook for form validation
export const useFormValidator = (schemaName) => {
  const schema = validationSchemas[schemaName];
  if (!schema) {
    throw new Error(`Unknown validation schema: ${schemaName}`);
  }

  const validator = new ValidationMiddleware(schema);

  return {
    validate: (data) => validator.validateData(data),
    validateField: (fieldName, value) => validator.validateField(fieldName, value),
    getErrors: () => validator.getErrors(),
    getSanitizedData: () => validator.getSanitizedData(),
    hasError: (fieldName) => validator.hasError(fieldName),
    getError: (fieldName) => validator.getError(fieldName)
  };
};

// Security-focused validation for API inputs
export const validateApiInput = (data, allowedFields = []) => {
  const sanitizedData = {};
  const errors = {};

  // Only allow specified fields
  for (const field of allowedFields) {
    if (field in data) {
      const value = data[field];
      
      // Basic sanitization for all API inputs
      if (typeof value === 'string') {
        sanitizedData[field] = sanitization.userInput(value);
      } else if (typeof value === 'number') {
        sanitizedData[field] = isNaN(value) ? null : value;
      } else if (typeof value === 'boolean') {
        sanitizedData[field] = Boolean(value);
      } else {
        // Reject complex objects for security
        errors[field] = 'Invalid data type';
      }
    }
  }

  // Log API validation
  auditLog.log('api_input_validation', {
    allowedFields,
    providedFields: Object.keys(data),
    sanitizedFields: Object.keys(sanitizedData),
    errors: Object.keys(errors)
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: sanitizedData
  };
};

// CSRF token validation
export const validateCSRFToken = (token, expectedToken) => {
  if (!token || !expectedToken) {
    auditLog.log('csrf_validation_failed', { reason: 'missing_token' });
    return false;
  }

  if (token !== expectedToken) {
    auditLog.log('csrf_validation_failed', { reason: 'token_mismatch' });
    return false;
  }

  return true;
};

// Rate limiting check
export const checkRateLimit = (identifier, action = 'general') => {
  const limits = {
    login: { max: 5, window: 15 * 60 * 1000 }, // 5 attempts per 15 minutes
    api: { max: 100, window: 60 * 1000 }, // 100 requests per minute
    upload: { max: 10, window: 60 * 1000 }, // 10 uploads per minute
    general: { max: 50, window: 60 * 1000 } // 50 actions per minute
  };

  const limit = limits[action] || limits.general;
  const key = `${identifier}_${action}`;

  const result = window.rateLimit?.check(key, limit.max, limit.window) || { allowed: true };
  
  if (!result.allowed) {
    auditLog.log('rate_limit_exceeded', {
      identifier,
      action,
      limit: limit.max,
      window: limit.window
    });
  }

  return result;
};

export default {
  validationSchemas,
  ValidationMiddleware,
  validateUserInput,
  validateDealInput,
  validateFileUpload,
  validateContentInput,
  validateSearchInput,
  validateApiInput,
  validateCSRFToken,
  checkRateLimit,
  useFormValidator
};