import { createLazyFileRoute } from "@tanstack/react-router";
import { TaskBoard } from "../components/tasks/TaskBoard";

export const Route = createLazyFileRoute("/_authenticated/_admin/tasks")({
  component: TasksPage,
});

function TasksPage() {
  return <TaskBoard />;
}
