/**
 * Safe Lucide icon re-exports with fallbacks for non-existent names used in legacy configs.
 * Any icon not present upstream can be shimmed here to avoid runtime import errors.
 */
export * from 'lucide-react';

// Provide fallbacks for legacy/non-existent icons
export { Workflow as Pipeline } from 'lucide-react';
