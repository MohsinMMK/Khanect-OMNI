import { createLazyFileRoute } from "@tanstack/react-router";
import { cn } from "@khanect/ui";
import { TaskBoard } from "../components/tasks/TaskBoard";
import { PageHeader, PageSurface, shellContentFillClass } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/tasks")({
  component: TasksPage,
});

function TasksPage() {
  return (
    <PageSurface className={cn("flex flex-col", shellContentFillClass)}>
      <PageHeader title="Task Board" description="Manage and track tasks across your team" />
      <TaskBoard />
    </PageSurface>
  );
}
