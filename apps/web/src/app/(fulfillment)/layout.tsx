import { UniversalLayout } from '@/components/shared/layout'

export default function FulfillmentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <UniversalLayout persona="fulfillment">{children}</UniversalLayout>
}
