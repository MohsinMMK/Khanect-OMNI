import { createBrowserClient } from "@supabase/ssr";

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Creates a browser-side Supabase client with proper cookie handling.
 * 
 * The @supabase/ssr package requires cookie configuration for auth state
 * to persist across page reloads. Without this, getUser() will fail with
 * "Invariant failed: expected content-type header to be set" because
 * the auth session cannot be properly maintained.
 */
export function createSupabaseBrowserClient() {
  if (cachedClient) {
    return cachedClient;
  }

  let supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase configuration missing. Set the local public Supabase env values before signing in.",
    );
  }

  // Ensure URL doesn't have trailing slash (can cause routing issues)
  supabaseUrl = supabaseUrl.replace(/\/$/, "");

  console.log("[supabase-client] Creating browser client for:", supabaseUrl);

  cachedClient = createBrowserClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
    cookies: {
      getAll() {
        // Parse all cookies from document.cookie
        if (typeof document === "undefined") {
          return [];
        }
        return document.cookie.split(";").map((cookie) => {
          const [name, ...rest] = cookie.trim().split("=");
          return { name, value: rest.join("=") };
        });
      },
      setAll(cookies) {
        // Set cookies to persist auth state
        if (typeof document === "undefined") {
          return;
        }
        cookies.forEach((cookie) => {
          const cookieString = `${cookie.name}=${cookie.value}${cookie.options?.expires ? `; expires=${cookie.options.expires.toUTCString()}` : ""}${cookie.options?.path ? `; path=${cookie.options.path}` : "; path=/"}${cookie.options?.domain ? `; domain=${cookie.options.domain}` : ""}${cookie.options?.secure ? "; secure" : ""}${cookie.options?.sameSite ? `; samesite=${cookie.options.sameSite}` : ""}`;
          document.cookie = cookieString;
        });
      },
    },
  });
  
  return cachedClient;
}
