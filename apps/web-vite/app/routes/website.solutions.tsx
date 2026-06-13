import { createFileRoute } from "@tanstack/react-router";
import { SolutionsPage } from "@/components/landing/WebsitePages";

export const Route = createFileRoute("/website/solutions")({
  component: SolutionsPage,
});
