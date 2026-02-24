
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Fulfillment | Khanect Omni Health",
  description: "Hospital service and fulfillment dashboard",
}

import { KanbanBoard } from "@/features/fulfillment/components/KanbanBoard"

export default function FulfillmentPage() {
  return (
    <div className="flex h-full flex-col gap-5 p-4 md:p-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fulfillment Center</h1>
          <p className="text-muted-foreground">
            Audit-first Kanban for pharmacy, lab, and supply operations.
          </p>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        <KanbanBoard />
      </main>
    </div>
  )
}
