#!/usr/bin/env node
/**
 * OpenFGA Model Transformer
 *
 * Converts authorization-model.fga (DSL) → model.json (JSON)
 * using the official @openfga/syntax-transformer package.
 *
 * USAGE:
 *   node scripts/openfga/transform-model.mjs
 *   node scripts/openfga/transform-model.mjs --check    # verify model.json is up to date
 *
 * The generated JSON is normalized to remove empty `relations: {}`
 * and `metadata: null` fields for a compact output matching the
 * Go transformer style.
 */

import { transformer } from "@openfga/syntax-transformer";
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const FGA_PATH = join(__dirname, "../../config/openfga/authorization-model.fga");
const JSON_PATH = join(__dirname, "../../config/openfga/model.json");

function normalizeModel(model) {
  return {
    schema_version: model.schema_version,
    type_definitions: model.type_definitions.map((typeDef) => {
      const out = { type: typeDef.type };
      if (typeDef.relations && Object.keys(typeDef.relations).length > 0) {
        out.relations = typeDef.relations;
      }
      if (typeDef.metadata) {
        out.metadata = typeDef.metadata;
      }
      return out;
    }),
  };
}

function main() {
  const isCheck = process.argv.includes("--check");

  const dsl = readFileSync(FGA_PATH, "utf-8");
  const jsonString = transformer.transformDSLToJSON(dsl);
  const model = JSON.parse(jsonString);
  const normalized = normalizeModel(model);
  const output = JSON.stringify(normalized, null, 2) + "\n";

  if (isCheck) {
    const existing = readFileSync(JSON_PATH, "utf-8");
    if (existing === output) {
      console.log("OK: model.json is up to date with authorization-model.fga");
      process.exit(0);
    }
    console.error("ERROR: model.json is out of date. Run:");
    console.error("  node scripts/openfga/transform-model.mjs");
    process.exit(1);
  }

  writeFileSync(JSON_PATH, output, "utf-8");
  console.log(`Wrote ${JSON_PATH} (${normalized.type_definitions.length} types)`);
}

main();
