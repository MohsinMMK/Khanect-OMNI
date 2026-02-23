import { TenantProvider } from '@/features/auth/context/TenantContext'
import { ProviderAppShell } from '@/components/shared/layout'

export default function ProviderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TenantProvider>
      <ProviderAppShell>
        {children}
      </ProviderAppShell>
    </TenantProvider>
  )
}
