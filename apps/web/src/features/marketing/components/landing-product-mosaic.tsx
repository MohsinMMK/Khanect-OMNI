import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MOSAIC_CARDS = [
  {
    title: "Leadership visibility",
    description: "Capacity, queue pressure, and operational status in one command view.",
    eyebrow: "Command view",
    detail: "Occupancy 84% | Queue watch 3 departments",
    className: "sm:col-span-2 md:col-span-6",
  },
  {
    title: "Provider workflow",
    description: "Patient context and next actions surfaced without extra switching.",
    eyebrow: "Clinical flow",
    detail: "Next consult | Labs ready | Follow-up due",
    className: "md:col-span-3",
  },
  {
    title: "Fulfillment coordination",
    description: "Diagnostics and pharmacy queues kept visible and actionable.",
    eyebrow: "Service ops",
    detail: "Queue aging | Batch ready | SLA watch",
    className: "md:col-span-3",
  },
  {
    title: "Facilities execution",
    description: "Jobs, proof, and resolution states tracked in one operational stream.",
    eyebrow: "Task execution",
    detail: "6 open jobs | 2 awaiting proof",
    className: "sm:col-span-2 md:col-span-6",
  },
] as const;

export function LandingProductMosaic() {
  return (
    <div id="workflows" className="grid gap-4 sm:grid-cols-2 md:grid-cols-6 lg:gap-5">
      {MOSAIC_CARDS.map((mosaicCard) => (
        <Card
          key={mosaicCard.title}
          className={`${mosaicCard.className} h-full bg-card/95 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-reduce:transform-none`}
        >
          <CardHeader>
            <Badge variant="outline">{mosaicCard.eyebrow}</Badge>
            <div className="flex flex-col gap-1">
              <CardTitle>{mosaicCard.title}</CardTitle>
              <CardDescription>{mosaicCard.description}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border bg-muted/40 px-3 py-4 text-sm text-foreground">
              {mosaicCard.detail}
            </div>
          </CardContent>
          <CardFooter className="justify-between text-xs text-muted-foreground">
            <span>Role-aware preview</span>
            <span>Live signal</span>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
