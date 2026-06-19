import { describe, it, expect } from 'vite-plus/test'
import * as v from 'valibot'
import { UpdateTaskInputSchema } from '../tasks.js'

const VALID_UUID = '11111111-1111-4111-8111-111111111111'

describe('UpdateTaskInputSchema', () => {
  it('accepts status updates with optional lock version', () => {
    const result = v.safeParse(UpdateTaskInputSchema, {
      id: VALID_UUID,
      status: 'in_progress',
      lockVersion: 2,
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid task status', () => {
    const result = v.safeParse(UpdateTaskInputSchema, {
      id: VALID_UUID,
      status: 'archived',
    })
    expect(result.success).toBe(false)
  })
})