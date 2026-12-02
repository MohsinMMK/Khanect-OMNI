/**
 * Provider placeholder catalog — server function for the `_provider` catch-all
 * route's `loader`.
 *
 * Catalog data lives in `config/provider-placeholders.json` (server-only load).
 * The route consumes entries via `Route.useLoaderData()` per the official TanStack
 * Router data-loading pattern
 * (https://tanstack.com/router/latest/docs/guide/data-loading).
 *
 * To move the source of truth off JSON (DB, CMS, config service), replace
 * `loadProviderPlaceholderCatalog()` — the loader contract is stable.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from "./middleware";

export type ProviderPlaceholderRoute = {
  title: string;
  description: string;
};

const catalogKeySchema = v.pipe(
  v.string(),
  v.regex(/^[a-z0-9-]+\/[a-z0-9-]+$/),
);

const catalogSchema = v.record(
  catalogKeySchema,
  v.object({
    title: v.string(),
    description: v.string(),
  }),
);

export function parseProviderPlaceholderCatalog(
  raw: unknown,
): Record<string, ProviderPlaceholderRoute> {
  return v.parse(catalogSchema, raw);
}

/**
 * Server function returning the full placeholder catalog (authenticated, like every server
 * function: the JWT interceptor runs first, then tenant context validation). The catalog is
 * server-only: JSON is read inside the handler and never ships in the client
 * bundle — only the RPC stub returned by `createServerFn` is exposed to the client.
 */
export const listProviderPlaceholdersServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async (): Promise<Record<string, ProviderPlaceholderRoute>> => {
    const { loadProviderPlaceholderCatalog } = await import("./placeholders.server");
    return loadProviderPlaceholderCatalog();
  });
