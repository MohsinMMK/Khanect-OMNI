import { Card, CardContent, Badge, Avatar, AvatarFallback, AvatarImage } from "@khanect/ui";
import { User } from "@/components/icons/phosphor";
import type { WardBed } from "@khanect/data-layer";
import { cn } from "@khanect/ui/lib/utils";

interface BedCardProps {
  bed: WardBed;
  onClick: () => void;
  patientName?: string;
  patientAvatarUrl?: string;
}

const statusConfig = {
  available: {
    border: "border-t-emerald-500",
    badgeText: "Available",
    badgeClass: "bg-emerald-500/10 text-emerald-600",
  },
  occupied: {
    border: "border-t-primary",
    badgeText: "Occupied",
    badgeClass: "bg-primary/10 text-primary",
  },
  cleaning: {
    border: "border-t-amber-500",
    badgeText: "Cleaning",
    badgeClass: "bg-amber-500/10 text-amber-600",
  },
  maintenance: {
    border: "border-t-slate-400",
    badgeText: "Maintenance",
    badgeClass: "bg-slate-400/10 text-slate-600",
  },
};

export function BedCard({ bed, onClick, patientName, patientAvatarUrl }: BedCardProps) {
  const config = statusConfig[bed.status as keyof typeof statusConfig] ?? statusConfig.maintenance;

  return (
    <Card
      className={cn(
        "w-[140px] h-[120px] cursor-pointer transition-all hover:shadow-md border-t-4",
        config.border,
      )}
      onClick={onClick}
    >
      <CardContent className="flex flex-col h-full p-3 justify-between">
        <div className="flex items-start justify-between">
          <Badge className={cn("text-[10px] px-1.5 py-0", config.badgeClass)}>
            {config.badgeText}
          </Badge>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-2xl font-bold leading-none">{bed.bed_number}</p>
          {bed.status === "occupied" && patientName && (
            <div className="flex items-center gap-1.5">
              {patientAvatarUrl ? (
                <Avatar className="size-6">
                  <AvatarImage src={patientAvatarUrl} alt={patientName} />
                  <AvatarFallback className="text-[10px]">
                    {patientName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <User className="size-4 text-muted-foreground" />
              )}
              <p className="text-xs text-muted-foreground truncate max-w-[80px]">{patientName}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
