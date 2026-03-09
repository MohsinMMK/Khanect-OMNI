import { Activity, Clock } from "@/components/icons/phosphor";

interface Diagnosis {
  title: string;
  date: string;
  status: string;
}

interface DiagnosisHistoryProps {
  history?: Diagnosis[];
}

export function DiagnosisHistory({
  history = [
    { title: "Hypertension", date: "Jan 2024", status: "Active" },
    { title: "Type 2 Diabetes", date: "Nov 2023", status: "Managed" },
  ],
}: DiagnosisHistoryProps) {
  return (
    <div className="rounded-2xl bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="rounded-full bg-warning/10 p-1.5 text-warning">
          <Activity className="h-4 w-4" />
        </div>
        <h3 className="font-semibold text-foreground">Diagnosis History</h3>
      </div>

      <div className="relative flex flex-col gap-6 border-l-2 border-border pl-4">
        {history.map((item, index) => (
          <div key={index} className="relative">
            <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-warning/30 bg-muted/60" />

            <h4 className="text-sm font-medium text-foreground">{item.title}</h4>
            <div className="mt-1 flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" /> {item.date}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  item.status === "Active" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
