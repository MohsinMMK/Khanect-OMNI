import { Activity, Bone, Brain, ChevronRight, Dna, Heart, Shield, Stethoscope, Wind } from "@/components/icons/phosphor";
import { cn } from "@/lib/utils";

interface SystemItem {
  name: string;
  score: number;
  status: string;
  color: string;
}

interface HealthBodySystemsProps {
  systems?: SystemItem[];
}

const defaultSystems: SystemItem[] = [
  { name: "Endocrine system", score: 83, status: "Normal", color: "bg-warning shadow-sm" },
  { name: "Urinary and reproductive system", score: 93, status: "Normal", color: "bg-chart-1 shadow-sm" },
  { name: "Skeletal system", score: 47, status: "Attention", color: "bg-primary shadow-sm" },
  { name: "Immune system", score: 25, status: "Critical", color: "bg-warning shadow-sm" },
  { name: "Digestive system", score: 78, status: "Normal", color: "bg-success shadow-sm" },
  { name: "Cardiovascular system", score: 87, status: "Normal", color: "bg-chart-1 shadow-sm" },
  { name: "Nervous system", score: 90, status: "Normal", color: "bg-primary shadow-sm" },
  { name: "Respiratory system", score: 30, status: "Critical", color: "bg-success shadow-sm" },
];

function getIcon(name: string) {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("endocrine")) return <Dna className="h-5 w-5 text-warning" />;
  if (lowerName.includes("urinary")) return <Activity className="h-5 w-5 text-chart-1" />;
  if (lowerName.includes("skeletal")) return <Bone className="h-5 w-5 text-primary" />;
  if (lowerName.includes("immune")) return <Shield className="h-5 w-5 text-warning" />;
  if (lowerName.includes("cardio")) return <Heart className="h-5 w-5 text-chart-1" />;
  if (lowerName.includes("nervous")) return <Brain className="h-5 w-5 text-primary" />;
  if (lowerName.includes("respiratory")) return <Wind className="h-5 w-5 text-success" />;
  return <Stethoscope className="h-5 w-5 text-muted-foreground dark:text-muted-foreground" />;
}

function getIconBg(name: string) {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("endocrine")) return "bg-warning/10";
  if (lowerName.includes("urinary")) return "bg-chart-1/10";
  if (lowerName.includes("skeletal")) return "bg-primary/10";
  if (lowerName.includes("immune")) return "bg-warning/10";
  if (lowerName.includes("cardio")) return "bg-chart-1/10";
  if (lowerName.includes("nervous")) return "bg-primary/10";
  if (lowerName.includes("respiratory")) return "bg-success/10";
  return "bg-muted0/10";
}

export function HealthBodySystems({ systems = defaultSystems }: HealthBodySystemsProps) {
  const displaySystems = systems.length > 0 ? systems : defaultSystems;

  return (
    <div className="flex flex-col gap-4">
      {displaySystems.map((system, idx) => (
        <div
          key={idx}
          className="group flex cursor-pointer items-center gap-4 rounded-2xl px-3 py-2 transition-colors hover:bg-muted dark:hover:bg-muted/30"
        >
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] transition-transform duration-300 group-hover:scale-110",
              getIconBg(system.name),
            )}
          >
            {getIcon(system.name)}
          </div>

          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground dark:text-foreground">{system.name}</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-muted shadow-inner dark:bg-muted">
              <div
                className={cn("h-full rounded-full transition-all duration-1000 ease-out", system.color)}
                style={{ width: `${system.score}%` }}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="text-right">
              <span className="text-xl font-bold text-foreground dark:text-foreground">{(system.score / 10).toFixed(1)}</span>
              <span className="ml-1 text-xs text-muted-foreground dark:text-muted-foreground">of 10</span>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-primary/10 dark:bg-muted/50">
              <ChevronRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
