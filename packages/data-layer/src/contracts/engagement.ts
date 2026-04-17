import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

// ---- Health Timeline ----

export const HealthTimelineEventTypeSchema = v.picklist([
  'visit',
  'prescription',
  'lab_result',
  'vital',
  'appointment',
  'discharge',
  'admission',
] as const)

export const HealthTimelineEventSchema = v.object({
  id: UuidSchema,
  patient_id: UuidSchema,
  type: HealthTimelineEventTypeSchema,
  date: v.string(),
  title: v.string(),
  description: v.optional(v.string()),
  metadata: v.optional(v.record(v.string(), v.unknown())),
  created_at: v.string(),
})

export const HealthTimelineResponseSchema = v.object({
  events: v.array(HealthTimelineEventSchema),
  patient_id: UuidSchema,
})

// ---- Appointment Reminders ----

export const ReminderTypeSchema = v.picklist(['sms', 'push', 'email'] as const)
export const ReminderStatusSchema = v.picklist(['scheduled', 'sent', 'failed', 'cancelled'] as const)

export const AppointmentReminderSchema = v.object({
  id: UuidSchema,
  patient_id: UuidSchema,
  appointment_id: UuidSchema,
  type: ReminderTypeSchema,
  status: ReminderStatusSchema,
  scheduled_at: v.string(),
  sent_at: v.optional(v.string()),
  content: v.optional(v.string()),
  created_at: v.string(),
})

export const ReminderListResponseSchema = v.object({
  reminders: v.array(AppointmentReminderSchema),
})

export const CreateReminderInputSchema = v.object({
  patient_id: UuidSchema,
  appointment_id: UuidSchema,
  type: ReminderTypeSchema,
  scheduled_at: v.string(),
  content: v.optional(v.string()),
})

export const UpdateReminderInputSchema = v.object({
  type: v.optional(ReminderTypeSchema),
  scheduled_at: v.optional(v.string()),
  status: v.optional(ReminderStatusSchema),
  content: v.optional(v.string()),
})

// ---- Health Education ----

export const EducationLanguageSchema = v.picklist(['en', 'te', 'hi'] as const)
export const EducationCategorySchema = v.picklist([
  'general',
  'diabetes',
  'hypertension',
  'cardiac',
  'maternal',
  'pediatric',
  'nutrition',
  'mental_health',
] as const)

export const HealthEducationArticleSchema = v.object({
  id: UuidSchema,
  title: v.string(),
  content: v.string(),
  language: EducationLanguageSchema,
  category: EducationCategorySchema,
  tags: v.optional(v.array(v.string())),
  author: v.optional(v.string()),
  published_at: v.string(),
  read_time_minutes: v.optional(v.number()),
})

export const HealthEducationListResponseSchema = v.object({
  articles: v.array(HealthEducationArticleSchema),
})

export const HealthEducationListInputSchema = v.object({
  language: v.optional(EducationLanguageSchema),
  category: v.optional(EducationCategorySchema),
})

// ---- Types ----

export type HealthTimelineEventType = v.InferOutput<typeof HealthTimelineEventTypeSchema>
export type HealthTimelineEvent = v.InferOutput<typeof HealthTimelineEventSchema>
export type HealthTimelineResponse = v.InferOutput<typeof HealthTimelineResponseSchema>

export type ReminderType = v.InferOutput<typeof ReminderTypeSchema>
export type ReminderStatus = v.InferOutput<typeof ReminderStatusSchema>
export type AppointmentReminder = v.InferOutput<typeof AppointmentReminderSchema>
export type ReminderListResponse = v.InferOutput<typeof ReminderListResponseSchema>
export type CreateReminderInput = v.InferOutput<typeof CreateReminderInputSchema>
export type UpdateReminderInput = v.InferOutput<typeof UpdateReminderInputSchema>

export type EducationLanguage = v.InferOutput<typeof EducationLanguageSchema>
export type EducationCategory = v.InferOutput<typeof EducationCategorySchema>
export type HealthEducationArticle = v.InferOutput<typeof HealthEducationArticleSchema>
export type HealthEducationListResponse = v.InferOutput<typeof HealthEducationListResponseSchema>
export type HealthEducationListInput = v.InferOutput<typeof HealthEducationListInputSchema>
