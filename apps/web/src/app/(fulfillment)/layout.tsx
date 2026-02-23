import { FulfillmentAppShell } from "@/components/shared/layout/FulfillmentAppShell"
import { TenantProvider } from "@/features/auth/context/TenantContext"

export default function FulfillmentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TenantProvider>
      <FulfillmentAppShell>
        {children}
      </FulfillmentAppShell>
    </TenantProvider>
  )
}
