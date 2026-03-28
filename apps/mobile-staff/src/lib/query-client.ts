/**
 * Module-level queryClient singleton for the staff mobile app.
 *
 * Lifted out of QueryProvider so sync workers and non-React code
 * can call queryClient.invalidateQueries() after offline sync flush
 * (e.g., after WatermelonDB sync worker flushes tasks or alerts).
 *
 * Usage in React:
 *   import { queryClient } from '../lib/query-client'
 *   // QueryProvider wraps this singleton — no separate creation needed
 *
 * Usage in sync workers (Plan 32-03+):
 *   import { queryClient } from '../../lib/query-client'
 *   await queryClient.invalidateQueries({ queryKey: taskKeys.all })
 */
import { createDataLayerQueryClient } from '@khanect/data-layer'

export const queryClient = createDataLayerQueryClient()
