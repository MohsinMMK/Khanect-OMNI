/**
 * Helper to call server functions with JWT authentication.
 *
 * This solves the cross-origin cookie issue in development where
 * Supabase cookies (set on db.khanect.com) aren't sent to localhost server functions.
 *
 * Usage:
 *   const result = await withAuth(listPatientsServerFn)({ page: 1 });
 */

import { createSupabaseBrowserClient } from "../supabase/client";

/**
 * Wraps a server function to include the JWT token in the Authorization header.
 */
export async function withAuth<TFn extends (input: any, options?: any) => Promise<any>>(
  serverFn: TFn,
): Promise<(input: Parameters<TFn>[0]) => ReturnType<TFn>> {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    const error = new Error("No active session - please log in");
    (error as Error & { statusCode: number }).statusCode = 401;
    throw error;
  }

  return (input: Parameters<TFn>[0]) => {
    // TanStack Start server functions accept a second options parameter with headers
    return serverFn(input, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }) as ReturnType<TFn>;
  };
}

/**
 * Directly calls a server function with the current JWT token.
 * Simpler alternative to withAuth for one-off calls.
 */
export async function callWithAuth<TFn extends (input: any, options?: any) => Promise<any>>(
  serverFn: TFn,
  input: Parameters<TFn>[0],
): Promise<ReturnType<TFn>> {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    const error = new Error("No active session - please log in");
    (error as Error & { statusCode: number }).statusCode = 401;
    throw error;
  }

  return serverFn(input, {
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  }) as ReturnType<TFn>;
}
