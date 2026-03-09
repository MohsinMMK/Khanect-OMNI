import { UniversalLayout } from '@/components/shared/layout'

export default function ProviderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <UniversalLayout persona="provider">{children}</UniversalLayout>
}
