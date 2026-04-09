/**
 * Server-only settings data helpers for web-vite (TanStack Start).
 *
 * Handles user profile reads and updates for the settings page.
 * Operates on the `profiles` table scoped to the authenticated user.
 *
 * This file is server-only. Do not import it in client components.
 */

import type { UpdateProfileInput } from "@khanect/data-layer";
import { createRequestSupabaseServerClient } from "../supabase/request.server";

interface ProfileRow {
  id: string;
  full_name: string | null;
  role: string | null;
  is_super_admin: boolean | null;
}

/**
 * Fetches the current user's profile for pre-filling the settings form.
 */
export async function fetchUserProfile({ userId }: { userId: string }) {
  if (!userId) {
    throw new Error("userId is required for profile fetch");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_super_admin")
    .eq("id", userId)
    .single();

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`);

  const row = data as ProfileRow;
  return { fullName: row.full_name ?? "" };
}

/**
 * Updates the current user's full name in the profiles table.
 */
export async function updateUserProfile({
  userId,
  data,
}: {
  userId: string;
  data: UpdateProfileInput;
}) {
  if (!userId) {
    throw new Error("userId is required for profile update");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: data.fullName })
    .eq("id", userId);

  if (error) throw new Error(`Failed to update profile: ${error.message}`);
  return { success: true };
}
