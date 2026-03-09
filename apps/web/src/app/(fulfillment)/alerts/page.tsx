
import { Metadata } from "next"
import { InventoryAlerts } from "@/features/fulfillment/components/InventoryAlerts"
import { AlertTriangle, TrendingUp } from "@/components/icons/phosphor"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Alerts | Fulfillment",
  description: "Operational alerts and warnings",
}

export default function AlertsPage() {
  return (
    <div className="h-full p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Operational Alerts</h1>
          <p className="text-muted-foreground">Critical warnings and system notifications.</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
         <Card className="border-l-4 border-l-destructive">
            <CardHeader className="flex flex-row items-center justify-between flex flex-col gap-0 pb-2">
                <CardTitle className="text-sm font-medium">Critical Stock Levels</CardTitle>
                <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">3 Items</div>
                <p className="text-xs text-muted-foreground">Require immediate reorder</p>
            </CardContent>
         </Card>
          <Card className="border-l-4 border-l-warning">
            <CardHeader className="flex flex-row items-center justify-between flex flex-col gap-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Urgent Orders</CardTitle>
                <TrendingUp className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">5 Orders</div>
                <p className="text-xs text-muted-foreground">Processing delay &gt; 10m</p>
            </CardContent>
         </Card>
      </div>

      <section>
         <h2 className="text-lg font-semibold mb-4">Inventory Warnings</h2>
         <InventoryAlerts />
      </section>
    </div>
  )
}
