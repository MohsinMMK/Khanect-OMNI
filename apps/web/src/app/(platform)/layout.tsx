import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { PlatformSidebar } from '@/features/platform-admin/components/PlatformSidebar'

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <PlatformSidebar />
      <SidebarInset className="bg-background">
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
