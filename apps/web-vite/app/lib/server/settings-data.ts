/**
 * Server-only settings data helpers for web-vite (TanStack Start).
 *
 * Handles user profile reads and updates for the settings page.
 * Operates on the `profiles` table scoped to the authenticated user.
 *
 * This file is server-only. Do not import it in client components.
 */

import type {
  UpdateProfileInput,
  UpdateReminderSettingsInput,
  UpdateIntegrationSettingsInput,
} from "@khanect/data-layer";
import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { createSupabaseServiceClient } from "../supabase/server";
import { safeServerError } from "./safe-error";

interface ProfileRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string | null;
  is_super_admin: boolean | null;
  reminder_appointment_hours: number | null;
  reminder_medication_hours: number | null;
  reminder_task_hours: number | null;
}

/**
 * Fetches the current user's profile for pre-filling the settings form.
 * Also resolves email from the public.users view (mirrors auth.users).
 */
export async function fetchUserProfile({ userId }: { userId: string }) {
  if (!userId) {
    throw new Error("userId is required for profile fetch");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, avatar_url, role, is_super_admin, reminder_appointment_hours, reminder_medication_hours, reminder_task_hours",
    )
    .eq("id", userId)
    .single();

  if (error) throw safeServerError("Failed to fetch profile", error);

  const row = data as ProfileRow;

  // Fetch email from public.users view (auth.users mirror)
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("email")
    .eq("id", userId)
    .single();

  if (userError) {
    // Non-fatal: email is display-only
    console.warn("Failed to fetch user email:", userError.message);
  }

  return {
    fullName: row.full_name ?? "",
    avatarUrl: row.avatar_url ?? "",
    email: (userData as { email?: string } | null)?.email ?? "",
    reminderAppointmentHours: row.reminder_appointment_hours ?? 24,
    reminderMedicationHours: row.reminder_medication_hours ?? 12,
    reminderTaskHours: row.reminder_task_hours ?? 2,
  };
}

/**
 * Updates the current user's profile (full name and avatar URL) in the profiles table.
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
  const update: Record<string, unknown> = { full_name: data.fullName };
  if (data.avatarUrl !== undefined) update.avatar_url = data.avatarUrl || null;

  const { error } = await supabase.from("profiles").update(update).eq("id", userId);

  if (error) throw safeServerError("Failed to update profile", error);
  return { success: true };
}

const AVATAR_BUCKET = "avatars";
const TWO_MB = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function getImageExtension(contentType: string): string {
  switch (contentType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "jpg";
  }
}

/**
 * Validates and uploads an avatar image to Supabase Storage.
 * Returns the public URL of the uploaded avatar.
 */
export async function uploadAvatarToStorage({
  userId,
  fileBase64,
  contentType,
}: {
  userId: string;
  fileBase64: string;
  contentType: string;
}): Promise<string> {
  if (!userId) {
    throw new Error("userId is required for avatar upload");
  }

  if (!ALLOWED_AVATAR_TYPES.includes(contentType)) {
    throw new Error(`Invalid file type. Allowed: ${ALLOWED_AVATAR_TYPES.join(", ")}`);
  }

  const buffer = Buffer.from(fileBase64, "base64");
  if (buffer.byteLength > TWO_MB) {
    throw new Error("File size exceeds 2MB limit");
  }

  const ext = getImageExtension(contentType);
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, buffer, { contentType, upsert: true });

  if (error) {
    throw safeServerError("Failed to upload avatar", error);
  }

  const { data: publicUrlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);

  if (!publicUrlData?.publicUrl) {
    throw new Error("Failed to get public URL for uploaded avatar");
  }

  return publicUrlData.publicUrl;
}

/**
 * Updates the current user's reminder settings in the profiles table.
 */
export async function updateUserReminderSettings({
  userId,
  data,
}: {
  userId: string;
  data: UpdateReminderSettingsInput;
}) {
  if (!userId) {
    throw new Error("userId is required for reminder settings update");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      reminder_appointment_hours: data.reminderAppointmentHours,
      reminder_medication_hours: data.reminderMedicationHours,
      reminder_task_hours: data.reminderTaskHours,
    })
    .eq("id", userId);

  if (error) throw safeServerError("Failed to update reminder settings", error);
  return { success: true };
}

interface IntegrationSettingsRow {
  integration_webhook_url: string | null;
  integration_webhook_enabled: boolean | null;
  integration_api_key: string | null;
}

/**
 * Fetches the current user's integration settings.
 */
export async function fetchIntegrationSettings({ userId }: { userId: string }) {
  if (!userId) {
    throw new Error("userId is required for integration settings fetch");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("integration_webhook_url, integration_webhook_enabled, integration_api_key")
    .eq("id", userId)
    .single();

  if (error) throw safeServerError("Failed to fetch integration settings", error);

  const row = data as IntegrationSettingsRow;
  return {
    webhookUrl: row.integration_webhook_url ?? "",
    webhookEnabled: row.integration_webhook_enabled ?? false,
    apiKey: row.integration_api_key ?? "",
  };
}

/**
 * Updates the current user's integration settings in the profiles table.
 */
export async function updateIntegrationSettings({
  userId,
  data,
}: {
  userId: string;
  data: UpdateIntegrationSettingsInput;
}) {
  if (!userId) {
    throw new Error("userId is required for integration settings update");
  }

  const supabase = await createRequestSupabaseServerClient();
  const update: Record<string, unknown> = {};
  if (data.webhookUrl !== undefined) update.integration_webhook_url = data.webhookUrl || null;
  if (data.webhookEnabled !== undefined) update.integration_webhook_enabled = data.webhookEnabled;
  if (data.apiKey !== undefined) update.integration_api_key = data.apiKey || null;

  const { error } = await supabase.from("profiles").update(update).eq("id", userId);

  if (error) throw safeServerError("Failed to update integration settings", error);
  return { success: true };
}
