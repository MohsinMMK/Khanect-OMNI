import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

function collectSourceFiles(directoryPath: string): string[] {
  const entries = fs.readdirSync(directoryPath, { withFileTypes: true });
  const filePaths: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "test" || entry.name === "__tests__") {
        continue;
      }

      filePaths.push(...collectSourceFiles(fullPath));
      continue;
    }

    if (!/\.(ts|tsx)$/.test(entry.name) || /\.test\.(ts|tsx)$/.test(entry.name)) {
      continue;
    }

    if (entry.name === "responsive-chart-container.tsx") {
      continue;
    }

    filePaths.push(fullPath);
  }

  return filePaths;
}

describe("responsive chart container migration", () => {
  it("does not import ResponsiveContainer from recharts directly in web source", () => {
    const sourceRoot = path.join(process.cwd(), "src");
    const sourceFiles = collectSourceFiles(sourceRoot);
    const directResponsiveContainerImports = sourceFiles
      .filter((filePath) => {
        const source = fs.readFileSync(filePath, "utf8");
        const hasDirectRechartsImport = /from\s+['"]recharts['"]/.test(source);

        return source.includes("ResponsiveContainer") && hasDirectRechartsImport;
      })
      .map((filePath) => path.relative(process.cwd(), filePath));

    expect(directResponsiveContainerImports).toEqual([]);
  });
});
