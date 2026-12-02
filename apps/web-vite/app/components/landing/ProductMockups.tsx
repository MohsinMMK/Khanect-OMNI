import {
  ArrowRightIcon,
  BedIcon,
  CalendarCheckIcon,
  CircleCheckIcon,
  HeartPulseIcon,
  HospitalIcon,
  ShieldCheckIcon,
} from "lucide-react";
import {
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
  cn,
} from "@khanect/ui";

const queue = [
  { label: "Emergency triage", value: "12 active" },
  { label: "Beds ready", value: "38" },
  { label: "Claims pending", value: "7" },
];

const departments = ["OPD", "IPD", "Lab", "Billing", "Pharmacy"];

const agentSummary = [
  "Shift discharge rounds by 40 minutes to free 11 beds before 6 PM.",
  "Two insurance pre-auth cases need physician notes before submission.",
  "ICU pharmacy stock will cross reorder threshold in 14 hours.",
];

/** A static picture of the operations console, built from coss Card parts. No live data. */
export function ProductConsoleMockup({ className }: { className?: string }) {
  return (
    <Card className={cn("overflow-hidden", className)} aria-label="Product preview">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <HospitalIcon className="size-4 text-muted-foreground" />
          Network command
        </CardTitle>
        <CardDescription>Hyderabad cluster</CardDescription>
        <CardAction>
          <Badge variant="outline">Live operations</Badge>
        </CardAction>
      </CardHeader>
      <CardPanel className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
        <ul className="flex flex-col gap-1" aria-label="Departments">
          {departments.map((item, index) => (
            <li
              key={item}
              className={cn(
                "flex items-center justify-between rounded-md px-3 py-2 text-sm",
                index === 0 ? "bg-accent text-accent-foreground" : "text-muted-foreground",
              )}
            >
              <span>{item}</span>
              <ArrowRightIcon className="size-3.5" />
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {queue.map((item) => (
              <Card key={item.label}>
                <CardHeader>
                  <CardDescription>{item.label}</CardDescription>
                  <CardTitle className="text-2xl font-bold tabular-nums">{item.value}</CardTitle>
                </CardHeader>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Agent summary</CardTitle>
              <CardDescription>Generated from hospital events</CardDescription>
              <CardAction>
                <Badge variant="outline">ABDM ready</Badge>
              </CardAction>
            </CardHeader>
            <CardPanel>
              <ul className="flex flex-col gap-3">
                {agentSummary.map((line) => (
                  <li key={line} className="flex gap-3 text-sm/normal text-muted-foreground">
                    <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-foreground" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </CardPanel>
          </Card>
        </div>
      </CardPanel>
    </Card>
  );
}

const careFlow = [
  { icon: CalendarCheckIcon, label: "Scheduled consultations", value: "186" },
  { icon: BedIcon, label: "Beds turning over", value: "42" },
  { icon: ShieldCheckIcon, label: "Consent reviews", value: "9" },
];

/** "Today at a glance" care-flow card beside the console on the home page. */
export function HospitalPhotoCard({ className }: { className?: string }) {
  return (
    <Card className={cn("justify-end", className)}>
      <CardHeader>
        <CardDescription>Care flow</CardDescription>
        <CardTitle className="text-2xl font-bold">Today at a glance</CardTitle>
        <CardAction>
          <HeartPulseIcon className="size-6 text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardPanel>
        <ul className="flex flex-col">
          {careFlow.map((row) => {
            const Icon = row.icon;
            return (
              <li key={row.label} className="flex items-center justify-between gap-3 border-t py-3">
                <span className="flex items-center gap-3 text-sm">
                  <Icon className="size-4 text-muted-foreground" />
                  {row.label}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">{row.value}</span>
              </li>
            );
          })}
        </ul>
      </CardPanel>
    </Card>
  );
}
