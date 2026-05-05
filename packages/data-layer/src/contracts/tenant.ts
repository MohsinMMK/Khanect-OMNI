import * as v from 'valibot'

const OptionalLabelSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const TenantProfileSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  fullName: OptionalLabelSchema,
  role: v.pipe(v.string(), v.minLength(1)),
  isSuperAdmin: v.optional(v.boolean()),
  status: v.optional(v.string()),
})

export const TenantRecordSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  name: v.pipe(v.string(), v.minLength(1)),
  slug: v.pipe(v.string(), v.minLength(1), v.regex(/^[a-z0-9-]+$/)),
})

export const TenantSessionSchema = v.object({
  tenantId: v.pipe(v.string(), v.uuid()),
  userId: v.pipe(v.string(), v.uuid()),
  tenant: TenantRecordSchema,
  profile: TenantProfileSchema,
})

export const TenantSessionInputSchema = v.pick(TenantSessionSchema, [
  'tenantId',
  'userId',
  'tenant',
  'profile',
])

export const parseTenantSession = v.parser(TenantSessionSchema)
export const safeParseTenantSession = (input: unknown) =>
  v.safeParse(TenantSessionSchema, input)

export type TenantProfile = v.InferOutput<typeof TenantProfileSchema>
export type TenantRecord = v.InferOutput<typeof TenantRecordSchema>
export type TenantSession = v.InferOutput<typeof TenantSessionSchema>
export type TenantSessionInput = v.InferInput<typeof TenantSessionInputSchema>

// --- Mutation schemas (Phase 31) ---

export const UpdateProfileInputSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(1, 'Name is required'), v.maxLength(200, 'Name too long')),
  avatarUrl: v.optional(v.pipe(v.string(), v.maxLength(2048, 'Avatar URL too long'))),
})

export type UpdateProfileInput = v.InferOutput<typeof UpdateProfileInputSchema>

// --- Integration settings schemas (WS-004) ---

export const UpdateIntegrationSettingsInputSchema = v.object({
  webhookUrl: v.optional(v.union([
    v.literal(''),
    v.pipe(v.string(), v.regex(/^https:\/\/.+/, 'URL must start with https://'), v.maxLength(2048)),
  ])),
  webhookEnabled: v.optional(v.boolean()),
  apiKey: v.optional(v.union([
    v.literal(''),
    v.pipe(v.string(), v.maxLength(500)),
  ])),
})

export type UpdateIntegrationSettingsInput = v.InferOutput<typeof UpdateIntegrationSettingsInputSchema>

// --- Reminder settings schema (WS-003) ---

export const UpdateReminderSettingsInputSchema = v.object({
  reminderAppointmentHours: v.pipe(v.number(), v.minValue(1), v.maxValue(48)),
  reminderMedicationHours: v.pipe(v.number(), v.minValue(1), v.maxValue(24)),
  reminderTaskHours: v.pipe(v.number(), v.minValue(1), v.maxValue(8)),
})

export type UpdateReminderSettingsInput = v.InferOutput<typeof UpdateReminderSettingsInputSchema>

// --- User settings schemas (WS-001 + WS-002) ---

export const UserSettingsSchema = v.object({
  language: v.optional(v.picklist(['en', 'hi', 'te']), 'en'),
  timezone: v.optional(v.picklist(['Asia/Kolkata', 'Asia/Dubai', 'UTC']), 'Asia/Kolkata'),
  notificationEmailAppointments: v.optional(v.boolean(), true),
  notificationEmailBilling: v.optional(v.boolean(), true),
  notificationEmailAlerts: v.optional(v.boolean(), false),
  notificationPushAppointments: v.optional(v.boolean(), true),
  notificationPushAlerts: v.optional(v.boolean(), true),
})

export const UpdateGeneralSettingsInputSchema = v.object({
  language: v.picklist(['en', 'hi', 'te']),
  timezone: v.picklist(['Asia/Kolkata', 'Asia/Dubai', 'UTC']),
})

export const UpdateNotificationSettingsInputSchema = v.object({
  notificationEmailAppointments: v.optional(v.boolean()),
  notificationEmailBilling: v.optional(v.boolean()),
  notificationEmailAlerts: v.optional(v.boolean()),
  notificationPushAppointments: v.optional(v.boolean()),
  notificationPushAlerts: v.optional(v.boolean()),
})

// Legacy combined schema (for backward compat)
export const UpdateUserSettingsInputSchema = v.object({
  language: v.optional(v.picklist(['en', 'hi', 'te'])),
  timezone: v.optional(v.picklist(['Asia/Kolkata', 'Asia/Dubai', 'UTC'])),
  notificationEmailAppointments: v.optional(v.boolean()),
  notificationEmailBilling: v.optional(v.boolean()),
  notificationEmailAlerts: v.optional(v.boolean()),
  notificationPushAppointments: v.optional(v.boolean()),
  notificationPushAlerts: v.optional(v.boolean()),
})

export type UserSettings = v.InferOutput<typeof UserSettingsSchema>
export type UpdateGeneralSettingsInput = v.InferOutput<typeof UpdateGeneralSettingsInputSchema>
export type UpdateNotificationSettingsInput = v.InferOutput<typeof UpdateNotificationSettingsInputSchema>
export type UpdateUserSettingsInput = v.InferOutput<typeof UpdateUserSettingsInputSchema>
