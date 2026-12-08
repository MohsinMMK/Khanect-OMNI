/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi } from "vite-plus/test";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { KanbanBoard } from "../KanbanBoard";
import type { Task } from "@khanect/data-layer";

vi.mock("react-native-reanimated");

vi.mock("@khanect/shared", () => ({
  EmptyState: ({ title, body }: { title: string; body: string }) => (
    <div data-testid="empty-state">
      <div>{title}</div>
      <div>{body}</div>
    </div>
  ),
}));

function makeTask(overrides: Partial<Task> & { id: string; status: Task["status"] }): Task {
  return {
    tenant_id: "t1",
    assigned_to: "u1",
    created_by: "u1",
    title: "Test Task",
    description: null,
    priority: "medium",
    due_at: null,
    completed_at: null,
    completed_by: null,
    claimed_by: null,
    claimed_at: null,
    lock_version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

const mockTasks: Task[] = [
  makeTask({ id: "t1", status: "pending", title: "Pending Task 1", priority: "high" }),
  makeTask({ id: "t2", status: "pending", title: "Pending Task 2", priority: "low" }),
  makeTask({ id: "t3", status: "in_progress", title: "In Progress Task 1", priority: "urgent" }),
  makeTask({ id: "t4", status: "completed", title: "Completed Task 1", priority: "medium" }),
  makeTask({ id: "t5", status: "completed", title: "Completed Task 2", priority: "high" }),
  makeTask({ id: "t6", status: "cancelled", title: "Cancelled Task 1", priority: "low" }),
];

describe("KanbanBoard", () => {
  const noop = () => {};

  it("renders 3 columns with correct headers", () => {
    render(
      <KanbanBoard
        tasks={mockTasks}
        onTaskPress={noop}
        onStatusChange={noop}
        onRefresh={noop}
        refreshing={false}
      />,
    );

    expect(screen.getByText("Pending")).toBeTruthy();
    expect(screen.getByText("In Progress")).toBeTruthy();
    expect(screen.getByText("Completed")).toBeTruthy();
  });

  it("shows correct task count badges", () => {
    render(
      <KanbanBoard
        tasks={mockTasks}
        onTaskPress={noop}
        onStatusChange={noop}
        onRefresh={noop}
        refreshing={false}
      />,
    );

    const pendingHeader = screen.getByText("Pending").parentElement;
    expect(pendingHeader).toBeTruthy();
    expect(within(pendingHeader!).getByText("2")).toBeTruthy();

    const inProgressHeader = screen.getByText("In Progress").parentElement;
    expect(inProgressHeader).toBeTruthy();
    expect(within(inProgressHeader!).getByText("1")).toBeTruthy();

    const completedHeader = screen.getByText("Completed").parentElement;
    expect(completedHeader).toBeTruthy();
    expect(within(completedHeader!).getByText("2")).toBeTruthy();
  });

  it("places tasks in correct columns by status", () => {
    render(
      <KanbanBoard
        tasks={mockTasks}
        onTaskPress={noop}
        onStatusChange={noop}
        onRefresh={noop}
        refreshing={false}
      />,
    );

    expect(screen.getByLabelText("Pending Task 1, high priority")).toBeTruthy();
    expect(screen.getByLabelText("Pending Task 2, low priority")).toBeTruthy();
    expect(screen.getByLabelText("In Progress Task 1, urgent priority")).toBeTruthy();
    expect(screen.getByLabelText("Completed Task 1, medium priority")).toBeTruthy();
    expect(screen.getByLabelText("Completed Task 2, high priority")).toBeTruthy();
  });

  it("filters out cancelled tasks", () => {
    render(
      <KanbanBoard
        tasks={mockTasks}
        onTaskPress={noop}
        onStatusChange={noop}
        onRefresh={noop}
        refreshing={false}
      />,
    );

    expect(screen.queryByLabelText(/Cancelled Task/)).toBeNull();
  });

  it("renders empty state when a column has no tasks", () => {
    render(
      <KanbanBoard
        tasks={[]}
        onTaskPress={noop}
        onStatusChange={noop}
        onRefresh={noop}
        refreshing={false}
      />,
    );

    expect(screen.getByText("No pending tasks")).toBeTruthy();
    expect(screen.getByText("No in progress tasks")).toBeTruthy();
    expect(screen.getByText("No completed tasks")).toBeTruthy();
  });

  it("calls onTaskPress when a task card is tapped", () => {
    const onTaskPress = vi.fn();
    render(
      <KanbanBoard
        tasks={mockTasks}
        onTaskPress={onTaskPress}
        onStatusChange={noop}
        onRefresh={noop}
        refreshing={false}
      />,
    );

    const taskCard = screen.getByLabelText("Pending Task 1, high priority");
    fireEvent.click(taskCard);

    expect(onTaskPress).toHaveBeenCalledWith(
      expect.objectContaining({ id: "t1", title: "Pending Task 1" }),
    );
  });
});
