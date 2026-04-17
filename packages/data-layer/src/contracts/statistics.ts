import * as v from 'valibot'

const OptionalNumberSchema = v.optional(v.pipe(v.number(), v.minValue(0)))

export const DashboardStatsSchema = v.object({
  patientCount: v.pipe(v.number(), v.minValue(0)),
  appointmentsTodayCount: v.pipe(v.number(), v.minValue(0)),
  staffCount: v.pipe(v.number(), v.minValue(0)),
  revenueThisMonth: OptionalNumberSchema,
})

export const parseDashboardStats = v.parser(DashboardStatsSchema)
export const safeParseDashboardStats = (input: unknown) =>
  v.safeParse(DashboardStatsSchema, input)

export type DashboardStats = v.InferOutput<typeof DashboardStatsSchema>

// ---- Analytics Contracts ----

export const DailyBedOccupancySchema = v.object({
  date: v.string(),
  ward_id: v.optional(v.string()),
  ward_name: v.optional(v.string()),
  total_beds: v.number(),
  occupied_beds: v.number(),
  occupancy_rate: v.number(),
})

export const ForecastDaySchema = v.object({
  date: v.string(),
  predicted_rate: v.number(),
  lower_bound: v.number(),
  upper_bound: v.number(),
  confidence: v.number(),
})

export const BedOccupancyForecastSchema = v.object({
  generated_at: v.string(),
  tenant_id: v.string(),
  ward_id: v.optional(v.string()),
  ward_name: v.optional(v.string()),
  historical: v.array(DailyBedOccupancySchema),
  forecast: v.array(ForecastDaySchema),
  accuracy_score: v.number(),
})

export const RevenueLeakagePatternSchema = v.object({
  id: v.string(),
  pattern_type: v.string(),
  severity: v.string(),
  title: v.string(),
  description: v.string(),
  amount_at_risk: v.number(),
  count: v.number(),
  patient_id: v.optional(v.string()),
  patient_name: v.optional(v.string()),
  detected_at: v.string(),
})

export const RevenueLeakageReportSchema = v.object({
  generated_at: v.string(),
  tenant_id: v.string(),
  period_start: v.string(),
  period_end: v.string(),
  total_patterns: v.number(),
  total_at_risk: v.number(),
  patterns: v.array(RevenueLeakagePatternSchema),
  patterns_by_type: v.record(v.string(), v.number()),
})

export const VoiceEscalationMetricsSchema = v.object({
  generated_at: v.string(),
  tenant_id: v.string(),
  period_start: v.string(),
  period_end: v.string(),
  total_escalations: v.number(),
  avg_time_to_escalation_sec: v.number(),
  escalation_rate: v.number(),
  p0_cases_resolved: v.number(),
  p0_cases_open: v.number(),
  trend_vs_last_period: v.number(),
})

export type DailyBedOccupancy = v.InferOutput<typeof DailyBedOccupancySchema>
export type ForecastDay = v.InferOutput<typeof ForecastDaySchema>
export type BedOccupancyForecast = v.InferOutput<typeof BedOccupancyForecastSchema>
export type RevenueLeakagePattern = v.InferOutput<typeof RevenueLeakagePatternSchema>
export type RevenueLeakageReport = v.InferOutput<typeof RevenueLeakageReportSchema>
export type VoiceEscalationMetrics = v.InferOutput<typeof VoiceEscalationMetricsSchema>
