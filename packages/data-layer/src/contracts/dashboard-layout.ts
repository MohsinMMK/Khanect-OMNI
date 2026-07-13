import * as v from 'valibot'

/** RGL layout item. min/max are optional but applied from widget registry at runtime. */
export const DashboardLayoutItemSchema = v.object({
  i: v.string(),
  x: v.number(),
  y: v.number(),
  w: v.number(),
  h: v.number(),
  static: v.optional(v.boolean()),
  minW: v.optional(v.number()),
  minH: v.optional(v.number()),
  maxW: v.optional(v.number()),
  maxH: v.optional(v.number()),
})

export const DashboardLayoutsSchema = v.object({
  lg: v.array(DashboardLayoutItemSchema),
  md: v.optional(v.array(DashboardLayoutItemSchema)),
  sm: v.optional(v.array(DashboardLayoutItemSchema)),
})

export const DashboardLayoutValueSchema = v.object({
  version: v.number(),
  layouts: DashboardLayoutsSchema,
  visibleWidgets: v.array(v.string()),
})

export const UpdateDashboardLayoutInputSchema = DashboardLayoutValueSchema

export type DashboardLayoutItem = v.InferOutput<typeof DashboardLayoutItemSchema>
export type DashboardLayouts = v.InferOutput<typeof DashboardLayoutsSchema>
export type DashboardLayoutValue = v.InferOutput<typeof DashboardLayoutValueSchema>
export type UpdateDashboardLayoutInput = v.InferOutput<typeof UpdateDashboardLayoutInputSchema>
