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

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";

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

export function loadProviderPlaceholderCatalog(): Record<string, ProviderPlaceholderRoute> {
  const catalogPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../../../config/provider-placeholders.json",
  );
  const raw: unknown = JSON.parse(readFileSync(catalogPath, "utf8"));
  return v.parse(catalogSchema, raw);
}

/**
 * Server function returning the full placeholder catalog. The catalog is
 * server-only: JSON is read inside the handler and never ships in the client
 * bundle — only the RPC stub returned by `createServerFn` is exposed to the client.
 */
export const listProviderPlaceholdersServerFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<Record<string, ProviderPlaceholderRoute>> => {
    return loadProviderPlaceholderCatalog();
  },
);