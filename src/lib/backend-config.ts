/**
 * Whether the Supabase backend is configured (see .env.example). Readable on the server and in the browser.
 * Without these values the site runs in preview mode: everything is kept in the browser only.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const backendEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);
