import path from "node:path";

import config from "../../next.config";
import { describe, expect, it } from "vitest";

describe("next config", () => {
  it("pins turbopack root to the repository root", () => {
    expect(config.turbopack?.root).toBe(path.resolve(process.cwd(), "../.."));
  });
});
