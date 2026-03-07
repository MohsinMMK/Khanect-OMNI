import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CLINICAL_SUPPORT_CARDS = [
  {
    title: "Patient context",
    description:
      "History, labs, and follow-up risk stay visible without forcing another screen change.",
    detail:
      "The provider starts with context instead of reconstructing it from scattered screens.",
    footerLabel: "Shift signal",
    footerValue: "Labs ready | Notes synced",
  },
  {
    title: "Fewer clicks",
    description:
      "Orders, documentation, and next actions stay aligned inside one provider flow.",
    detail:
      "The workspace keeps follow-through in motion without extra toggling between tools.",
    footerLabel: "Workflow effect",
    footerValue: "Reduced switching cost",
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
      className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-12 md:pb-16 lg:grid-cols-2 lg:items-start"
    >
      <div className="flex flex-col gap-4">
        <Badge variant="outline">Provider flow</Badge>
        <div className="flex flex-col gap-3">
          <h2
            id="landing-clinical-heading"
            className="text-2xl font-semibold tracking-tight md:text-3xl"
          >
            Clinical workflow
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Patient context, schedule awareness, and next actions stay visible
            so providers can move faster with less cognitive switching.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {CLINICAL_SUPPORT_CARDS.map((supportCard) => (
            <Card key={supportCard.title} size="sm" className="h-full">
              <CardHeader>
                <CardTitle>{supportCard.title}</CardTitle>
                <CardDescription>{supportCard.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-foreground">
                  {supportCard.detail}
                </p>
              </CardContent>
              <CardFooter className="justify-between gap-3 text-xs text-muted-foreground">
                <span>{supportCard.footerLabel}</span>
                <span>{supportCard.footerValue}</span>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Provider workspace</CardTitle>
          <CardDescription>
            A scan-first clinical surface that keeps the shift moving without
            burying the next decision.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {CLINICAL_WORKSPACE_ITEMS.map((workspaceItem) => (
              <div
                key={workspaceItem.label}
                className="rounded-xl bg-muted/40 p-4"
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

          <div className="rounded-xl bg-muted/40 p-4">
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
