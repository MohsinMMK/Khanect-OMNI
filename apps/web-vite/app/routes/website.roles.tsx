import { createFileRoute } from "@tanstack/react-router";
import { RolesPage } from "@/components/landing/WebsitePages";

export const Route = createFileRoute("/website/roles")({
  component: RolesPage,
});
