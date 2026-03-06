import { FlaskConical, Droplets, Activity } from "@/components/icons/phosphor";

interface ResultItem {
  id: string;
  name: string;
  value: string;
  unit: string;
  status: "Normal" | "High" | "Low";
  date: string;
  icon: "blood" | "flask" | "activity";
  color: string;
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
    color: "pink"
  },
  { 
    id: "2", 
    name: "Glucose Fasting", 
    value: "145", 
    unit: "mg/dL", 
    status: "High", 
    date: "Today, 09:45 AM", 
    icon: "flask",
    color: "emerald"
  }
];

export function LabResults({ results = defaultResults }: LabResultsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-5 px-2 tracking-tight">Lab Results</h3>
      
      {results.map((result) => (
        <div key={result.id} className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl rounded-[24px] p-5 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 flex items-center justify-between transition-transform hover:-translate-y-1 duration-300 group">
          <div className="flex items-center gap-4">
            <div className={`h-12 w-12 rounded-[16px] flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 duration-300 ${
                result.color === 'pink' ? 'bg-pink-500/10 dark:bg-pink-500/20 text-pink-500 dark:text-pink-400' :
                result.color === 'emerald' ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 dark:text-emerald-400' :
                'bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400'
            }`}>
              {result.icon === 'blood' && <Droplets className="h-6 w-6 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]" />}
              {result.icon === 'flask' && <FlaskConical className="h-6 w-6 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />}
              {result.icon === 'activity' && <Activity className="h-6 w-6 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />}
            </div>
            
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{result.name}</p>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{result.date}</p>
            </div>
          </div>
          
          <div className="text-right flex flex-col justify-between items-end gap-2">
            <p className="font-bold text-xl text-zinc-900 dark:text-zinc-100 leading-none">
              {result.value} <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 ml-1">{result.unit}</span>
            </p>
            <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
              result.status === 'Normal' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-400/20' : 
              result.status === 'High' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 dark:border-red-400/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 
              'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 dark:border-blue-400/20'
            }`}>
              {result.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
