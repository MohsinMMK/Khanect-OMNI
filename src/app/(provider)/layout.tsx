import { TenantProvider } from '@/context/TenantContext'
import { ProviderAppShell } from '@/components/layout'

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
