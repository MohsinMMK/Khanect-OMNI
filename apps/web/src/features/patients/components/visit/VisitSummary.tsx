import { AlertCircle, Eye } from "@/components/icons/phosphor";
import { Badge } from "@/components/ui/badge";

interface VisitSummaryProps {
  complaints?: string[];
  observation?: string;
  diagnoses?: string[];
}

const defaultProps = {
  complaints: ["Fever", "Caught", "Heart Burn"],
  observation:
    "Patient presented with sustained high fever and persistent cough. Examination reveals inflammation in the throat. Heart beat is slightly elevated but consistent.",
  diagnoses: ["Viral Infection", "Possible Bronchitis"],
};

export function VisitSummary({
  complaints = defaultProps.complaints,
  observation = defaultProps.observation,
}: VisitSummaryProps) {
  return (
    <div className="h-full flex flex-col gap-6 rounded-[28px] border border-border/50 bg-card/60 p-6 shadow-soft backdrop-blur-xl dark:border-border/50 dark:bg-card/40">
      <div>
        <h3 className="mb-4 flex items-center gap-3 text-lg font-semibold tracking-tight text-foreground dark:text-foreground">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chart-1/10">
            <AlertCircle className="h-5 w-5 text-chart-1" />
          </div>
          Patient&apos;s complain
        </h3>
        <div className="flex flex-wrap gap-2 pl-2">
          {complaints.map((item) => (
            <Badge
              key={item}
              variant="secondary"
              className="rounded-full border border-border/50 bg-muted px-4 py-2 text-sm font-medium text-muted-foreground shadow-sm transition-transform hover:scale-105 dark:border-border/50 dark:bg-muted dark:text-muted-foreground"
            >
              {item}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-4 flex items-center gap-3 text-lg font-semibold tracking-tight text-foreground dark:text-foreground">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success/10">
            <Eye className="h-5 w-5 text-success" />
          </div>
          Observation
        </h3>
        <p className="rounded-3xl border border-border/50 bg-muted p-5 text-sm font-medium leading-relaxed text-muted-foreground shadow-inner dark:border-border/50 dark:bg-muted/50 dark:text-muted-foreground">
          {observation}
        </p>
      </div>
    </div>
  );
}
