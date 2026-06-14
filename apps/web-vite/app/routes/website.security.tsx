import { createFileRoute } from "@tanstack/react-router";
import { SecurityPage } from "@/components/landing/WebsitePages";

export const Route = createFileRoute("/website/security")({
  component: SecurityPage,
});
