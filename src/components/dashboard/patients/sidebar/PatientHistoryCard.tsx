import { Briefcase, ArrowUpRight } from "lucide-react";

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
      <h3 className="text-xl font-bold text-foreground mb-4">Previous diagnosis</h3>

      <div className="space-y-3">
        {history.map((item, index) => (
          <div key={index} className="flex items-start gap-3 p-4 bg-[#F2EBFA] rounded-xl relative group hover:shadow-sm transition-shadow">
            {/* Icon */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${index % 2 === 0 ? 'bg-blue-100/50 text-blue-600' : 'bg-pink-100/50 text-pink-600'}`}>
               <Briefcase className="w-5 h-5" />
            </div>

            {/* Content */}
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
               <span className="font-bold text-foreground text-sm leading-tight">{item.condition}</span>
               
               {item.code && (
                  <span className="bg-[#EADCF8] text-purple-900 text-[10px] font-bold px-2 py-0.5 rounded-md w-fit">
                    {item.code}
                  </span>
               )}
            </div>

            {/* Date & Arrow */}
            <div className="flex flex-col items-end gap-1">
               <ArrowUpRight className="w-4 h-4 text-foreground/60" />
               <span className="text-xs text-muted-foreground font-medium mt-auto pt-4">{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
