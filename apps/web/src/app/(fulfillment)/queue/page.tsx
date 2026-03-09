
import { Metadata } from "next"
import { ServiceQueue } from "@/features/fulfillment/components/ServiceQueue"

export const metadata: Metadata = {
  title: "Service Queue | Fulfillment",
  description: "High volume service queue",
}

export default function QueuePage() {
  return (
    <div className="h-full p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Service Queue</h1>
          <p className="text-muted-foreground">Batch process pending orders and requests.</p>
        </div>
      </div>
      <ServiceQueue />
    </div>
  )
}
