import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const WORKFLOW_LANES = [
  {
    label: "Provider",
    status: "Labs ready",
    detail: "Patient context, imaging, and follow-up tasks stay aligned before the next consult.",
  },
  {
    label: "Diagnostics",
    status: "12 batched",
    detail: "Urgent samples are prioritized before the noon cycle slips behind.",
  },
  {
    label: "Pharmacy",
    status: "4 aging",
    detail: "Dispense requests stay visible before discharge coordination slows down.",
  },
  {
    label: "Facilities",
    status: "2 awaiting proof",
    detail: "Room readiness and maintenance work remain tied to timestamped completion evidence.",
  },
] as const;

const ACTIVITY_FEED = [
  {
    title: "ICU threshold watch raised",
    detail: "Capacity pressure surfaced to leadership before placement delays reached admissions.",
    timestamp: "2 min ago",
  },
  {
    title: "Ward sanitation closed with photo proof",
    detail: "Facilities resolution verified before reopening the room for the next patient.",
    timestamp: "8 min ago",
  },
  {
    title: "Pharmacy queue aging reviewed",
    detail: "Service coordination flagged requests that could block discharge before handoff.",
    timestamp: "14 min ago",
  },
] as const;

const COVERAGE_LABELS = [
  "Leadership visibility",
  "Provider workflow",
  "Fulfillment coordination",
  "Facilities execution",
] as const;

export function LandingProductMosaic() {
  return (
    <Card
      id="workflows"
      className="relative overflow-hidden border border-emerald-500/15 bg-card/95 shadow-sm shadow-foreground/[0.04]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-emerald-500/[0.10] to-transparent"
      />
      <CardHeader className="gap-4 border-b border-border/70 bg-muted/20 pb-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
              Single operating surface
            </p>
            <h3 className="mt-3 text-lg font-semibold tracking-tight text-foreground md:text-xl">
              Hospital command view
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground md:text-base">
              One composed surface for capacity, service queues, provider flow,
              and operational proof without the visual noise of multiple hero
              cards.
            </p>
          </div>

          <div className="inline-flex w-fit items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium tracking-wide text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
            Live hospital state
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-5 py-5">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="rounded-xl border border-border/70 bg-muted/20">
            <div className="border-b border-border/60 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Live workflow lanes
              </p>
            </div>

            <div className="grid">
              {WORKFLOW_LANES.map((workflowLane, index) => (
                <div
                  key={workflowLane.label}
                  className={`grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start ${index === 0 ? "" : "border-t border-border/60"}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {workflowLane.label}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {workflowLane.detail}
                    </p>
                  </div>

                  <div className="flex justify-start sm:justify-end">
                    <span className="inline-flex min-h-9 items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium tracking-wide text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
                      {workflowLane.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-border/70 bg-muted/20">
            <div className="border-b border-border/60 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Recent operational activity
              </p>
            </div>

            <div className="grid gap-3 p-4">
              {ACTIVITY_FEED.map((activityItem) => (
                <div
                  key={activityItem.title}
                  className="rounded-xl border border-border/60 bg-background/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-medium text-foreground">
                      {activityItem.title}
                    </p>
                    <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      {activityItem.timestamp}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {activityItem.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <Separator />

        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {COVERAGE_LABELS.map((coverageLabel) => (
            <span key={coverageLabel}>{coverageLabel}</span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
