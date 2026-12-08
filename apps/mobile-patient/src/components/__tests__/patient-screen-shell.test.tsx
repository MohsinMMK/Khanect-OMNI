import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@khanect/shared", () => ({
  ScreenHeader: "ScreenHeader",
  ScreenWrapper: "ScreenWrapper",
  SectionBlock: "SectionBlock",
}));

import { PatientScreenShell } from "../patient-screen-shell";

describe("PatientScreenShell", () => {
  it("returns a renderable element for patient-facing screens", () => {
    const element = PatientScreenShell({
      title: "Home",
      subtitle: "Welcome back",
      children: null,
    });

    expect(element).toBeTruthy();
  });
});
