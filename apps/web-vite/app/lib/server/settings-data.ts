/**
 * Server-only settings data helpers for web-vite (TanStack Start).
 *
 * Handles user profile reads and updates for the settings page.
 * Operates on the `profiles` table scoped to the authenticated user.
 *
 * This file is server-only. Do not import it in client components.
 */

import type { UpdateProfileInput, UpdateReminderSettingsInput, UpdateIntegrationSettingsInput } from "@khanect/data-layer";
import { createRequestSupabaseServerClient } from "../supabase/request.server";

interface ProfileRow {
  id: string;
  full_name: string | null;
  role: string | null;
  is_super_admin: boolean | null;
  reminder_appointment_hours: number | null;
  reminder_medication_hours: number | null;
  reminder_task_hours: number | null;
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
    .select("id, full_name, role, is_super_admin, reminder_appointment_hours, reminder_medication_hours, reminder_task_hours")
    .eq("id", userId)
    .single();

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`);

  const row = data as ProfileRow;
  return {
    fullName: row.full_name ?? "",
    reminderAppointmentHours: row.reminder_appointment_hours ?? 24,
    reminderMedicationHours: row.reminder_medication_hours ?? 12,
    reminderTaskHours: row.reminder_task_hours ?? 2,
  };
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

  if (error) throw new Error(`Failed to update reminder settings: ${error.message}`);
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

  if (error) throw new Error(`Failed to fetch integration settings: ${error.message}`);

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

  if (error) throw new Error(`Failed to update integration settings: ${error.message}`);
  return { success: true };
}
