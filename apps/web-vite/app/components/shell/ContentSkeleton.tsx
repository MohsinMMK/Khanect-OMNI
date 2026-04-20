import { cn } from "@khanect/ui";

/**
 * Content-only skeleton for pending states during route transitions.
 * Use on individual routes (not layout routes) so sidebar stays stable.
 * Animated pulse with motion-reduce:animate-none for accessibility.
 */

interface ContentSkeletonProps {
  /** Optional custom className for the container */
  className?: string;
}

export function ContentSkeleton({ className }: ContentSkeletonProps) {
  return (
    <div
      className={cn(
        "flex-1 flex flex-col p-4 pr-16 gap-4 animate-pulse motion-reduce:animate-none",
        className,
      )}
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <div className="grid grid-cols-3 gap-4 mt-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    </div>
  );
}

// Individual skeleton component
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("bg-muted rounded-md", className)} {...props} />;
}
