import { z } from 'zod'

export const vitalSchema = z.object({
  id: z.string(),
  patient_id: z.string(),
  recorded_at: z.string(),
  temperature_c: z.number().nullable().optional(),
  systolic_bp: z.number().nullable().optional(),
  diastolic_bp: z.number().nullable().optional(),
  pulse_bpm: z.number().nullable().optional(),
  respiratory_rate_bpm: z.number().nullable().optional(),
  oxygen_saturation_pct: z.number().nullable().optional(),
  notes: z.string().nullable().optional(),
  created_by: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
})

export const vitalsListSchema = z.object({ data: z.array(vitalSchema) })

export const labResultSchema = z.object({
  id: z.string(),
  patient_id: z.string(),
  resulted_at: z.string(),
  test_name: z.string(),
  status: z.string(),
  result_value: z.string().nullable().optional(),
  reference_range: z.string().nullable().optional(),
  reference_range_min: z.number().nullable().optional(),
  reference_range_max: z.number().nullable().optional(),
  unit: z.string().nullable().optional(),
  interpretation: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
})

export const labResultsListSchema = z.object({ data: z.array(labResultSchema) })

export const timelineEventSchema = z.object({
  kind: z.string(),
  occurred_at: z.string(),
  title: z.string(),
  subtitle: z.string().nullable().optional(),
  entity_id: z.string(),
})

export const timelineListSchema = z.object({ data: z.array(timelineEventSchema) })
