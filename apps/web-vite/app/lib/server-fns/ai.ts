/**
 * AI server functions for web-vite (TanStack Start).
 *
 * Proxies requests to the Encore-managed Go backend.
 * Uses `tenantFunctionMiddleware` to ensure every request is authenticated
 * and scoped to a valid tenant context.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  AiQueryRequestSchema,
  AiQueryResponseSchema,
  type AiQueryResponse,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";

function requireEnv(name: string, value: string | undefined): string {
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return "http://localhost:4000";
}

const ENCORE_API_URL = requireEnv("ENCORE_API_URL", process.env.ENCORE_API_URL);

/**
 * Proxies a synchronous AI query to the backend orchestrator.
 */
export const queryAiServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "ai.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(AiQueryRequestSchema, input))
  .handler(async ({ context, data }): Promise<AiQueryResponse> => {
    const ctx = context as TenantFunctionContext;

    // Proxy the request to the Go backend via Encore
    const response = await fetch(`${ENCORE_API_URL}/api/ai/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Pass tenant context via custom headers for the Encore middleware
        "X-Tenant-ID": ctx.tenantId,
        "X-User-ID": ctx.userId,
        "X-User-Role": ctx.role,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "AI service unavailable" }));
      throw new Error(`AI query failed: ${error.message || response.statusText}`);
    }

    const result = await response.json();
    return v.parse(AiQueryResponseSchema, result);
  });

/**
 * Proxies a streaming AI query to the backend orchestrator.
 * Returns a standard Response object with text/event-stream content type.
 */
export const streamAiServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "ai.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(AiQueryRequestSchema, input))
  .handler(async ({ context, data }): Promise<Response> => {
    const ctx = context as TenantFunctionContext;

    const response = await fetch(`${ENCORE_API_URL}/api/ai/query/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Tenant-ID": ctx.tenantId,
        "X-User-ID": ctx.userId,
        "X-User-Role": ctx.role,
      },
      body: JSON.stringify({ ...data, stream: true }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "AI streaming unavailable" }));
      throw new Error(`AI stream failed: ${error.message || response.statusText}`);
    }

    // Return the response as-is to the client. TanStack Start will
    // pass through standard Response objects.
    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  });
