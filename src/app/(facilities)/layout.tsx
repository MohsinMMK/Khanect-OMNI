import { TenantProvider } from '@/context/TenantContext'
import { FacilitiesAppShell } from '@/components/layout/FacilitiesAppShell'

export default function FacilitiesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TenantProvider>
      <FacilitiesAppShell>
        {children}
      </FacilitiesAppShell>
    </TenantProvider>
  )
}
