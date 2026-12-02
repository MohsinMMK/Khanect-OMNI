import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { transformSource } from "./hugeicons-to-lucide.mjs";

const MAP = {
  wrapper: {
    Bell: { lucide: "BellIcon" },
    Check: { lucide: "CheckIcon" },
    Warning: { lucide: "TriangleAlertIcon" },
    AlertTriangle: { lucide: "TriangleAlertIcon" },
    ClipboardText: { lucide: "ClipboardListIcon" },
  },
  ui: {
    Tick02Icon: { lucide: "CheckIcon" },
    SearchIcon: { lucide: "SearchIcon" },
    ArrowDownIcon: { lucide: "ChevronDownIcon" },
    ArrowDown02Icon: { lucide: "ArrowDownIcon" },
    Loading03Icon: { lucide: "LoaderCircleIcon" },
  },
  callSiteOverrides: [
    {
      source: "ClipboardText",
      lucide: "CopyIcon",
      files: ["apps/web-vite/app/components/ai/AIChatPanel.tsx"],
    },
  ],
};

const APP_FILE = "D:/repo/apps/web-vite/app/components/x/Thing.tsx";
const UI_FILE = "D:/repo/packages/ui/src/components/thing.tsx";
const run = (text, file = APP_FILE) => transformSource(file, text, MAP);

test("renames JSX usage and rewrites the import", () => {
  const input = `import { Bell } from "@/components/icons/hugeicons";\nexport const A = () => <Bell className="size-4" />;\n`;
  assert.equal(
    run(input),
    `import { BellIcon } from "lucide-react";\nexport const A = () => <BellIcon className="size-4" />;\n`,
  );
});

test("renames icons passed as values", () => {
  const input = `import { Bell } from "@/components/icons/hugeicons";\nexport const items = [{ label: "Alerts", icon: Bell }];\n`;
  assert.equal(
    run(input),
    `import { BellIcon } from "lucide-react";\nexport const items = [{ label: "Alerts", icon: BellIcon }];\n`,
  );
});

test("keeps object keys stable for shorthand properties", () => {
  const input = `import { Bell } from "@/components/icons/hugeicons";\nexport const icons = { Bell };\n`;
  assert.equal(
    run(input),
    `import { BellIcon } from "lucide-react";\nexport const icons = { Bell: BellIcon };\n`,
  );
});

test("merges into an existing lucide-react import", () => {
  const input = `import { XIcon } from "lucide-react";\nimport { Bell } from "@/components/icons/hugeicons";\nexport const A = () => <><XIcon /><Bell /></>;\n`;
  assert.equal(
    run(input),
    `import { BellIcon, XIcon } from "lucide-react";\nexport const A = () => <><XIcon /><BellIcon /></>;\n`,
  );
});

test("drops weight props and the redundant default strokeWidth", () => {
  const input = `import { Check } from "@/components/icons/hugeicons";\nexport const A = () => <Check weight="bold" strokeWidth={2} />;\nexport const B = () => <Check strokeWidth={1.5} />;\n`;
  assert.equal(
    run(input),
    `import { CheckIcon } from "lucide-react";\nexport const A = () => <CheckIcon />;\nexport const B = () => <CheckIcon strokeWidth={1.5} />;\n`,
  );
});

test("maps wrapper type exports", () => {
  const input = `import type { Icon, IconProps } from "@/components/icons/hugeicons";\nexport type Item = { icon: Icon; props?: IconProps };\n`;
  assert.equal(
    run(input),
    `import type { LucideIcon, LucideProps } from "lucide-react";\nexport type Item = { icon: LucideIcon; props?: LucideProps };\n`,
  );
});

test("mixes value and inline type imports in one declaration", () => {
  const input = `import { Bell, type HugeiconsCompatibilityIcon } from "../icons/hugeicons";\nexport const items: { icon: HugeiconsCompatibilityIcon }[] = [{ icon: Bell }];\n`;
  assert.equal(
    run(input),
    `import { BellIcon, type LucideIcon } from "lucide-react";\nexport const items: { icon: LucideIcon }[] = [{ icon: BellIcon }];\n`,
  );
});

test("applies call-site overrides by file", () => {
  const input = `import { ClipboardText } from "@/components/icons/hugeicons";\nexport const A = () => <ClipboardText />;\n`;
  const overridden = transformSource("D:\\repo\\apps\\web-vite\\app\\components\\ai\\AIChatPanel.tsx", input, MAP);
  assert.equal(overridden, `import { CopyIcon } from "lucide-react";\nexport const A = () => <CopyIcon />;\n`);
  assert.equal(run(input), `import { ClipboardListIcon } from "lucide-react";\nexport const A = () => <ClipboardListIcon />;\n`);
});

test("collapses two wrapper names that map to the same lucide icon", () => {
  const input = `import { AlertTriangle, Warning } from "@/components/icons/hugeicons";\nexport const A = () => <><Warning /><AlertTriangle /></>;\n`;
  assert.equal(
    run(input),
    `import { TriangleAlertIcon } from "lucide-react";\nexport const A = () => <><TriangleAlertIcon /><TriangleAlertIcon /></>;\n`,
  );
});

test("leaves shadowing locals with the same name untouched", () => {
  const input = `import { Bell } from "@/components/icons/hugeicons";\nexport const A = () => <Bell />;\nexport function f(Bell: number) { return Bell; }\n`;
  assert.equal(
    run(input),
    `import { BellIcon } from "lucide-react";\nexport const A = () => <BellIcon />;\nexport function f(Bell: number) { return Bell; }\n`,
  );
});

test("renames aliased imports", () => {
  const input = `import { Bell as AlertBell } from "@/components/icons/hugeicons";\nexport const A = () => <AlertBell />;\n`;
  assert.equal(run(input), `import { BellIcon } from "lucide-react";\nexport const A = () => <BellIcon />;\n`);
});

test("returns files without hugeicons imports unchanged", () => {
  const input = `import { Button } from "@khanect/ui/components/button";\nexport const Bell = 1;\n`;
  assert.equal(run(input), input);
});

test("rewrites HugeiconsIcon elements in ui components", () => {
  const input = `import { HugeiconsIcon } from "@hugeicons/react"\nimport { Tick02Icon } from "@hugeicons/core-free-icons"\nexport const A = () => <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4" />\n`;
  assert.equal(
    transformSource(UI_FILE, input, MAP),
    `import { CheckIcon } from "lucide-react"\nexport const A = () => <CheckIcon className="size-4" />\n`,
  );
});

test("ui rewrite handles multi-line elements and names lucide already uses", () => {
  const input = [
    `import { HugeiconsIcon } from "@hugeicons/react"`,
    `import { ArrowDownIcon, SearchIcon } from "@hugeicons/core-free-icons"`,
    `export const A = () => (`,
    `  <HugeiconsIcon`,
    `    icon={ArrowDownIcon}`,
    `    strokeWidth={2}`,
    `    data-slot="caret"`,
    `  />`,
    `)`,
    `export const B = () => <HugeiconsIcon icon={SearchIcon} strokeWidth={2} />`,
    ``,
  ].join("\n");
  assert.equal(
    transformSource(UI_FILE, input, MAP),
    [
      `import { ChevronDownIcon, SearchIcon } from "lucide-react"`,
      `export const A = () => (`,
      `  <ChevronDownIcon`,
      `    data-slot="caret"`,
      `  />`,
      `)`,
      `export const B = () => <SearchIcon />`,
      ``,
    ].join("\n"),
  );
});

test("throws on a non-literal HugeiconsIcon icon", () => {
  const input = `import { HugeiconsIcon } from "@hugeicons/react"\nexport const A = ({ i }) => <HugeiconsIcon icon={i} />\n`;
  assert.throws(() => transformSource(UI_FILE, input, MAP), /unsupported/);
});

test("throws on a local name collision", () => {
  const input = `import { Bell } from "@/components/icons/hugeicons";\nconst BellIcon = 1;\nexport const A = () => <Bell />;\n`;
  assert.throws(() => run(input), /collision.*BellIcon/);
});

test("throws on an unmapped icon", () => {
  const input = `import { Unicorn } from "@/components/icons/hugeicons";\nexport const A = () => <Unicorn />;\n`;
  assert.throws(() => run(input), /unmapped.*Unicorn/);
});

test("preserves CRLF line endings, including removed import lines", () => {
  const input = `import { XIcon } from "lucide-react";\r\nimport { Bell } from "@/components/icons/hugeicons";\r\nexport const A = () => <><XIcon /><Bell /></>;\r\n`;
  assert.equal(
    run(input),
    `import { BellIcon, XIcon } from "lucide-react";\r\nexport const A = () => <><XIcon /><BellIcon /></>;\r\n`,
  );
});

test("wraps long lucide imports across lines", () => {
  const wide = {
    ...MAP,
    wrapper: Object.fromEntries(
      ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf"].map((n) => [n, { lucide: `${n}LongNameIcon` }]),
    ),
  };
  const input = `import { Alpha, Bravo, Charlie, Delta, Echo, Foxtrot, Golf } from "@/components/icons/hugeicons";\nexport const all = [Alpha, Bravo, Charlie, Delta, Echo, Foxtrot, Golf];\n`;
  const out = transformSource(APP_FILE, input, wide);
  assert.ok(out.startsWith(`import {\n  AlphaLongNameIcon,\n  BravoLongNameIcon,\n`));
  assert.ok(out.includes(`  GolfLongNameIcon,\n} from "lucide-react";\n`));
});

test("re-exports from the wrapper or hugeicons fail loudly instead of being skipped", () => {
  assert.throws(() => run(`export { Bell } from "@/components/icons/hugeicons";\n`), /unsupported re-export/);
  assert.throws(
    () => run(`import { Bell } from "@/components/icons/hugeicons";\nexport { Check } from "../icons/hugeicons";\nexport const A = () => <Bell />;\n`),
    /unsupported re-export/,
  );
});

test("a comment attached to a removed non-first import fails instead of moving onto the next statement", () => {
  const input = `import { XIcon } from "lucide-react";\n// eslint-disable-next-line import/no-restricted-paths\nimport { Bell } from "@/components/icons/hugeicons";\nexport const A = () => <><XIcon /><Bell /></>;\n`;
  assert.throws(() => run(input), /comment.*removed import/);
});

test("props on a shadowing local with an icon's name are left alone", () => {
  const input = `import { Check } from "@/components/icons/hugeicons";\nexport const A = () => <Check weight="bold" />;\nexport function B({ Check }: { Check: any }) { return <Check weight="bold" strokeWidth={2} />; }\n`;
  assert.equal(
    run(input),
    `import { CheckIcon } from "lucide-react";\nexport const A = () => <CheckIcon />;\nexport function B({ Check }: { Check: any }) { return <Check weight="bold" strokeWidth={2} />; }\n`,
  );
});

test("CLI applies call-site overrides when run from a subdirectory", () => {
  const root = mkdtempSync(join(tmpdir(), "h2l-cli-"));
  const app = join(root, "apps", "web-vite");
  const file = join(app, "app", "components", "ai", "AIChatPanel.tsx");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `import { ClipboardText } from "@/components/icons/hugeicons";\nexport const A = () => <ClipboardText />;\n`);
  try {
    const cli = fileURLToPath(new URL("./hugeicons-to-lucide.mjs", import.meta.url));
    const result = spawnSync(process.execPath, [cli, "app"], { cwd: app, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(file, "utf8"), `import { CopyIcon } from "lucide-react";\nexport const A = () => <CopyIcon />;\n`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
