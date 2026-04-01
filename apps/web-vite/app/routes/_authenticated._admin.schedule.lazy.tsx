import { createLazyFileRoute } from "@tanstack/react-router";
import { ScheduleTable } from "../components/tables/schedule-table";

export const Route = createLazyFileRoute("/_authenticated/_admin/schedule")({
  component: SchedulePage,
});

function SchedulePage() {
  return <ScheduleTable />;
}
