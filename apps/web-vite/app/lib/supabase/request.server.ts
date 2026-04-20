import { getRequestHeader } from "@tanstack/react-start/server";
import { createSupabaseServerClient } from "./server";

/**
 * Returns a request-scoped Supabase server client for server-only modules.
 */
export async function createRequestSupabaseServerClient() {
  try {
    return createSupabaseServerClient(getRequestHeader("cookie") ?? undefined);
  } catch (error) {
    // Test and CLI contexts do not always have a TanStack Start request event.
    // Falling back to a cookie-less server client keeps server-only helpers usable there.
    if (
      error instanceof Error &&
      error.message.includes("No StartEvent found in AsyncLocalStorage")
    ) {
      return createSupabaseServerClient();
    }
    throw error;
  }
}
