import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const AiToolCallSchema = v.object({
  tool_name: v.string(),
  arguments: v.record(v.string(), v.any()),
  result: v.optional(v.any()),
  error: v.optional(v.string()),
  execution_time_ms: v.optional(v.number()),
})

export const AiQueryRequestSchema = v.object({
  query: v.pipe(v.string(), v.minLength(1)),
  context: v.optional(v.record(v.string(), v.any())),
  session_id: v.optional(v.string()),
  stream: v.optional(v.boolean()),
})

export const AiQueryResponseSchema = v.object({
  content: v.string(),
  session_id: v.string(),
  tool_calls: v.optional(v.array(AiToolCallSchema)),
  tokens_used: v.optional(v.number()),
  prompt_tokens: v.optional(v.number()),
  completion_tokens: v.optional(v.number()),
  model: v.string(),
  agent_name: v.optional(v.string()),
  provider: v.optional(v.string()),
  provider_model: v.optional(v.string()),
  trace_id: v.optional(v.string()),
  safety_checks_passed: v.boolean(),
  processing_time_ms: v.number(),
  created_at: v.string(),
})

export const AiStreamChunkSchema = v.object({
  type: v.picklist(['content', 'tool_call', 'error', 'done']),
  content: v.optional(v.string()),
  tool_call: v.optional(AiToolCallSchema),
  error: v.optional(v.string()),
})

export type AiToolCall = v.InferOutput<typeof AiToolCallSchema>
export type AiQueryRequest = v.InferOutput<typeof AiQueryRequestSchema>
export type AiQueryResponse = v.InferOutput<typeof AiQueryResponseSchema>
export type AiStreamChunk = v.InferOutput<typeof AiStreamChunkSchema>
