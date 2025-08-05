// Env shim to access Vite-style variables in Node/Jest and browser
export function getEnvVar(key, fallback = undefined) {
  // Prefer Node/Jest env
  if (typeof process !== 'undefined' && process.env && typeof process.env[key] !== 'undefined') {
    return process.env[key];
  }
  
  // Try to read from import.meta.env when available (Vite)
  // Use try-catch to handle Jest environment gracefully  
  try {
    // Check if we're in a browser/Vite environment and import.meta is available
    if (typeof window !== 'undefined' && typeof import.meta !== 'undefined' && import.meta.env) {
      if (typeof import.meta.env[key] !== 'undefined') {
        return import.meta.env[key];
      }
    }
  } catch (error) {
    // Silently ignore - we're likely in Jest/Node environment where import.meta is not available
  }
  
  return fallback;
}
