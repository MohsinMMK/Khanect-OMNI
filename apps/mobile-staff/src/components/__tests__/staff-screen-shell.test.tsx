import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@khanect/shared", () => ({
  ScreenHeader: "ScreenHeader",
  ScreenWrapper: "ScreenWrapper",
  SectionBlock: "SectionBlock",
}));

import { StaffScreenShell } from "../staff-screen-shell";

describe("StaffScreenShell", () => {
  it("returns a renderable element for staff-facing screens", () => {
    const element = StaffScreenShell({
      title: "Rounds",
      subtitle: "Ward overview",
      children: null,
    });

    expect(element).toBeTruthy();
  });
});
