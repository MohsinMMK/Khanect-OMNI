/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "../ErrorBoundary";
import { Text } from "react-native";

function ThrowError(): React.ReactNode {
  throw new Error("Test error");
}

describe("ErrorBoundary", () => {
  it("renders children when no error", () => {
    render(
      <ErrorBoundary fallback={<Text>Fallback</Text>}>
        <Text>Children</Text>
      </ErrorBoundary>,
    );
    expect(screen.getByText("Children")).toBeTruthy();
  });

  it("renders fallback on error", () => {
    render(
      <ErrorBoundary fallback={<Text>Fallback</Text>}>
        <ThrowError />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Fallback")).toBeTruthy();
  });
});
