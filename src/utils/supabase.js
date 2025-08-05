import { createClient } from '@supabase/supabase-js';
import { getEnvVar } from './env.js';
import databaseResilience from './databaseResilience.js';

const supabaseUrl = getEnvVar('VITE_SUPABASE_URL');
const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY');
const isDemoMode = getEnvVar('VITE_DEMO_MODE') === 'true';

// Check if we're in demo mode or have valid Supabase credentials
const hasValidCredentials = supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('demo-project') && 
  !supabaseAnonKey.includes('demo-key');

let supabase = null;

if (hasValidCredentials) {
  // Create real Supabase client
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  // Initialize database resilience
  databaseResilience.init(supabase);
} else if (isDemoMode) {
  // Create mock Supabase client for demo mode
  if (getEnvVar('DEV')) {
    console.log('🚀 mad lab running in DEMO MODE - Authentication disabled');
  }
  supabase = {
    auth: {
      getSession: () => Promise.resolve({ 
        data: { 
          session: { 
            user: { id: 'demo-user', email: 'demo@cpp.com', user_metadata: { name: 'Demo User' } },
            access_token: 'demo-token' 
          } 
        }, 
        error: null 
      }),
      signInWithPassword: ({ email }) => Promise.resolve({
        data: { 
          user: { id: 'demo-user', email, user_metadata: { name: 'Demo User' } },
          session: { access_token: 'demo-token' }
        },
        error: null
      }),
      signUp: ({ email }) => Promise.resolve({
        data: {
          user: { id: 'demo-user', email, user_metadata: { name: 'Demo User' } },
          session: { access_token: 'demo-token' }
        },
        error: null
      }),
      signOut: () => Promise.resolve({ error: null }),
      onAuthStateChange: (callback) => {
        // Simulate auth state change for demo mode
        setTimeout(() => {
          callback('SIGNED_IN', {
            user: { id: 'demo-user', email: 'demo@cpp.com', user_metadata: { name: 'Demo User' } },
            access_token: 'demo-token'
          });
        }, 100);
        return { data: { subscription: { unsubscribe: () => {} } } };
      }
    },
    from: (table) => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ 
            data: { 
              id: 'demo-user', 
              name: 'Demo User', 
              role: 'admin',
              email: 'demo@cpp.com' 
            }, 
            error: null 
          })
        })
      }),
      insert: () => Promise.resolve({ data: [], error: null }),
      update: () => Promise.resolve({ data: [], error: null }),
      delete: () => Promise.resolve({ data: [], error: null })
    })
  };
} else {
  // Fallback to demo mode when environment variables are missing
  if (import.meta.env?.DEV) {
    console.warn('⚠️ Missing Supabase environment variables - falling back to DEMO MODE');
  }
  supabase = {
    auth: {
      getSession: () => Promise.resolve({ 
        data: { 
          session: { 
            user: { id: 'demo-user', email: 'demo@cpp.com', user_metadata: { name: 'Demo User' } },
            access_token: 'demo-token' 
          } 
        }, 
        error: null 
      }),
      signInWithPassword: ({ email }) => Promise.resolve({
        data: { 
          user: { id: 'demo-user', email, user_metadata: { name: 'Demo User' } },
          session: { access_token: 'demo-token' }
        },
        error: null
      }),
      signUp: ({ email }) => Promise.resolve({
        data: {
          user: { id: 'demo-user', email, user_metadata: { name: 'Demo User' } },
          session: { access_token: 'demo-token' }
        },
        error: null
      }),
      signOut: () => Promise.resolve({ error: null }),
      onAuthStateChange: (callback) => {
        // Simulate auth state change for demo mode
        setTimeout(() => {
          callback('SIGNED_IN', {
            user: { id: 'demo-user', email: 'demo@cpp.com', user_metadata: { name: 'Demo User' } },
            access_token: 'demo-token'
          });
        }, 100);
        return { data: { subscription: { unsubscribe: () => {} } } };
      }
    },
    from: (table) => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ 
            data: { 
              id: 'demo-user', 
              name: 'Demo User', 
              role: 'admin',
              email: 'demo@cpp.com' 
            }, 
            error: null 
          })
        })
      }),
      insert: () => Promise.resolve({ data: [], error: null }),
      update: () => Promise.resolve({ data: [], error: null }),
      delete: () => Promise.resolve({ data: [], error: null })
    })
  };
}

export { supabase };

export default supabase;