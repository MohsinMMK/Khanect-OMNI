import { Briefcase, ArrowUpRight } from "@/components/icons/phosphor";

interface HistoryItem {
  condition: string;
  date: string;
  code?: string;
}

interface PatientHistoryCardProps {
  history?: HistoryItem[];
}

export function PatientHistoryCard({
  history = [
    { condition: "Ophthalmological consultation", date: "12/12/2023", code: "2ghdy756" },
  ]
}: PatientHistoryCardProps) {
  return (
    <div className="w-full">
      <h3 className="font-semibold text-xl text-zinc-900 dark:text-zinc-100 mb-5 px-2 tracking-tight">Previous diagnosis</h3>

      <div className="space-y-3">
        {history.map((item, index) => (
          <div key={index} className="flex items-start gap-4 p-5 bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl border border-zinc-200/50 dark:border-white/5 rounded-[24px] shadow-xl shadow-black/5 dark:shadow-black/20 relative group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
            {/* Icon */}
            <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 shadow-sm transition-transform group-hover:scale-110 duration-300">
               <Briefcase className="w-5 h-5" />
            </div>

            {/* Content */}
            <div className="flex flex-col gap-2 flex-1 min-w-0">
               <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.condition}</span>

               {item.code && (
                  <span className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full w-fit">
                    {item.code}
                  </span>
               )}
            </div>

            {/* Date & Arrow */}
            <div className="flex flex-col items-end gap-1 shrink-0">
               <div className="w-8 h-8 rounded-full flex justify-center items-center bg-zinc-50 dark:bg-zinc-800/50 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                  <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
               </div>
               <span className="text-[11px] text-zinc-500 font-bold mt-auto pt-4">{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
