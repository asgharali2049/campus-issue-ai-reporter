import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase";

export function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase server configuration is incomplete.");
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey);
}
