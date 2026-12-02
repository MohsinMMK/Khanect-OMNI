/**
 * SafeMessage (AGENTS.md "Errors") for server data layers and server functions.
 *
 * Supabase (PostgREST, Storage, GoTrue) and backend errors carry table names, constraints,
 * SQL states and sometimes row values. A server function's thrown Error message is serialized to
 * the browser, so it must never contain that text. Callers pass the raw error here: it is logged
 * server-side only, and the returned Error carries just the fixed, user-safe message.
 *
 * @example
 * if (error) throw safeServerError("Failed to load hospitals", error);
 */
export function safeServerError(safeMessage: string, cause: unknown): Error {
  console.error(`[server] ${safeMessage}:`, cause);
  return new Error(safeMessage);
}
