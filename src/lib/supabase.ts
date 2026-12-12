'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Connection to the Supabase backend. Set these in .env.local (see .env.example):
 *   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * Without them the site runs in preview mode: everything is kept in this browser only.
 *
 * Only the public (publishable / anon) key belongs here. It is safe in the browser because
 * every table is protected by the rules in supabase/migrations. Never use the secret key here.
 */
import { backendEnabled, SUPABASE_KEY, SUPABASE_URL } from './backend-config';

export { backendEnabled };

let client: SupabaseClient | null = null;

/** The Supabase client, or null in preview mode or during the server render. */
export function getSupabase(): SupabaseClient | null {
  if (!backendEnabled || typeof window === 'undefined') return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}

export const PHOTO_BUCKET = 'report-photos';
