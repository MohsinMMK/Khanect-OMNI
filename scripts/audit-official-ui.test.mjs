import assert from "node:assert/strict";
import { test } from "node:test";
import { RULES, findViolations } from "./audit-official-ui.mjs";

const ruleIds = (text) => findViolations(text).map((v) => v.id);

test("lucide imports are allowed", () => {
  assert.deepEqual(findViolations('import { XIcon } from "lucide-react";'), []);
  assert.deepEqual(findViolations("import type { LucideIcon } from 'lucide-react';"), []);
});

test("hugeicons imports are banned", () => {
  assert.deepEqual(ruleIds('import { HugeiconsIcon } from "@hugeicons/react";'), ["hugeicons-import"]);
  assert.deepEqual(ruleIds("import { Tick02Icon } from '@hugeicons/core-free-icons';"), ["hugeicons-import"]);
});

test("the old icon wrapper is banned", () => {
  assert.deepEqual(ruleIds('import { Bell } from "@/components/icons/hugeicons";'), ["icon-wrapper-import"]);
  assert.deepEqual(ruleIds('import { Bell } from "../icons/hugeicons";'), ["icon-wrapper-import"]);
});

test("existing token rules still apply", () => {
  assert.deepEqual(ruleIds('<div className="bg-emerald-500" />'), ["bg-emerald"]);
  assert.deepEqual(ruleIds('<Badge variant="success" />'), ["variant-success"]);
});

test("every rule has a unique id", () => {
  const ids = RULES.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes("lucide"));
});
