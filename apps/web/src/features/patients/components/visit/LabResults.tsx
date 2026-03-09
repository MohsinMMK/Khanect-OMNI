import { Activity, Droplets, FlaskConical } from "@/components/icons/phosphor";

type ResultTone = "chart1" | "success" | "primary";

interface ResultItem {
  id: string;
  name: string;
  value: string;
  unit: string;
  status: "Normal" | "High" | "Low";
  date: string;
  icon: "blood" | "flask" | "activity";
  tone: ResultTone;
}

interface LabResultsProps {
  results?: ResultItem[];
}

const defaultResults: ResultItem[] = [
  {
    id: "1",
    name: "RBC Count",
    value: "4.85",
    unit: "million cells/mcL",
    status: "Normal",
    date: "Today, 09:30 AM",
    icon: "blood",
    tone: "chart1",
  },
  {
    id: "2",
    name: "Glucose Fasting",
    value: "145",
    unit: "mg/dL",
    status: "High",
    date: "Today, 09:45 AM",
    icon: "flask",
    tone: "success",
  },
];

const toneClasses: Record<ResultTone, string> = {
  chart1: "bg-chart-1/10 text-chart-1",
  success: "bg-success/10 text-success",
  primary: "bg-primary/10 text-primary",
};

const statusClasses: Record<ResultItem["status"], string> = {
  Normal: "border border-success/20 bg-success/10 text-success",
  High: "border border-destructive/20 bg-destructive/10 text-destructive",
  Low: "border border-primary/20 bg-primary/10 text-primary",
};

export function LabResults({ results = defaultResults }: LabResultsProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="mb-5 px-2 text-xl font-semibold tracking-tight text-foreground dark:text-foreground">Lab Results</h3>

      {results.map((result) => (
        <div
          key={result.id}
          className="group flex items-center justify-between rounded-[24px] border border-border/50 bg-card/60 p-5 shadow-soft backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 dark:border-border/50 dark:bg-card/40"
        >
          <div className="flex items-center gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] transition-transform duration-300 group-hover:scale-110 ${toneClasses[result.tone]}`}
            >
              {result.icon === "blood" && <Droplets className="h-6 w-6" />}
              {result.icon === "flask" && <FlaskConical className="h-6 w-6" />}
              {result.icon === "activity" && <Activity className="h-6 w-6" />}
            </div>

            <div className="flex flex-col gap-0.5">
              <p className="font-semibold text-foreground transition-colors group-hover:text-primary dark:text-foreground">
                {result.name}
              </p>
              <p className="text-xs font-medium text-muted-foreground dark:text-muted-foreground">{result.date}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 text-right">
            <p className="text-xl leading-none font-bold text-foreground dark:text-foreground">
              {result.value}
              <span className="ml-1 text-xs font-semibold text-muted-foreground dark:text-muted-foreground">{result.unit}</span>
            </p>
            <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${statusClasses[result.status]}`}>
              {result.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
