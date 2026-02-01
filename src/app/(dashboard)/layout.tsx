import { TenantProvider } from '@/context/TenantContext'
import { AppShell } from '@/components/layout'
import { RightSidebar } from '@/components/dashboard'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TenantProvider>
      <AppShell rightSidebar={<RightSidebar />}>
        {children}
      </AppShell>
    </TenantProvider>
  )
}
