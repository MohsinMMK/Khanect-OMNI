import { createFileRoute } from "@tanstack/react-router";
import { TaskBoard } from "../components/tasks/TaskBoard";

export const Route = createFileRoute("/_authenticated/_admin/tasks")({
  loader: async () => {
    return null;
  },
  component: TasksPage,
});

function TasksPage() {
  return <TaskBoard />;
}
