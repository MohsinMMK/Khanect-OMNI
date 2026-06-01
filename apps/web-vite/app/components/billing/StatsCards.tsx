import { Card, CardContent } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { TrendUp, TrendDown, Wallet, Coins } from "@/components/icons/hugeicons";
import { cn } from "@khanect/ui";

interface StatsCardsProps {
  revenue: number;
  revenueChange: number;
  profit: number;
  profitChange: number;
  className?: string;
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function StatCard({
  title,
  amount,
  change,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  amount: number;
  change: number;
  icon: React.ElementType;
  iconClassName?: string;
}) {
  const isPositive = change >= 0;
  const ChangeIcon = isPositive ? TrendUp : TrendDown;

  return (
    <Card className="flex-1">
      <CardContent className="flex items-center gap-4 p-6">
        <div className={cn("rounded-full p-3", iconClassName)}>
          <Icon className="size-6" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <div className="flex items-center gap-2 mt-1">
            <h3 className="text-2xl font-bold tracking-tight">{formatCurrency(amount)}</h3>
            <Badge
              variant={isPositive ? "default" : "destructive"}
              className={cn(
                "text-xs font-medium",
                isPositive && "bg-success-subtle text-success hover:bg-success-subtle",
              )}
            >
              <ChangeIcon className="size-3 mr-1" />
              {isPositive ? "+" : ""}
              {formatCurrency(Math.abs(change))}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsCards({
  revenue,
  revenueChange,
  profit,
  profitChange,
  className,
}: StatsCardsProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row gap-4", className)}>
      <StatCard
        title="Revenue this month"
        amount={revenue}
        change={revenueChange}
        icon={Wallet}
        iconClassName="bg-primary/10 text-primary"
      />
      <StatCard
        title="Profit this month"
        amount={profit}
        change={profitChange}
        icon={Coins}
        iconClassName="bg-success-subtle text-success"
      />
    </div>
  );
}
