/**
 * AI server functions for web-vite (TanStack Start).
 *
 * Proxies requests to the Encore-managed Go backend.
 * Uses `tenantFunctionMiddleware` to ensure every request is authenticated
 * and scoped to a valid tenant context.
 * Identity is resolved by Encore from the forwarded Authorization JWT.
 */

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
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
import { encoreFetch, getEncoreApiBaseUrl } from "@/lib/server/encore-fetch";
import { safeServerError } from "@/lib/server/safe-error";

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
  .validator((input: unknown) => v.parse(AiQueryRequestSchema, input))
  .handler(async ({ context, data }): Promise<AiQueryResponse> => {
    const ctx = context as TenantFunctionContext;

    // JWT is primary identity; X-* headers are optional metadata only.
    const result = await encoreFetch<unknown>("/api/ai/query", {
      method: "POST",
      headers: {
        "X-Tenant-ID": ctx.tenantId,
        "X-User-ID": ctx.userId,
        "X-User-Role": ctx.role,
      },
      body: JSON.stringify(data),
    });

    return v.parse(AiQueryResponseSchema, result);
  });

/**
 * Proxies a streaming AI query to the backend orchestrator.
 * Returns a standard Response object with text/event-stream content type.
 * Uses raw fetch so the response body can be streamed through.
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
  .validator((input: unknown) => v.parse(AiQueryRequestSchema, input))
  .handler(async ({ context, data }): Promise<Response> => {
    const ctx = context as TenantFunctionContext;
    const authHeader = getRequestHeader("authorization");

    const response = await fetch(`${getEncoreApiBaseUrl()}/api/ai/query/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
        // Optional metadata only — identity comes from JWT
        "X-Tenant-ID": ctx.tenantId,
        "X-User-ID": ctx.userId,
        "X-User-Role": ctx.role,
      },
      body: JSON.stringify({ ...data, stream: true }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw safeServerError("AI stream failed", { status: response.status, body });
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
