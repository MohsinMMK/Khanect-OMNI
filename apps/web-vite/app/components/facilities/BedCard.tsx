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
    badgeClass: "bg-data-teal/10 text-success",
  },
  occupied: {
    border: "border-t-primary",
    badgeText: "Occupied",
    badgeClass: "bg-primary/10 text-primary",
  },
  cleaning: {
    border: "border-t-amber-500",
    badgeText: "Cleaning",
    badgeClass: "bg-warning/10 text-warning",
  },
  maintenance: {
    border: "border-t-muted-foreground",
    badgeText: "Maintenance",
    badgeClass: "bg-muted text-muted-foreground",
  },
};

export function BedCard({ bed, onClick, patientName, patientAvatarUrl }: BedCardProps) {
  const config = statusConfig[bed.status as keyof typeof statusConfig] ?? statusConfig.maintenance;

  return (
    <Card
      className={cn(
        "w-[140px] h-[120px] cursor-pointer transition-all  border-t-4",
        config.border,
      )}
      onClick={onClick}
    >
      <CardContent className="flex flex-col h-full p-3 justify-between">
        <div className="flex items-start justify-between">
          <Badge className={cn("text-xs px-1.5 py-0", config.badgeClass)}>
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
                  <AvatarFallback className="text-xs">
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
