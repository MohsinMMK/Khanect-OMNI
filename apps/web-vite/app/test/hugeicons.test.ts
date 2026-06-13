import { describe, expect, it } from "vite-plus/test";

import {
  Activity,
  AlertCircle,
  Brain,
  ArrowClockwise,
  Cpu,
  Flask,
  ScrollText,
  Shield,
  Wallet,
} from "../components/icons/hugeicons";

describe("hugeicons compatibility exports", () => {
  it("keeps high-risk compatibility icons importable", () => {
    expect(Activity).toBeTypeOf("function");
    expect(AlertCircle).toBeTypeOf("function");
    expect(Brain).toBeTypeOf("function");
    expect(Cpu).toBeTypeOf("function");
    expect(Flask).toBeTypeOf("function");
    expect(ArrowClockwise).toBeTypeOf("function");
    expect(ScrollText).toBeTypeOf("function");
    expect(Shield).toBeTypeOf("function");
    expect(Wallet).toBeTypeOf("function");
  });
});
