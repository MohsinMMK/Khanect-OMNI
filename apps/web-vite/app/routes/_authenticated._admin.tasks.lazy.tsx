import { createLazyFileRoute } from "@tanstack/react-router";
import { TaskBoard } from "../components/tasks/TaskBoard";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/tasks")({
  component: TasksPage,
});

function TasksPage() {
  return (
    <PageSurface className="h-full">
      <PageHeader title="Task Board" description="Manage and track tasks across your team" />
      <TaskBoard />
    </PageSurface>
  );
}
