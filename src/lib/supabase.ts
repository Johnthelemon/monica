import { createClient } from '@supabase/supabase-js';

// Public project values – safe to ship in the app. Access is controlled by
// row-level security in supabase/migrations.
const SUPABASE_URL = 'https://dhfryvzyqhdsbtfbufnz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_MBR2TrWyJ3rIq_53rUgPBw_MDdZUu8V';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});
