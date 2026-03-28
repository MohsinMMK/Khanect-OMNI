import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/**
 * MSW server instance for testing.
 * 
 * This server intercepts network requests during tests and returns mock responses.
 * Setup, reset, and cleanup are handled in src/test/setup.ts
 * 
 * @example
 * // In a test file:
 * import { server } from '@/test/mocks/server'
 * import { http, HttpResponse } from 'msw'
 * 
 * it('handles error state', () => {
 *   server.use(
 *     http.get('/api/patients', () => {
 *       return new HttpResponse(null, { status: 500 })
 *     })
 *   )
 *   // test error handling...
 * })
 */
export const server = setupServer(...handlers)
