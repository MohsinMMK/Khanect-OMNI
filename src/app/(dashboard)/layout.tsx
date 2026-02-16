import { TenantProvider } from '@/features/auth/context/TenantContext'
import { AppShell } from '@/components/shared/layout'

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
