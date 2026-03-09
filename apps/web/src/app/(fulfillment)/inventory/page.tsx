
import { Metadata } from "next"
import { InventoryAlerts } from "@/features/fulfillment/components/InventoryAlerts"

export const metadata: Metadata = {
  title: "Inventory | Fulfillment",
  description: "Inventory tracking and alerts",
}

export default function InventoryPage() {
  return (
    <div className="h-full p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">Track stock levels and reorder supplies.</p>
        </div>
      </div>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">Low Stock Alerts</h2>
        <InventoryAlerts />
      </section>
      
      {/* Placeholder for full inventory list */}
      <section className="pt-8">
        <h2 className="text-lg font-semibold mb-4">All Inventory</h2>
        <div className="bg-muted border border-dashed rounded-lg h-64 flex items-center justify-center text-muted-foreground">
            Full Inventory Table Placeholder
        </div>
      </section>
    </div>
  )
}
