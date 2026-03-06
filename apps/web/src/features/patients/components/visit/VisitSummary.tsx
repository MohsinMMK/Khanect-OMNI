import { AlertCircle, Eye } from "@/components/icons/phosphor";
import { Badge } from "@/components/ui/badge";

interface VisitSummaryProps {
  complaints?: string[];
  observation?: string;
  diagnoses?: string[];
}

const defaultProps = {
  complaints: ["Fever", "Caught", "Heart Burn"],
  observation: "Patient presented with sustained high fever and persistent cough. Examination reveals inflammation in the throat. Heart beat is slightly elevated but consistent.",
  diagnoses: ["Viral Infection", "Possible Bronchitis"]
};

export function VisitSummary({ 
  complaints = defaultProps.complaints, 
  observation = defaultProps.observation
}: VisitSummaryProps) {
  return (
    <div className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl rounded-[28px] p-6 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 h-full space-y-6">
      {/* Complaints Section */}
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-3 tracking-tight">
          <div className="w-10 h-10 rounded-full bg-pink-500/10 dark:bg-pink-500/20 flex items-center justify-center shrink-0">
             <AlertCircle className="h-5 w-5 text-pink-500 dark:text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]" />
          </div>
          Patient&apos;s complain
        </h3>
        <div className="flex flex-wrap gap-2 pl-2">
          {complaints.map((item) => (
            <Badge 
              key={item} 
              variant="secondary" 
              className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2 text-sm font-medium rounded-full border border-zinc-200/50 dark:border-zinc-700/50 shadow-sm transition-transform hover:scale-105"
            >
              {item}
            </Badge>
          ))}
        </div>
      </div>

      {/* Observation Section */}
      <div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-3 tracking-tight">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
             <Eye className="h-5 w-5 text-emerald-500 dark:text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          </div>
          Observation
        </h3>
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-800/50 p-5 rounded-3xl border border-zinc-200/50 dark:border-zinc-700/50 shadow-inner">
          {observation}
        </p>
      </div>
    </div>
  );
}
