
import { cn } from "@/lib/utils";
import { Dna, Shield, Bone, Heart, Brain, Wind, Activity, ChevronRight, Stethoscope } from "lucide-react";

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
  { name: "Endocrine system", score: 83, status: "Normal", color: "bg-accent-yellow" },
  { name: "Urinary and reproductive system", score: 93, status: "Normal", color: "bg-accent-pink" },
  { name: "Skeletal system", score: 47, status: "Attention", color: "bg-blue-300" },
  { name: "Immune system", score: 25, status: "Critical", color: "bg-accent-yellow" },
  { name: "Digestive system", score: 78, status: "Normal", color: "bg-green-700" },
  { name: "Cardiovascular system", score: 87, status: "Normal", color: "bg-accent-pink" },
  { name: "Nervous system", score: 90, status: "Normal", color: "bg-blue-300" },
  { name: "Respiratory system", score: 30, status: "Critical", color: "bg-green-700" },
];

const getIcon = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("endocrine")) return <Dna className="w-5 h-5 text-gray-700" />;
  if (lowerName.includes("urinary")) return <Activity className="w-5 h-5 text-gray-700" />;
  if (lowerName.includes("skeletal")) return <Bone className="w-5 h-5 text-gray-700" />;
  if (lowerName.includes("immune")) return <Shield className="w-5 h-5 text-gray-700" />;
  if (lowerName.includes("cardio")) return <Heart className="w-5 h-5 text-gray-700" />;
  if (lowerName.includes("nervous")) return <Brain className="w-5 h-5 text-gray-700" />;
  if (lowerName.includes("respiratory")) return <Wind className="w-5 h-5 text-gray-700" />;
  return <Stethoscope className="w-5 h-5 text-gray-700" />;
};

const getIconBg = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("endocrine")) return "bg-accent-yellow/30";
    if (lowerName.includes("urinary")) return "bg-accent-pink/30";
    if (lowerName.includes("skeletal")) return "bg-blue-200";
    if (lowerName.includes("immune")) return "bg-accent-yellow/30";
    if (lowerName.includes("cardio")) return "bg-accent-pink/30";
    if (lowerName.includes("nervous")) return "bg-blue-200";
    return "bg-gray-200";
}

export function HealthBodySystems({ systems = defaultSystems }: HealthBodySystemsProps) {
  // Use passed systems if they map correctly, or default for the visuals if we need specific mock data for the demo
  // Merging logic or just using default for the "look" request
  const displaySystems = systems.length > 0 ? systems : defaultSystems;

  return (
    <div className="space-y-4">
      {displaySystems.map((system, idx) => (
        <div key={idx} className="flex items-center gap-4 py-1">
          {/* Icon Circle */}
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0", getIconBg(system.name))}>
            {getIcon(system.name)}
          </div>

          {/* Content */}
          <div className="flex-1 space-y-1.5">
             <div className="flex justify-between items-center">
                <span className="font-semibold text-foreground text-sm">{system.name}</span>
             </div>
             
             {/* Progress Bar Container */}
             <div className="h-2.5 w-full bg-black/5 rounded-full overflow-hidden">
                <div 
                   className={cn("h-full rounded-full", system.color)} 
                   style={{ width: `${system.score}%` }} 
                />
             </div>
          </div>

          {/* Score */}
          <div className="flex items-center gap-4 shrink-0">
             <div className="text-right mt-3">
                <span className="text-xl font-bold text-foreground">{(system.score / 10).toFixed(1)}</span>
                <span className="text-xs text-muted-foreground ml-1">of 10</span>
             </div>
             <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 transition-colors">
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
             </button>
          </div>
        </div>
      ))}
    </div>
  );
}
