/**
 * Jest mock for src/utils/supabase.js to avoid ESM import.meta/env usage during unit tests.
 * Provides minimal stubbed API surface that callers expect.
 */
export const supabase = {
  from: () => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: { ok: true }, error: null }),
    update: () => Promise.resolve({ data: { ok: true }, error: null }),
    upsert: () => Promise.resolve({ data: { ok: true }, error: null })
  }),
  auth: {
    getUser: async () => ({ data: { user: null }, error: null })
  }
};
