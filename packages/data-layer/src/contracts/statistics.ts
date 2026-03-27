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
