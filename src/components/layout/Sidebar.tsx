'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import {
  LayoutDashboard,
  Link2,
  CalendarDays,
  Users,
  BarChart3,
  GraduationCap,
  FileText,
  MessageSquare,
  CreditCard,
  FolderOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const generalItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/linkguard', label: 'LinkGuard', icon: Link2 },
  { href: '/schedule', label: 'Schedule', icon: CalendarDays },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/statistics', label: 'Statistics & reports', icon: BarChart3 },
  { href: '/education', label: 'Education', icon: GraduationCap },
  { href: '/articles', label: 'My articles', icon: FileText },
]

const toolsItems = [
  { href: '/chats', label: 'Chats & calls', icon: MessageSquare },
  { href: '/billing', label: 'Billing', icon: CreditCard },
  { href: '/documents', label: 'Documents base', icon: FolderOpen },
  { href: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  collapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const sidebarRef = useRef<HTMLElement>(null)
  const logoRef = useRef<HTMLSpanElement>(null)
  const navLabelsRef = useRef<HTMLDivElement>(null)

  // GSAP animation for sidebar toggle - ultra smooth
  useLayoutEffect(() => {
    if (!sidebarRef.current) return

    const ctx = gsap.context(() => {
      // Animate sidebar width with ultra smooth easing
      gsap.to(sidebarRef.current, {
        width: collapsed ? 64 : 240,
        duration: 0.8,
        ease: 'circ.out',
        overwrite: 'auto'
      })

      // Animate logo with smooth scale
      if (logoRef.current) {
        gsap.to(logoRef.current, {
          scale: collapsed ? 0.95 : 1,
          duration: 0.7,
          ease: 'circ.out',
          overwrite: 'auto'
        })
      }
    })

    return () => ctx.revert()
  }, [collapsed])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/'
    }
    return pathname === href || pathname.startsWith(href + '/')
  }

  const NavItem = ({ href, label, icon: Icon }: { href: string; label: string; icon: typeof LayoutDashboard }) => (
    <li>
      <Link
        href={href}
        className={cn(
          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          isActive(href)
            ? 'bg-sidebar-accent text-sidebar-foreground'
            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
          collapsed && 'justify-center px-2'
        )}
        title={collapsed ? label : undefined}
      >
        <Icon className="h-5 w-5 shrink-0" />
        {!collapsed && label}
      </Link>
    </li>
  )

  return (
    <aside 
      ref={sidebarRef}
      className={cn(
        "fixed left-4 top-4 h-[calc(100vh-32px)] bg-sidebar flex flex-col z-40 rounded-2xl",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Toggle Button */}
      {onToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute -right-2 top-[38px] h-6 w-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center hover:bg-accent/90 transition-colors z-50 focus:outline-none border-2 border-sidebar-border"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-3 w-3 ml-0.5" />
          ) : (
            <ChevronLeft className="h-3 w-3 mr-0.5" />
          )}
        </button>
      )}

      {/* Logo / Brand */}
      <div className={cn("pt-8 pb-6 text-center transition-all duration-300", collapsed ? "px-3" : "px-6")}>
        <span ref={logoRef} className="text-2xl font-bold text-white tracking-tight">
          {collapsed ? 'O' : 'Omni'}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto scrollbar-thin">
        {/* General Section */}
        <div className="mb-6">
          {!collapsed && (
            <p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
              General
            </p>
          )}
          <ul className="space-y-1">
            {generalItems.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </ul>
        </div>

        {/* Tools Section */}
        <div className="mb-6">
          {!collapsed && (
            <p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
              Tools
            </p>
          )}
          <ul className="space-y-1">
            {toolsItems.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </ul>
        </div>
      </nav>

      {/* Log out Section */}
      <div className="p-3 border-t border-sidebar-border">
        <button
          type="button"
          onClick={handleSignOut}
          className={cn(
            "flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
            collapsed && "justify-center px-2"
          )}
          title={collapsed ? "Log out" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && 'Log out'}
        </button>
      </div>
    </aside>
  )
}
