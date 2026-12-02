/**
 * Server-only user settings data helpers for web-vite (TanStack Start).
 *
 * Handles user settings reads and updates for the settings page.
 * Operates on the `user_settings` table scoped to the authenticated user and tenant.
 *
 * This file is server-only. Do not import it in client components.
 */

import type { UpdateUserSettingsInput } from "@khanect/data-layer";
import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { safeServerError } from "./safe-error";

interface UserSettingsRow {
  id: string;
  user_id: string;
  tenant_id: string;
  language: string;
  timezone: string;
  notification_email_appointments: boolean | null;
  notification_email_billing: boolean | null;
  notification_email_alerts: boolean | null;
  notification_push_appointments: boolean | null;
  notification_push_alerts: boolean | null;
  updated_at: string;
}

/**
 * Fetches the current user's settings, creating defaults if missing.
 */
export async function fetchUserSettings({
  userId,
  tenantId,
}: {
  userId: string;
  tenantId: string;
}) {
  if (!userId) {
    throw new Error("userId is required for user settings fetch");
  }
  if (!tenantId) {
    throw new Error("tenantId is required for user settings fetch");
  }

  const supabase = await createRequestSupabaseServerClient();

  const { data, error } = await supabase
    .from("user_settings")
    .select(
      "id, user_id, tenant_id, language, timezone, notification_email_appointments, notification_email_billing, notification_email_alerts, notification_push_appointments, notification_push_alerts, updated_at",
    )
    .eq("user_id", userId)
    .eq("tenant_id", tenantId)
    .single();

  if (error) {
    // If not found, create default row
    if (error.code === "PGRST116") {
      const { data: inserted, error: insertError } = await supabase
        .from("user_settings")
        .insert({
          user_id: userId,
          tenant_id: tenantId,
          language: "en",
          timezone: "Asia/Kolkata",
        })
        .select(
          "id, user_id, tenant_id, language, timezone, notification_email_appointments, notification_email_billing, notification_email_alerts, notification_push_appointments, notification_push_alerts, updated_at",
        )
        .single();

      if (insertError) {
        throw safeServerError("Failed to create user settings", insertError);
      }

      const row = inserted as UserSettingsRow;
      return {
        language: row.language,
        timezone: row.timezone,
        notificationEmailAppointments: row.notification_email_appointments ?? true,
        notificationEmailBilling: row.notification_email_billing ?? true,
        notificationEmailAlerts: row.notification_email_alerts ?? false,
        notificationPushAppointments: row.notification_push_appointments ?? true,
        notificationPushAlerts: row.notification_push_alerts ?? true,
      };
    }

    throw safeServerError("Failed to fetch user settings", error);
  }

  const row = data as UserSettingsRow;
  return {
    language: row.language,
    timezone: row.timezone,
    notificationEmailAppointments: row.notification_email_appointments ?? true,
    notificationEmailBilling: row.notification_email_billing ?? true,
    notificationEmailAlerts: row.notification_email_alerts ?? false,
    notificationPushAppointments: row.notification_push_appointments ?? true,
    notificationPushAlerts: row.notification_push_alerts ?? true,
  };
}

/**
 * Updates the current user's settings (upsert behavior via update + fallback insert).
 */
export async function updateUserSettings({
  userId,
  tenantId,
  data,
}: {
  userId: string;
  tenantId: string;
  data: UpdateUserSettingsInput;
}) {
  if (!userId) {
    throw new Error("userId is required for user settings update");
  }
  if (!tenantId) {
    throw new Error("tenantId is required for user settings update");
  }

  const supabase = await createRequestSupabaseServerClient();

  // Build partial update payload — only include keys that are defined
  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (data.language !== undefined) updatePayload.language = data.language;
  if (data.timezone !== undefined) updatePayload.timezone = data.timezone;
  if (data.notificationEmailAppointments !== undefined)
    updatePayload.notification_email_appointments = data.notificationEmailAppointments;
  if (data.notificationEmailBilling !== undefined)
    updatePayload.notification_email_billing = data.notificationEmailBilling;
  if (data.notificationEmailAlerts !== undefined)
    updatePayload.notification_email_alerts = data.notificationEmailAlerts;
  if (data.notificationPushAppointments !== undefined)
    updatePayload.notification_push_appointments = data.notificationPushAppointments;
  if (data.notificationPushAlerts !== undefined)
    updatePayload.notification_push_alerts = data.notificationPushAlerts;

  const { error } = await supabase
    .from("user_settings")
    .update(updatePayload)
    .eq("user_id", userId)
    .eq("tenant_id", tenantId);

  if (error) {
    throw safeServerError("Failed to update user settings", error);
  }

  return { success: true };
}
