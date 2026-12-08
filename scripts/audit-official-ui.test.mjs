import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { RULES, auditedFiles, findViolations } from "./audit-official-ui.mjs";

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

test("sonner, cmdk and react-day-picker imports are banned", () => {
  assert.deepEqual(ruleIds('import { toast } from "sonner";'), ["sonner-import"]);
  assert.deepEqual(ruleIds("import { Command } from 'cmdk';"), ["cmdk-import"]);
  assert.deepEqual(ruleIds('import { DayPicker } from "react-day-picker";'), ["react-day-picker-import"]);
  assert.deepEqual(ruleIds('import { toastManager } from "@khanect/ui";'), []);
  assert.deepEqual(ruleIds('import { DayPicker } from "@daypicker/react";'), []);
});

test("Radix data-state selectors are banned (Base UI sets data-open/data-closed instead)", () => {
  assert.deepEqual(ruleIds('<DialogPopup className="motion-safe:data-[state=open]:slide-in-from-right-[400px]" />'), ["radix-data-state"]);
  assert.deepEqual(ruleIds('<DialogPopup className="data-open:fade-in-0 data-starting-style:opacity-0" />'), []);
});

test("negative letter-spacing is banned (Cal Sans typography guide: no letter-spacing)", () => {
  assert.deepEqual(ruleIds('<h1 className="font-heading text-2xl tracking-tight">'), ["tracking-tight"]);
  assert.deepEqual(ruleIds('<h1 className="tracking-tighter">'), ["tracking-tight"]);
  assert.deepEqual(ruleIds('<span className="uppercase tracking-wide">'), []);
});

test("raw palette colours are banned in every utility that takes a colour", () => {
  for (const cls of [
    "bg-black",
    "text-white",
    "text-white/70",
    "border-white/30",
    "border-t-white",
    "border-x-gray-200",
    "ring-red-500",
    "fill-blue-200",
    "stroke-blue-400",
    "bg-gray-100",
    "text-slate-500",
    "bg-zinc-900",
    "text-neutral-600",
    "bg-stone-50",
    "text-green-600",
    "bg-yellow-300",
    "hover:bg-black/50",
    "dark:text-white",
    "!bg-white",
    "md:data-open:border-red-500",
  ]) {
    assert.deepEqual(ruleIds(`<div className="${cls}" />`), ["raw-palette-color"], cls);
  }
});

test("semantic tokens and look-alike names are not raw palette colours", () => {
  for (const cls of [
    "bg-background",
    "text-foreground",
    "text-muted-foreground",
    "bg-muted",
    "border-border",
    "ring-ring",
    "fill-card",
    "stroke-border",
    "text-destructive",
    "fill-chart-1",
    "bg-blackout",
    "text-whitespace",
    "text-redirect",
    "my-bg-black",
    "whitespace-nowrap",
  ]) {
    assert.deepEqual(ruleIds(`<div className="${cls}" />`), [], cls);
  }
});

test("raw palette colours are caught in plain strings and class maps too", () => {
  assert.deepEqual(ruleIds('  caries: "fill-blue-200 stroke-blue-400",'), ["raw-palette-color"]);
  assert.deepEqual(ruleIds("cn(isActive && 'text-white')"), ["raw-palette-color"]);
  assert.deepEqual(ruleIds("`bg-black ${extra}`"), ["raw-palette-color"]);
});

test("existing token rules still apply", () => {
  assert.deepEqual(ruleIds('<div className="bg-emerald-500" />'), ["bg-emerald"]);
  assert.deepEqual(ruleIds('<Badge variant="success" />'), ["variant-success"]);
});

test("vendored kloq source is not audited (kloq-vendor.test.ts guards it)", () => {
  const dir = mkdtempSync(join(tmpdir(), "audit-ui-"));
  try {
    mkdirSync(join(dir, "kloq", "calendar"), { recursive: true });
    writeFileSync(join(dir, "kloq", "calendar", "month-view.tsx"), "x");
    writeFileSync(join(dir, "screen.tsx"), "x");
    const scanned = [...auditedFiles(dir)].map((file) => file.slice(dir.length + 1).replaceAll("\\", "/"));
    assert.deepEqual(scanned, ["screen.tsx"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("arbitrary letter-spacing is banned (Cal Sans typography guide)", () => {
  assert.deepEqual(ruleIds('<h1 className="tracking-[-0.055em]">'), ["arbitrary-tracking"]);
  assert.deepEqual(ruleIds('<p className="font-mono tracking-[0.08em] uppercase">'), ["arbitrary-tracking"]);
});

test("Next.js imports from coss particles are banned (TanStack Router Link instead)", () => {
  assert.deepEqual(ruleIds('import Link from "next/link";'), ["next-link-import"]);
  assert.deepEqual(ruleIds("import { useRouter } from 'next/navigation';"), ["next-link-import"]);
  assert.deepEqual(ruleIds('import { Link } from "@tanstack/react-router";'), []);
});

test("the public website (landing/) is audited since Stage 7", () => {
  const dir = mkdtempSync(join(tmpdir(), "audit-ui-"));
  try {
    mkdirSync(join(dir, "landing"), { recursive: true });
    writeFileSync(join(dir, "landing", "LandingPage.tsx"), "x");
    const scanned = [...auditedFiles(dir)].map((file) => file.slice(dir.length + 1).replaceAll("\\", "/"));
    assert.deepEqual(scanned, ["landing/LandingPage.tsx"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("every rule has a unique id", () => {
  const ids = RULES.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes("lucide"));
});

test("the CLI runs when launched through a symlinked or junctioned path", () => {
  // A path-comparison main guard silently skips main() here, which would turn the CI gate into a no-op.
  const dir = mkdtempSync(join(tmpdir(), "audit-cli-"));
  const link = join(dir, "scripts");
  symlinkSync(dirname(fileURLToPath(import.meta.url)), link, "junction");
  try {
    const run = spawnSync(process.execPath, [join(link, "audit-official-ui.mjs")], { encoding: "utf8" });
    assert.match(run.stdout, /Official UI audit:/);
    assert.equal(run.status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
