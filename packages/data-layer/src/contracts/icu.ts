import * as v from 'valibot'

export const IcuVitalContract = v.object({
  patient_id: v.string(),
  temperature_c: v.optional(v.number()),
  pulse_bpm: v.optional(v.number()),
  systolic_bp: v.optional(v.number()),
  diastolic_bp: v.optional(v.number()),
  oxygen_saturation_pct: v.optional(v.number()),
  respiratory_rate_bpm: v.optional(v.number()),
  cvp: v.optional(v.number()),
  etco2: v.optional(v.number()),
  fio2: v.optional(v.number()),
  peep: v.optional(v.number()),
  gcs_total: v.optional(v.number()),
})

export const AlarmThresholdContract = v.object({
  vital_type: v.string(),
  min_value: v.optional(v.number()),
  max_value: v.optional(v.number()),
  severity: v.picklist(['warning', 'critical']),
  enabled: v.boolean(),
})

export type IcuVitalContract = v.InferOutput<typeof IcuVitalContract>
export type AlarmThresholdContract = v.InferOutput<typeof AlarmThresholdContract>
