#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const root = process.cwd();
const backendRoot = join(root, "services/backend");
const frontendRoots = [
  "apps/web-vite/app/routes",
  "apps/web-vite/app/lib/server-fns",
  "apps/web-vite/app/lib/server",
  "packages/data-layer/src",
].map((path) => join(root, path));

function walk(dir, predicate) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (!["node_modules", "dist", "build", ".nx", ".git"].includes(entry)) {
        out.push(...walk(path, predicate));
      }
    } else if (predicate(path)) {
      out.push(path);
    }
  }
  return out;
}

function endpointGroup(path) {
  const [first = "", second = ""] = path.split("/").filter(Boolean);
  if (first === "inpatient") return `inpatient:${second.split("-")[0] || "core"}`;
  return first || "root";
}

const backendEndpoints = [];
for (const file of walk(backendRoot, (path) => extname(path) === ".go" && !path.endsWith("encore.gen.go"))) {
  const source = readFileSync(file, "utf8");
  source.split(/\r?\n/).forEach((line, index) => {
    if (!line.includes("encore:api")) return;
    const path = line.match(/path=([^\s]+)/)?.[1];
    const method = line.match(/method=([^\s]+)/)?.[1] ?? "GET";
    if (path) {
      backendEndpoints.push({
        method,
        path,
        group: endpointGroup(path),
        source: `${relative(root, file)}:${index + 1}`,
      });
    }
  });
}

const frontendFiles = frontendRoots.flatMap((dir) =>
  walk(dir, (path) => [".ts", ".tsx"].includes(extname(path))),
);
const frontendSource = frontendFiles.map((file) => readFileSync(file, "utf8")).join("\n");

const routeCount = (frontendSource.match(/createFileRoute/g) ?? []).length;
const serverFunctionCount = (frontendSource.match(/createServerFn/g) ?? []).length;
const groups = new Map();

for (const endpoint of backendEndpoints) {
  const group = groups.get(endpoint.group) ?? {
    backend_endpoints: 0,
    rough_frontend_references: 0,
    samples: [],
  };
  group.backend_endpoints += 1;
  const literals = endpoint.path.split("/").filter((part) => part && !part.startsWith(":"));
  const referenced = literals.length > 0 && literals.every((part) => frontendSource.includes(part));
  if (referenced) group.rough_frontend_references += 1;
  if (group.samples.length < 5) group.samples.push(`${endpoint.method} ${endpoint.path}`);
  groups.set(endpoint.group, group);
}

console.log(
  JSON.stringify(
    {
      backend_endpoints: backendEndpoints.length,
      frontend_routes: routeCount,
      frontend_server_functions: serverFunctionCount,
      groups: Object.fromEntries([...groups.entries()].sort(([a], [b]) => a.localeCompare(b))),
    },
    null,
    2,
  ),
);
