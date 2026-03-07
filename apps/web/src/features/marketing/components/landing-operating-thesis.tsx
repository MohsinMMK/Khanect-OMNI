import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const OPERATING_OUTCOMES = [
  {
    title: "Clearer visibility",
    description:
      "Leadership sees capacity, queue pressure, and service status before slowdowns cascade.",
    detail:
      "A shared operating picture replaces fragmented status updates across departments.",
    footerLabel: "Shared signal",
    footerValue: "Capacity and queue watch",
  },
  {
    title: "Faster care operations",
    description:
      "Clinical and operational teams move from alert to action without switching between tools.",
    detail:
      "Patient flow, service coordination, and next-step execution stay aligned in one system.",
    footerLabel: "Speed gain",
    footerValue: "Fewer operational handoffs",
  },
  {
    title: "Lower coordination drag",
    description:
      "Diagnostics, pharmacy, and support teams work from the same live state instead of chasing updates.",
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
      className="mx-auto grid w-full max-w-7xl gap-6 px-6 py-12 md:py-16 lg:grid-cols-2 lg:items-start"
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-muted-foreground">
          Operating thesis
        </p>
        <h2
          id="landing-operating-thesis-heading"
          className="text-2xl font-semibold tracking-tight md:text-3xl"
        >
          Why this platform exists
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          One platform for visibility, clinical flow, service coordination, and
          operational control.
        </p>
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          Built to reduce hidden delays between leadership, providers, and
          operational teams.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {OPERATING_OUTCOMES.map((operatingOutcome) => (
          <Card key={operatingOutcome.title} size="sm" className="h-full">
            <CardHeader>
              <CardTitle>{operatingOutcome.title}</CardTitle>
              <CardDescription>{operatingOutcome.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-foreground">
                {operatingOutcome.detail}
              </p>
            </CardContent>
            <CardFooter className="justify-between gap-3 text-xs text-muted-foreground">
              <span>{operatingOutcome.footerLabel}</span>
              <span>{operatingOutcome.footerValue}</span>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
