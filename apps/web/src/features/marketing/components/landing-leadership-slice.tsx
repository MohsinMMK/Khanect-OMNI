import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const LEADERSHIP_METRICS = [
  {
    label: "Bed occupancy",
    value: "84%",
    detail: "Live census across active wards",
  },
  {
    label: "Queue watch",
    value: "3",
    detail: "Departments trending above target",
  },
  {
    label: "Escalations",
    value: "2",
    detail: "Operational issues awaiting action",
  },
] as const;

const LEADERSHIP_PANEL_GROUPS = [
  {
    title: "Capacity pressure",
    items: ["ICU nearing threshold", "Step-down beds constrained", "Day-care turnover stable"],
  },
  {
    title: "Queue attention",
    items: [
      "Emergency registration queue rising",
      "Diagnostics backlog within SLA watch",
      "Discharge coordination cleared by noon",
    ],
  },
] as const;

export function LandingLeadershipSlice() {
  return (
    <section
      id="leadership"
      aria-labelledby="landing-leadership-heading"
      className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-12 md:pb-16 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,0.35fr)] lg:items-start"
    >
      <div className="flex max-w-sm flex-col gap-5 lg:order-2 lg:py-3">
        <p className="text-sm font-medium text-muted-foreground">
          Leadership command view
        </p>
        <h2
          id="landing-leadership-heading"
          className="text-2xl font-semibold tracking-tight md:text-3xl"
        >
          Leadership visibility
        </h2>
        <p className="text-sm text-muted-foreground md:text-base">
          Command-center visibility across capacity, queue pressure, and
          escalation paths without waiting for manual rollups.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-muted/40 p-3">
            <p className="text-sm font-medium text-foreground">
              One place to scan service health
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Leadership can spot constrained beds, rising queues, and blocked
              follow-through before delays reach patients.
            </p>
          </div>
          <div className="rounded-xl bg-muted/40 p-3">
            <p className="text-sm font-medium text-foreground">
              Confident operational oversight
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The interface reads like an operating layer for the hospital,
              rather than a collection of disconnected team screens.
            </p>
          </div>
        </div>
      </div>

      <Card className="justify-between lg:order-1">
        <CardHeader>
          <CardTitle>Live operating view</CardTitle>
          <CardDescription>
            A scan-first proof panel for capacity, queue risk, and active
            escalations.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {LEADERSHIP_METRICS.map((leadershipMetric) => (
              <div
                key={leadershipMetric.label}
                className="rounded-xl bg-muted/40 p-3"
              >
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {leadershipMetric.label}
                </p>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                  {leadershipMetric.value}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {leadershipMetric.detail}
                </p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="grid gap-4 lg:grid-cols-2">
            {LEADERSHIP_PANEL_GROUPS.map((leadershipPanelGroup) => (
              <div
                key={leadershipPanelGroup.title}
                className="rounded-xl bg-muted/40 p-3"
              >
                <p className="text-sm font-medium text-foreground">
                  {leadershipPanelGroup.title}
                </p>
                <ul className="mt-3 flex list-none flex-col gap-2 text-sm text-muted-foreground">
                  {leadershipPanelGroup.items.map((leadershipPanelItem) => (
                    <li key={leadershipPanelItem}>{leadershipPanelItem}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="justify-between gap-4 text-xs text-muted-foreground">
          <span>Audit-ready status changes</span>
          <span>Role-aware command center</span>
        </CardFooter>
      </Card>
    </section>
  );
}
