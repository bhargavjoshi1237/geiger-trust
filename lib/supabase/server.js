// Server-only Supabase client for feature queries and server actions; the runtime guard keeps it out of the browser.
if (typeof window !== "undefined") {
  throw new Error("lib/supabase/server.js is server-only and cannot run in the browser.");
}

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { PRODUCT_SCHEMA, suiteCookieOptions } from "../workspace/model.mjs";

// Per-request client acting as the signed-in suite user (RLS enforced); returns null when Supabase is not configured.
export async function createServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    db: { schema: PRODUCT_SCHEMA },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; the parent suite refreshes the session.
        }
      },
    },
    cookieOptions: suiteCookieOptions(process.env.NEXT_PUBLIC_COOKIE_DOMAIN, process.env.NODE_ENV === "production"),
  });
}
