import { FulfillmentAppShell } from "@/components/layout/FulfillmentAppShell"

export default function FulfillmentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <FulfillmentAppShell>
      {children}
    </FulfillmentAppShell>
  )
}
