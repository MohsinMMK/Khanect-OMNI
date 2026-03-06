import { cn } from "@/lib/utils";
import { Dna, Shield, Bone, Heart, Brain, Wind, Activity, ChevronRight, Stethoscope } from "@/components/icons/phosphor";

interface SystemItem {
  name: string;
  score: number; // 0-100
  status: string;
  color: string;
}

interface HealthBodySystemsProps {
  systems?: SystemItem[];
}

const defaultSystems: SystemItem[] = [
  { name: "Endocrine system", score: 83, status: "Normal", color: "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]" },
  { name: "Urinary and reproductive system", score: 93, status: "Normal", color: "bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.6)]" },
  { name: "Skeletal system", score: 47, status: "Attention", color: "bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.6)]" },
  { name: "Immune system", score: 25, status: "Critical", color: "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]" },
  { name: "Digestive system", score: 78, status: "Normal", color: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]" },
  { name: "Cardiovascular system", score: 87, status: "Normal", color: "bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.6)]" },
  { name: "Nervous system", score: 90, status: "Normal", color: "bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.6)]" },
  { name: "Respiratory system", score: 30, status: "Critical", color: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]" },
];

const getIcon = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("endocrine")) return <Dna className="w-5 h-5 text-amber-500 dark:text-amber-400" />;
  if (lowerName.includes("urinary")) return <Activity className="w-5 h-5 text-pink-500 dark:text-pink-400" />;
  if (lowerName.includes("skeletal")) return <Bone className="w-5 h-5 text-blue-500 dark:text-blue-400" />;
  if (lowerName.includes("immune")) return <Shield className="w-5 h-5 text-amber-500 dark:text-amber-400" />;
  if (lowerName.includes("cardio")) return <Heart className="w-5 h-5 text-pink-500 dark:text-pink-400" />;
  if (lowerName.includes("nervous")) return <Brain className="w-5 h-5 text-blue-500 dark:text-blue-400" />;
  if (lowerName.includes("respiratory")) return <Wind className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />;
  return <Stethoscope className="w-5 h-5 text-zinc-500 dark:text-zinc-400" />;
};

const getIconBg = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("endocrine")) return "bg-amber-500/10 dark:bg-amber-500/20";
    if (lowerName.includes("urinary")) return "bg-pink-500/10 dark:bg-pink-500/20";
    if (lowerName.includes("skeletal")) return "bg-blue-500/10 dark:bg-blue-500/20";
    if (lowerName.includes("immune")) return "bg-amber-500/10 dark:bg-amber-500/20";
    if (lowerName.includes("cardio")) return "bg-pink-500/10 dark:bg-pink-500/20";
    if (lowerName.includes("nervous")) return "bg-blue-500/10 dark:bg-blue-500/20";
    if (lowerName.includes("respiratory")) return "bg-emerald-500/10 dark:bg-emerald-500/20";
    return "bg-zinc-500/10 dark:bg-zinc-500/20";
}

export function HealthBodySystems({ systems = defaultSystems }: HealthBodySystemsProps) {
  // Use passed systems if they map correctly, or default for the visuals if we need specific mock data for the demo
  // Merging logic or just using default for the "look" request
  const displaySystems = systems.length > 0 ? systems : defaultSystems;

  return (
    <div className="space-y-4">
      {displaySystems.map((system, idx) => (
        <div key={idx} className="flex items-center gap-4 py-2 px-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 rounded-2xl transition-colors group cursor-pointer">
          {/* Icon Circle */}
          <div className={cn("w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 duration-300", getIconBg(system.name))}>
            {getIcon(system.name)}
          </div>

          {/* Content */}
          <div className="flex-1 space-y-2">
             <div className="flex justify-between items-center">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">{system.name}</span>
             </div>
             
             {/* Progress Bar Container */}
             <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden shadow-inner">
                <div 
                   className={cn("h-full rounded-full transition-all duration-1000 ease-out", system.color)} 
                   style={{ width: `${system.score}%` }} 
                />
             </div>
          </div>

          {/* Score */}
          <div className="flex items-center gap-3 shrink-0">
             <div className="text-right">
                <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{(system.score / 10).toFixed(1)}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 ml-1">of 10</span>
             </div>
             <div className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-50 dark:bg-zinc-800/50 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
             </div>
          </div>
        </div>
      ))}
    </div>
  );
}
