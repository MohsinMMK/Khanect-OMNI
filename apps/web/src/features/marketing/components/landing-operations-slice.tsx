import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const QUEUE_STATUS_BADGES = [
  { label: "Diagnostics", variant: "secondary" as const },
  { label: "Pharmacy", variant: "outline" as const },
  { label: "SLA watch", variant: "outline" as const },
] as const;

const SERVICE_QUEUE_ROWS = [
  {
    label: "Lab batches",
    value: "12 ready",
    detail: "Urgent samples prioritized before the noon cycle",
  },
  {
    label: "Pharmacy requests",
    value: "4 aging",
    detail: "Dispense queue visible before discharges stall",
  },
  {
    label: "Support tasks",
    value: "7 open",
    detail: "Transport and bed-turnover jobs sequenced by urgency",
  },
] as const;

const FACILITIES_PROOF_ROWS = [
  "Ward sanitation ticket closed with photo proof",
  "HVAC inspection verified before reopening the room",
  "Biomedical maintenance logged with timestamped resolution",
] as const;

export function LandingOperationsSlice() {
  return (
    <section
      id="operations"
      aria-labelledby="landing-operations-heading"
      className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-12 md:pb-16 lg:grid-cols-2 lg:items-start"
    >
      <div className="flex flex-col gap-4 lg:order-2">
        <Badge variant="outline">Operational execution</Badge>
        <div className="flex flex-col gap-3">
          <h2
            id="landing-operations-heading"
            className="text-2xl font-semibold tracking-tight md:text-3xl"
          >
            Fulfillment and facilities
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Diagnostics, pharmacy, and facilities teams work from the same live
            state so queues move, jobs close, and service proof stays attached.
          </p>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            The interface makes execution visible to leadership without losing
            the detail teams need to resolve work confidently.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:order-1">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-2">
              {QUEUE_STATUS_BADGES.map((queueStatusBadge) => (
                <Badge key={queueStatusBadge.label} variant={queueStatusBadge.variant}>
                  {queueStatusBadge.label}
                </Badge>
              ))}
            </div>
            <CardTitle>Service queue</CardTitle>
            <CardDescription>
              Diagnostics, pharmacy, and support work stay visible in one queue
              picture instead of fragmenting across teams.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {SERVICE_QUEUE_ROWS.map((queueRow) => (
              <div key={queueRow.label} className="rounded-xl bg-muted/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-foreground">
                    {queueRow.label}
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {queueRow.value}
                  </p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {queueRow.detail}
                </p>
              </div>
            ))}
          </CardContent>
          <CardFooter className="justify-between gap-4 text-xs text-muted-foreground">
            <span>Queue aging visible</span>
            <span>Cross-team coordination</span>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <Badge variant="outline">Facilities execution</Badge>
            <CardTitle>Photo proof</CardTitle>
            <CardDescription>
              Resolution evidence stays attached to operational work so teams can
              verify completion instead of chasing confirmation manually.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex list-none flex-col gap-3 text-sm text-muted-foreground">
              {FACILITIES_PROOF_ROWS.map((proofRow) => (
                <li key={proofRow} className="rounded-xl bg-muted/40 p-4">
                  {proofRow}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="justify-between gap-4 text-xs text-muted-foreground">
            <span>Evidence-style closure</span>
            <span>Audit-ready resolution trail</span>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
