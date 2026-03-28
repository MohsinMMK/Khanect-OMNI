/**
 * Module-level queryClient singleton for the patient mobile app.
 *
 * Lifted out of QueryProvider so sync workers and non-React code
 * can call queryClient.invalidateQueries() after offline sync flush.
 *
 * Usage in React:
 *   import { queryClient } from '../lib/query-client'
 *   // QueryProvider wraps this singleton — no separate creation needed
 *
 * Usage in sync workers (Plan 32-03+):
 *   import { queryClient } from '../../lib/query-client'
 *   await queryClient.invalidateQueries({ queryKey: billingKeys.all })
 */
import { createDataLayerQueryClient } from '@khanect/data-layer'

export const queryClient = createDataLayerQueryClient()
