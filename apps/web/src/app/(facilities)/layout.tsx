import { UniversalLayout } from '@/components/shared/layout'

export default function FacilitiesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <UniversalLayout persona="facilities">{children}</UniversalLayout>
}
