import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalendarCheck, EyeSlash, WarningCircle } from "@/components/icons/phosphor";

describe("phosphor icon compatibility layer", () => {
  it("renders compatibility icons with phosphor-style props", () => {
    const { container } = render(
      <div>
        <CalendarCheck data-testid="calendar-check" size={18} weight="fill" className="custom" />
        <EyeSlash data-testid="eye-slash" size={16} weight="regular" />
        <WarningCircle data-testid="warning-circle" size={20} weight="duotone" />
      </div>,
    );

    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(3);
    expect(container.querySelector("[data-testid='calendar-check']")).toHaveClass("custom");
    expect(container.querySelector("[data-testid='warning-circle']")).toBeTruthy();
  });
});
