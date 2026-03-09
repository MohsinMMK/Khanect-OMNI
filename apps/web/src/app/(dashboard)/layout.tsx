import { UniversalLayout } from '@/components/shared/layout'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <UniversalLayout persona="admin">{children}</UniversalLayout>
}
