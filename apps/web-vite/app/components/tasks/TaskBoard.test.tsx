import { describe, expect, it } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import { TaskBoard } from "./TaskBoard";

describe("TaskBoard", () => {
  it("renders board columns without owning the page heading", () => {
    render(<TaskBoard />);

    expect(screen.queryByRole("heading", { name: "Task Board" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "To Do" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "In Progress" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Done" })).toBeInTheDocument();
  });
});
