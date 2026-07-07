import { createClient } from "@supabase/supabase-js";

// FINSLOPE Supabase project — publishable anon key, safe in client code.
export const SUPA_URL = "https://ficxipbgmudshjnzivqg.supabase.co";
export const SUPA_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZpY3hpcGJnbXVkc2hqbnppdnFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwNTc4MzgsImV4cCI6MjA5ODYzMzgzOH0.6pV78gPCvYukz9wvSzhC9XOcOJjl_V9Z53TBWEkq5b8";

export const supabase = createClient(SUPA_URL, SUPA_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
