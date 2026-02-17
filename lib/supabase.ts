import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';

// Read values from expo `extra` (set in app.json) or environment.
const SUPABASE_URL =
  (Constants.expoConfig?.extra as any)?.SUPABASE_URL ?? process.env.SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY =
  (Constants.expoConfig?.extra as any)?.SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY ?? '';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn(
    '[supabase] Missing SUPABASE_URL or SUPABASE_ANON_KEY. Add them to app.json -> expo.extra or set env vars.'
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  // Persist auth session using AsyncStorage (React Native)
  auth: {
    storage: AsyncStorage as unknown as any,
    // persistSession defaults to true in supabase-js v2
  },
});

export default supabase;
