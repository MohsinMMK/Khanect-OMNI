import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { transformSource } from "./coss-canonical-names.mjs";

const map = JSON.parse(readFileSync(new URL("./coss-canonical-names.map.json", import.meta.url), "utf8"));
const run = (text, file = "app/components/X.tsx") => transformSource(file, text, map);

test("renames JSX usage and the import", () => {
  const input = 'import { Dialog, DialogContent } from "@khanect/ui";\nexport const A = () => <Dialog><DialogContent className="p-4">x</DialogContent></Dialog>;\n';
  assert.equal(
    run(input),
    'import { Dialog, DialogPopup } from "@khanect/ui";\nexport const A = () => <Dialog><DialogPopup className="p-4">x</DialogPopup></Dialog>;\n',
  );
});

test("keeps multi-line import formatting", () => {
  const input = 'import {\n  Tabs,\n  TabsContent,\n  TabsList,\n  TabsTrigger,\n} from "@khanect/ui";\nconst a = [TabsContent, TabsTrigger];\n';
  assert.equal(
    run(input),
    'import {\n  Tabs,\n  TabsPanel,\n  TabsList,\n  TabsTab,\n} from "@khanect/ui";\nconst a = [TabsPanel, TabsTab];\n',
  );
});

test("an aliased import changes only the imported name", () => {
  const input = 'import { CardContent as Body } from "@khanect/ui";\nconst b = <Body />;\n';
  assert.equal(run(input), 'import { CardPanel as Body } from "@khanect/ui";\nconst b = <Body />;\n');
});

test("drops the alias when the canonical name is already imported", () => {
  const input = 'import { SelectContent, SelectPopup } from "@khanect/ui";\nconst a = [SelectContent, SelectPopup];\n';
  assert.equal(run(input), 'import { SelectPopup } from "@khanect/ui";\nconst a = [SelectPopup, SelectPopup];\n');
});

test("keeps object keys stable for shorthand properties", () => {
  const input = 'import { TabsTrigger } from "@khanect/ui";\nconst parts = { TabsTrigger };\n';
  assert.equal(run(input), 'import { TabsTab } from "@khanect/ui";\nconst parts = { TabsTrigger: TabsTab };\n');
});

test("renames deep imports of renamed component modules", () => {
  const input = 'import { DropdownMenu, DropdownMenuItem } from "@khanect/ui/components/dropdown-menu";\nconst m = <DropdownMenu><DropdownMenuItem /></DropdownMenu>;\n';
  assert.equal(
    run(input),
    'import { Menu, MenuItem } from "@khanect/ui/components/menu";\nconst m = <Menu><MenuItem /></Menu>;\n',
  );
});

test("does not rename a shadowing local", () => {
  const input = 'import { CardContent } from "@khanect/ui";\nfunction f(CardContent: string) { return CardContent; }\nconst c = <CardContent />;\n';
  assert.equal(
    run(input),
    'import { CardPanel } from "@khanect/ui";\nfunction f(CardContent: string) { return CardContent; }\nconst c = <CardPanel />;\n',
  );
});

test("leaves other modules alone", () => {
  const input = 'import { SelectContent } from "./SelectContent";\nconst s = <SelectContent />;\n';
  assert.equal(run(input), input);
});

test("throws when the canonical name is already declared locally", () => {
  const input = 'import { DialogContent } from "@khanect/ui";\nconst DialogPopup = 1;\nconst d = <DialogContent />;\n';
  assert.throws(() => run(input), /collision.*DialogPopup/);
});

test("throws on a namespace or default import from @khanect/ui", () => {
  assert.throws(() => run('import * as UI from "@khanect/ui";\n'), /unsupported import shape/);
});

test("preserves CRLF line endings", () => {
  const input = 'import { TooltipContent } from "@khanect/ui";\r\nconst t = <TooltipContent />;\r\n';
  assert.equal(run(input), 'import { TooltipPopup } from "@khanect/ui";\r\nconst t = <TooltipPopup />;\r\n');
});

test("returns files without @khanect/ui aliases unchanged", () => {
  const input = 'import { Button } from "@khanect/ui";\nconst b = <Button />;\n';
  assert.equal(run(input), input);
});

test("the map covers every legacy alias the installed coss registry files export", async () => {
  const { readdirSync } = await import("node:fs");
  const dir = new URL("../../packages/ui/src/components/", import.meta.url);
  // Sheet* is banned outright in app code (Drawer replaces it); ToastPrimitive is the Base UI namespace, not an alias.
  const notRenamed = new Set(["SheetContent", "SheetOverlay", "ToastPrimitive"]);
  const registryAliases = {};
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx") && !f.includes(".test."))) {
    const text = readFileSync(new URL(file, dir), "utf8");
    for (const block of text.matchAll(/export\s*\{([^}]*)\}/g)) {
      for (const part of block[1].split(",")) {
        const m = part.trim().match(/^(?:type\s+)?(\w+)\s+as\s+(\w+)$/);
        if (m && !notRenamed.has(m[2])) registryAliases[m[2]] = m[1];
      }
    }
  }
  assert.deepEqual(map.aliases, Object.fromEntries(Object.entries(registryAliases).sort(([a], [b]) => a.localeCompare(b))));
});

test("drops several adjacent aliases whose canonical names are already imported", () => {
  const input = 'import { SelectPopup, DialogPopup, SelectContent, DialogContent } from "@khanect/ui";\nconst a = [SelectContent, DialogContent];\n';
  assert.equal(run(input), 'import { SelectPopup, DialogPopup } from "@khanect/ui";\nconst a = [SelectPopup, DialogPopup];\n');
});

test("drops leading aliases before a kept canonical import", () => {
  const input = 'import { SelectContent, DialogContent, SelectPopup, DialogPopup } from "@khanect/ui";\nconst a = [SelectContent, DialogContent];\n';
  assert.equal(run(input), 'import { SelectPopup, DialogPopup } from "@khanect/ui";\nconst a = [SelectPopup, DialogPopup];\n');
});

test("ignores a side-effect import of @khanect/ui next to a named import", () => {
  const input = 'import "@khanect/ui";\nimport { TabsTrigger } from "@khanect/ui";\nconst t = <TabsTrigger />;\n';
  assert.equal(run(input), 'import "@khanect/ui";\nimport { TabsTab } from "@khanect/ui";\nconst t = <TabsTab />;\n');
});

test("throws on a re-export of a legacy alias instead of skipping it", () => {
  assert.throws(() => run('export { DialogContent } from "@khanect/ui";\n'), /unsupported re-export.*DialogContent/);
});

test("allows re-exports of canonical names", () => {
  const input = 'export { DialogPopup } from "@khanect/ui";\n';
  assert.equal(run(input), input);
});
