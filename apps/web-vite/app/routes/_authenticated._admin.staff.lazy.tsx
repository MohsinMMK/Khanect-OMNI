import { createLazyFileRoute } from "@tanstack/react-router";
import { StaffTable } from "../components/tables/staff-table";

export const Route = createLazyFileRoute("/_authenticated/_admin/staff")({
  component: StaffPage,
});

function StaffPage() {
  return <StaffTable />;
}
