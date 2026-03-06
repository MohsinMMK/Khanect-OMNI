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
  notes: "Physical examination highlights mild inflammation in the pharynx. Lymph nodes are slightly swollen but not tender. Lungs sound clear.",
  date: "Today, 10:15 AM"
};

export function ExaminationCard({ exam = defaultExam }: ExaminationCardProps) {
  return (
    <div className="bg-amber-400 dark:bg-amber-500/10 backdrop-blur-xl rounded-[28px] p-6 shadow-xl shadow-amber-500/20 dark:shadow-black/20 border border-amber-300/50 dark:border-amber-500/20 relative overflow-hidden transition-transform duration-300 hover:-translate-y-1">
      {/* Decorative Background */}
      <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/20 dark:bg-amber-400/10 blur-2xl" />
      <div className="absolute right-10 bottom-4 w-16 h-16 rounded-full bg-white/20 dark:bg-amber-400/10 blur-xl" />
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-5">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-[16px] bg-white/30 dark:bg-amber-400/20 backdrop-blur-sm flex items-center justify-center shadow-inner border border-white/20 dark:border-amber-400/10">
              <Stethoscope className="h-6 w-6 text-amber-900 dark:text-amber-200 drop-shadow-md" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-amber-950 dark:text-amber-100 tracking-tight">Physical Examination</h3>
              <p className="text-xs font-semibold text-amber-900/70 dark:text-amber-200/70">{exam.date}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/40 dark:bg-zinc-900/40 rounded-3xl p-5 backdrop-blur-md mb-5 border border-white/30 dark:border-zinc-700/50 shadow-inner">
          <p className="text-sm text-amber-950 dark:text-amber-100 font-medium leading-relaxed">
            &quot;{exam.notes}&quot;
          </p>
        </div>
        
        <div className="flex justify-between items-center text-sm pt-2">
          <div className="flex flex-col gap-0.5">
            <p className="font-bold text-amber-950 dark:text-amber-100">{exam.doctor}</p>
            <p className="text-xs font-semibold text-amber-900/80 dark:text-amber-200/70">{exam.specialty}</p>
          </div>
          
          <Button size="sm" variant="ghost" className="hover:bg-white/30 dark:hover:bg-amber-400/20 text-amber-950 dark:text-amber-100 font-bold rounded-full px-5 h-9 transition-colors border border-transparent hover:border-white/20 dark:hover:border-amber-400/10">
            View Report
          </Button>
        </div>
      </div>
    </div>
  );
}
