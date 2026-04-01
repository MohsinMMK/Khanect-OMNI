import { http, HttpResponse } from "msw";

/**
 * Default MSW request handlers.
 *
 * These handlers define the default mock responses for API requests.
 * Override per-test using server.use() for specific test scenarios.
 *
 * @example
 * // Override a handler for a specific test
 * server.use(
 *   http.get('/api/patients', () => {
 *     return HttpResponse.json({ patients: [] })
 *   })
 * )
 */
export const handlers = [
  // Health check endpoint
  http.get("/api/health", () => {
    return HttpResponse.json({ status: "ok", timestamp: new Date().toISOString() });
  }),

  // Default fallback for unmatched requests
  // Remove this or adjust based on your API structure
  http.all("*", ({ request }) => {
    console.warn(`Unhandled ${request.method} request to ${request.url}`);
    return new HttpResponse(null, { status: 404 });
  }),
];
