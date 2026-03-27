import { cn } from "@khanect/ui/lib/utils"

/**
 * Skeleton components for pending states during route transitions.
 * All skeletons use animate-pulse with motion-reduce:animate-none for accessibility.
 */

// Full-page skeleton for _authenticated.tsx pending state
export function AuthenticatedSkeleton() {
  return (
    <div className="flex min-h-svh w-full animate-pulse motion-reduce:animate-none">
      {/* Sidebar skeleton */}
      <div className="w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border" />
      {/* Content skeleton */}
      <div className="flex-1 flex flex-col">
        {/* TopNavBar skeleton */}
        <div className="h-12 bg-sidebar/80 border-b border-sidebar-border" />
        {/* Page content skeleton */}
        <div className="p-4 pr-16 flex flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="grid grid-cols-3 gap-4 mt-4">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Role layout skeleton - chrome rendered, content area skeletonized
interface RoleLayoutSkeletonProps {
  persona: 'admin' | 'provider' | 'facilities' | 'fulfillment'
}

export function RoleLayoutSkeleton({ persona: _persona }: RoleLayoutSkeletonProps) {
  return (
    <div className="flex min-h-svh w-full">
      {/* Sidebar placeholder - non-pulsing */}
      <div className="w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border" />
      <div className="flex-1 flex flex-col">
        {/* TopNavBar placeholder */}
        <div className="h-12 bg-sidebar/80 border-b border-sidebar-border" />
        {/* Content skeleton - animated */}
        <div className="p-4 pr-16 flex flex-col gap-4 animate-pulse motion-reduce:animate-none">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="grid grid-cols-3 gap-4 mt-4">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Platform shell skeleton
export function PlatformSkeleton() {
  return (
    <div className="flex min-h-svh w-full">
      {/* Platform sidebar placeholder */}
      <div className="w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border" />
      {/* Content skeleton */}
      <div className="flex-1 p-6 animate-pulse motion-reduce:animate-none">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full mt-4" />
        <Skeleton className="h-64 rounded-2xl mt-4" />
      </div>
    </div>
  )
}

// Auth layout skeleton
export function AuthSkeleton() {
  return (
    <div className="min-h-svh flex items-center justify-center bg-background p-4 animate-pulse motion-reduce:animate-none">
      <Skeleton className="h-96 w-full max-w-sm rounded-3xl" />
    </div>
  )
}

// Individual skeleton component
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-muted rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }
