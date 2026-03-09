import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const CLINICAL_SUPPORT_ROWS = [
  {
    title: "Patient context",
    description:
      "History, labs, and follow-up risk stay visible without forcing another screen change.",
    detail: "Provider starts with context first instead of reconstructing the chart.",
  },
  {
    title: "Fewer clicks",
    description: "Orders, documentation, and next actions stay aligned in one provider flow.",
    detail: "The workspace keeps follow-through moving without extra toggling between tools.",
  },
] as const;

const CLINICAL_WORKSPACE_ITEMS = [
  {
    label: "Next consult",
    value: "09:40",
    detail: "Cardiology follow-up with imaging ready",
  },
  {
    label: "Escalation watch",
    value: "2",
    detail: "High-priority patients awaiting provider action",
  },
  {
    label: "Documentation",
    value: "91%",
    detail: "Shift notes captured before handoff",
  },
] as const;

const CLINICAL_ACTIONS = [
  "Review patient context before entering the room",
  "See schedule changes without leaving the active chart",
  "Move from lab result to documented follow-up in one flow",
] as const;

export function LandingClinicalSlice() {
  return (
    <section
      id="clinical-workflow"
      aria-labelledby="landing-clinical-heading"
      className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-12 md:pb-16 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] lg:items-stretch"
    >
      <div className="flex h-full max-w-sm flex-col gap-5 lg:py-3">
        <Badge variant="secondary" className="border-transparent">
          Provider flow
        </Badge>
        <h2
          id="landing-clinical-heading"
          className="text-2xl font-semibold tracking-tight md:text-3xl"
        >
          Clinical workflow
        </h2>
        <p className="text-sm text-muted-foreground md:text-base">
          Patient context, schedule awareness, and next actions stay visible so
          providers can move faster with less cognitive switching.
        </p>
        <div className="flex flex-col gap-3 rounded-xl bg-muted/40 p-4">
          {CLINICAL_SUPPORT_ROWS.map((supportRow, index) => (
            <div
              key={supportRow.title}
              className={index === 0 ? "flex flex-col gap-2" : "flex flex-col gap-2 border-t border-border/60 pt-3"}
            >
              <p className="text-sm font-medium text-foreground">{supportRow.title}</p>
              <p className="text-sm leading-6 text-muted-foreground">{supportRow.description}</p>
              <p className="text-sm leading-6 text-foreground">{supportRow.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <Card className="h-full justify-between">
        <CardHeader>
          <CardTitle>Provider workspace</CardTitle>
          <CardDescription>
            A scan-first clinical surface that keeps the shift moving without
            burying the next decision.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {CLINICAL_WORKSPACE_ITEMS.map((workspaceItem) => (
              <div
                key={workspaceItem.label}
                className="rounded-xl bg-muted/40 p-3"
              >
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {workspaceItem.label}
                </p>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                  {workspaceItem.value}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {workspaceItem.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-muted/40 p-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Patient context</Badge>
              <Badge variant="outline">Schedule aware</Badge>
              <Badge variant="outline">Next actions visible</Badge>
            </div>
            <ul className="mt-4 flex list-none flex-col gap-3 text-sm text-muted-foreground">
              {CLINICAL_ACTIONS.map((clinicalAction) => (
                <li key={clinicalAction}>{clinicalAction}</li>
              ))}
            </ul>
          </div>
        </CardContent>
        <CardFooter className="justify-between gap-4 text-xs text-muted-foreground">
          <span>Role-aware patient flow</span>
          <span>Built for faster handoffs</span>
        </CardFooter>
      </Card>
    </section>
  );
}
