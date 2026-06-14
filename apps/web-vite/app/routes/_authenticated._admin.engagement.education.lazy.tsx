import { Suspense } from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { HealthEducation } from "@/components/engagement/HealthEducation";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/engagement/education")({
  component: EngagementEducationPage,
  pendingComponent: ContentSkeleton,
});

function EngagementEducationPage() {
  const runtime = createWebRuntime();
  return (
    <PageSurface>
      <PageHeader
        title="Health Education"
        description="Localized health content in Telugu, Hindi, and English"
      />
      <Suspense fallback={<ContentSkeleton />}>
        <HealthEducation runtime={runtime} />
      </Suspense>
    </PageSurface>
  );
}
