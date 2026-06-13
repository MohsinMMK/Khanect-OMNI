import { createFileRoute } from "@tanstack/react-router";
import { PlatformPage } from "@/components/landing/WebsitePages";

export const Route = createFileRoute("/website/platform")({
  component: PlatformPage,
});
