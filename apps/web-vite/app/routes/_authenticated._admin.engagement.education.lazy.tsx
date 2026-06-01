import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { HealthEducation } from "@/components/engagement/HealthEducation";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { BookOpen } from "@/components/icons/hugeicons";

export const Route = createLazyFileRoute("/_authenticated/_admin/engagement/education")({
  component: EngagementEducationPage,
  pendingComponent: ContentSkeleton,
});

function EngagementEducationPage() {
  const runtime = createWebRuntime();
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Health Education</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Localized health content in Telugu, Hindi, and English
        </p>
      </div>
      <HealthEducation runtime={runtime} />
    </div>
  );
}
