import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  parseProviderPlaceholderCatalog,
  type ProviderPlaceholderRoute,
} from "./placeholders";

export function loadProviderPlaceholderCatalog(): Record<string, ProviderPlaceholderRoute> {
  const catalogPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../../../config/provider-placeholders.json",
  );
  const raw: unknown = JSON.parse(readFileSync(catalogPath, "utf8"));
  return parseProviderPlaceholderCatalog(raw);
}
