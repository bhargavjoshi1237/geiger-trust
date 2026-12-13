import { createBrowserClient } from "@supabase/ssr";
import { PRODUCT_SCHEMA, suiteCookieOptions } from "../workspace/model.mjs";
import { trackSupabaseFetch } from "./activity";

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

// Browser client on the parent suite's cookie session, defaulting PostgREST calls to the product schema.
export function createClient() {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      db: { schema: PRODUCT_SCHEMA },
      global: { fetch: trackSupabaseFetch },
      cookieOptions: suiteCookieOptions(process.env.NEXT_PUBLIC_COOKIE_DOMAIN, process.env.NODE_ENV === "production"),
    },
  );
}
