import { TenantProvider } from '@/features/auth/context/TenantContext'
import { FacilitiesAppShell } from '@/components/shared/layout/FacilitiesAppShell'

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
