/**
 * Comprehensive Supabase mock with chainable thenable builders and simple in-memory store.
 */
import { createSupabaseClientMock } from './supabaseClient.mock.js';

export const supabase = createSupabaseClientMock();
