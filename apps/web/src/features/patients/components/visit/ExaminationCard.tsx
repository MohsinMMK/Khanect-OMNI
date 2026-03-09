import { Stethoscope } from "@/components/icons/phosphor";
import { Button } from "@/components/ui/button";

interface ExaminationCardProps {
  exam?: {
    doctor: string;
    specialty: string;
    notes: string;
    date: string;
  };
}

const defaultExam = {
  doctor: "Dr. Sarah Smith",
  specialty: "General Physician",
  notes:
    "Physical examination highlights mild inflammation in the pharynx. Lymph nodes are slightly swollen but not tender. Lungs sound clear.",
  date: "Today, 10:15 AM",
};

export function ExaminationCard({ exam = defaultExam }: ExaminationCardProps) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-warning/20 bg-warning/15 p-6 shadow-soft transition-transform duration-300 hover:-translate-y-1">
      <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-card/20 blur-2xl" />
      <div className="absolute right-10 bottom-4 h-16 w-16 rounded-full bg-card/20 blur-xl" />

      <div className="relative z-10">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-border/50 bg-card/30 backdrop-blur-sm shadow-inner">
              <Stethoscope className="h-6 w-6 text-warning" />
            </div>
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">Physical Examination</h3>
              <p className="text-xs font-semibold text-muted-foreground">{exam.date}</p>
            </div>
          </div>
        </div>

        <div className="mb-5 rounded-3xl border border-border/30 bg-card/40 p-5 shadow-inner backdrop-blur-md dark:border-border/50 dark:bg-card/40">
          <p className="text-sm font-medium leading-relaxed text-foreground">&quot;{exam.notes}&quot;</p>
        </div>

        <div className="flex items-center justify-between pt-2 text-sm">
          <div className="flex flex-col gap-0.5">
            <p className="font-bold text-foreground">{exam.doctor}</p>
            <p className="text-xs font-semibold text-muted-foreground">{exam.specialty}</p>
          </div>

          <Button
            size="sm"
            variant="ghost"
            className="h-9 rounded-full border border-transparent px-5 font-bold text-foreground transition-colors hover:border-border/40 hover:bg-card/40 dark:hover:bg-warning/10"
          >
            View Report
          </Button>
        </div>
      </div>
    </div>
  );
}
