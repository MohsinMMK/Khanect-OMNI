import { createFileRoute } from "@tanstack/react-router";
import { RequestDemoPage } from "@/components/landing/WebsitePages";

export const Route = createFileRoute("/request-demo")({
  component: RequestDemoPage,
});
