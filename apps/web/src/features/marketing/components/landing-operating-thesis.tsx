import {
  Card,
  CardContent,
} from "@/components/ui/card";

const OPERATING_OUTCOMES = [
  {
    title: "Clearer visibility",
    description:
      "Leadership sees pressure points before slowdowns cascade.",
    detail:
      "A shared operating picture replaces fragmented status updates across departments.",
    footerLabel: "Shared signal",
    footerValue: "Capacity and queue watch",
  },
  {
    title: "Faster care operations",
    description:
      "Teams move from alert to action without switching systems.",
    detail:
      "Patient flow, service coordination, and next-step execution stay aligned in one system.",
    footerLabel: "Speed gain",
    footerValue: "Fewer operational handoffs",
  },
  {
    title: "Lower coordination drag",
    description:
      "Diagnostics, pharmacy, and support teams work from one live state.",
    detail:
      "Cross-functional work stays accountable with fewer follow-ups and less manual reconciliation.",
    footerLabel: "Operational effect",
    footerValue: "Less coordination overhead",
  },
] as const;

export function LandingOperatingThesis() {
  return (
    <section
      id="operating-thesis"
      aria-labelledby="landing-operating-thesis-heading"
      className="mx-auto grid w-full max-w-7xl gap-6 px-6 py-12 md:py-16 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] lg:items-start"
    >
      <div className="flex max-w-sm flex-col gap-5 lg:py-3">
        <p className="text-sm font-medium text-muted-foreground">
          Operating thesis
        </p>
        <h2
          id="landing-operating-thesis-heading"
          className="text-2xl font-semibold tracking-tight md:text-3xl"
        >
          Why this platform exists
        </h2>
        <p className="text-sm text-muted-foreground md:text-base">
          One platform for visibility, clinical flow, service coordination, and
          operational control.
        </p>
        <p className="text-sm text-muted-foreground md:text-base">
          Built to reduce hidden delays between leadership, providers, and
          operational teams.
        </p>
      </div>

      <Card size="sm" className="h-full border-border/70 bg-card/95">
        <CardContent className="p-0">
          {OPERATING_OUTCOMES.map((operatingOutcome, index) => (
            <div
              key={operatingOutcome.title}
              className={[
                "px-5 py-4 md:px-6",
                index > 0 ? "border-t border-border/60" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="flex flex-col gap-3">
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  {operatingOutcome.title}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {operatingOutcome.description}
                </p>
                <p className="text-sm leading-6 text-foreground">
                  {operatingOutcome.detail}
                </p>
                <div className="flex flex-col gap-1 border-l-2 border-primary/25 pl-3 pt-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    {operatingOutcome.footerLabel}
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {operatingOutcome.footerValue}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
