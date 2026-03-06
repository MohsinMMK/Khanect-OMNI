
import { AlertCircle } from "@/components/icons/phosphor";
import { Badge } from "@/components/ui/badge";

interface AllergiesCardProps {
  count?: number;
  items?: string[];
}

export function AllergiesCard({ count = 2, items = ["Peanuts", "Penicillin"] }: AllergiesCardProps) {
  return (
    <div className="bg-card rounded-2xl p-6 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-muted p-1.5 rounded-full text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-foreground">Allergies</h3>
        </div>
        <Badge variant="secondary" className="bg-muted text-muted-foreground hover:bg-muted">
          {count} alerts
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((allergy, index) => (
          <span
            key={index}
            className="px-3 py-1.5 rounded-lg bg-muted text-sm font-medium text-foreground border border-border"
          >
            {allergy}
          </span>
        ))}
      </div>
    </div>
  );
}
