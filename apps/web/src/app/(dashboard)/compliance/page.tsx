import { Metadata } from "next"
import { ComplianceDashboard } from "@/features/compliance/components/ComplianceDashboard"
import { UniversalLayout } from "@/components/shared/layout"

export const metadata: Metadata = {
  title: "Compliance Dashboard | Khanect",
  description: "Monitor DPDP compliance, ABDM integration, and consent status",
}

export default function CompliancePage() {
  return (
    <UniversalLayout persona="admin">
      <div className="p-6">
        <ComplianceDashboard />
      </div>
    </UniversalLayout>
  )
}
