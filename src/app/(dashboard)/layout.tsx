import { TenantProvider } from '@/context/TenantContext'
import { AppShell } from '@/components/layout'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TenantProvider>
      <AppShell>
        {children}
      </AppShell>
    </TenantProvider>
  )
}
