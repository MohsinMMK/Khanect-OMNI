import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { PlatformSidebar } from '@/features/platform-admin/components/PlatformSidebar'

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark" style={{ colorScheme: 'dark' }}>
      <SidebarProvider>
        <PlatformSidebar />
        <SidebarInset style={{ background: '#0e1711' }}>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
