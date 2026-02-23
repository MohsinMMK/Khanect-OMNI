
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Fulfillment | Khanect Omni Health",
  description: "Hospital service and fulfillment dashboard",
}

import { KanbanBoard } from "@/features/fulfillment/components/KanbanBoard"

export default function FulfillmentPage() {
  return (
    <div className="h-full p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fulfillment Center</h1>
          <p className="text-muted-foreground">Manage orders, inventory, and service tickets.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
        <div className="md:col-span-3 h-full"> 
          <KanbanBoard />
        </div>
      </div>
    </div>
  )
}
