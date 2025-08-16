import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "stable";
  trendValue?: string;
};

export function StatCard({ title, value, icon: Icon, trend, trendValue }: StatCardProps) {
  const TrendIcon = trend === "up" ? ArrowUp : trend === "down" ? ArrowDown : Minus;
  const trendColor = trend === "up" ? "text-emerald-500" : trend === "down" ? "text-red-500" : "text-muted-foreground";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && trendValue && (
           <p className={cn("text-xs text-muted-foreground flex items-center", trendColor)}>
            <TrendIcon className="h-3 w-3 mr-1" />
            {trend !== 'stable' && (trend === 'up' ? '+' : '-')}
            {trendValue} from last week
          </p>
        )}
      </CardContent>
    </Card>
  );
}
