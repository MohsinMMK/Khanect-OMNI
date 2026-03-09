import { ArrowUpRight, Briefcase } from "@/components/icons/phosphor";

interface HistoryItem {
  condition: string;
  date: string;
  code?: string;
}

interface PatientHistoryCardProps {
  history?: HistoryItem[];
}

export function PatientHistoryCard({
  history = [{ condition: "Ophthalmological consultation", date: "12/12/2023", code: "2ghdy756" }],
}: PatientHistoryCardProps) {
  return (
    <div className="w-full">
      <h3 className="mb-5 px-2 text-xl font-semibold tracking-tight text-foreground dark:text-foreground">
        Previous diagnosis
      </h3>

      <div className="flex flex-col gap-3">
        {history.map((item, index) => (
          <div
            key={index}
            className="group relative flex items-start gap-4 rounded-[24px] border border-border/50 bg-card/60 p-5 shadow-soft backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated dark:border-border/50 dark:bg-card/40"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-transform duration-300 group-hover:scale-110 dark:border-border dark:bg-muted dark:text-muted-foreground">
              <Briefcase className="h-5 w-5" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-sm leading-tight font-semibold text-foreground transition-colors group-hover:text-primary dark:text-foreground">
                {item.condition}
              </span>

              {item.code && (
                <span className="w-fit rounded-full border border-border bg-muted px-2.5 py-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:border-border dark:bg-muted dark:text-muted-foreground">
                  {item.code}
                </span>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary/10 dark:bg-muted/50">
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
              </div>
              <span className="mt-auto pt-4 text-[11px] font-bold text-muted-foreground">{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
