import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const STORAGE_KEY = 'taxi_amigo_supabase_credentials';

export const getStoredSupabaseConfig = (): SupabaseConfig => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  if (envUrl && envKey && !envUrl.includes('your-project-id') && !envKey.includes('your-anon-public-key')) {
    return { url: envUrl.trim(), anonKey: envKey.trim() };
  }

  try {
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
      }
    }
  } catch (e) {
    console.error('Error reading stored supabase config', e);
  }

  return { url: '', anonKey: '' };
};

export const saveSupabaseConfig = (url: string, anonKey: string): boolean => {
  try {
    const cleanUrl = url.trim();
    const cleanKey = anonKey.trim();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
    
    // Reinitialize client
    initSupabaseClient();
    return true;
  } catch (e) {
    console.error('Error saving supabase config', e);
    return false;
  }
};

export const clearSupabaseConfig = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  cachedClient = null;
};

let cachedClient: SupabaseClient | null = null;

export const initSupabaseClient = (): SupabaseClient | null => {
  const config = getStoredSupabaseConfig();
  if (config.url && config.anonKey) {
    try {
      cachedClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return cachedClient;
    } catch (err) {
      console.error('Failed to create Supabase client', err);
      cachedClient = null;
      return null;
    }
  }
  cachedClient = null;
  return null;
};

// Initial run
initSupabaseClient();

export const getSupabase = (): SupabaseClient | null => {
  if (!cachedClient) {
    return initSupabaseClient();
  }
  return cachedClient;
};

export const isSupabaseConfigured = (): boolean => {
  const config = getStoredSupabaseConfig();
  return Boolean(config.url && config.anonKey);
};

export const supabase = getSupabase();
