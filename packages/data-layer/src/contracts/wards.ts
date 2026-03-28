import * as v from 'valibot'

const OptionalNullableTextSchema = v.optional(v.nullable(v.string()))

export const WardBedSchema = v.object({
  id: v.string(),
  bed_number: v.string(),
  status: v.string(),
  ward_id: v.string(),
  patient_id: OptionalNullableTextSchema,
  updated_at: v.optional(v.string()),
})

export const WardSummarySchema = v.object({
  id: v.string(),
  name: v.string(),
  beds: v.array(WardBedSchema),
  occupied: v.pipe(v.number(), v.integer(), v.minValue(0)),
  available: v.pipe(v.number(), v.integer(), v.minValue(0)),
})

export const WardsListResponseSchema = v.object({
  data: v.array(WardSummarySchema),
  totalBeds: v.pipe(v.number(), v.integer(), v.minValue(0)),
  occupiedBeds: v.pipe(v.number(), v.integer(), v.minValue(0)),
  availableBeds: v.pipe(v.number(), v.integer(), v.minValue(0)),
})

export const WardsListInputSchema = v.optional(
  v.object({
    limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    offset: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  }),
)

export const parseWardSummary = v.parser(WardSummarySchema)
export const safeParseWardSummary = (input: unknown) => v.safeParse(WardSummarySchema, input)
export const parseWardsListResponse = v.parser(WardsListResponseSchema)

export type WardBed = v.InferOutput<typeof WardBedSchema>
export type WardSummary = v.InferOutput<typeof WardSummarySchema>
export type WardsListResponse = v.InferOutput<typeof WardsListResponseSchema>
export type WardsListInput = v.InferOutput<typeof WardsListInputSchema>
