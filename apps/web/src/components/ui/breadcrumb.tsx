import * as React from "react"
import { ChevronRight, MoreHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"

function Breadcrumb({ ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm break-words sm:gap-2.5",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  )
}

/**
 * BreadcrumbLink - Uses Base UI's render prop pattern for composition.
 * 
 * Base UI Pattern (use this):
 * ```tsx
 * <BreadcrumbLink render={<Link href="/">Home</Link>} />
 * ```
 * 
 * Or as a simple anchor:
 * ```tsx
 * <BreadcrumbLink href="/">Home</BreadcrumbLink>
 * ```
 */
interface BreadcrumbLinkProps extends React.ComponentProps<"a"> {
  /**
   * Allows you to replace the component's HTML element with a different tag,
   * or compose it with another component (like Next.js Link).
   * 
   * Example: render={<Link href="/">Home</Link>}
   */
  render?: React.ReactElement<Record<string, unknown>>
}

const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ className, render, children, ...props }, ref) => {
    // If render prop is provided, use Base UI composition pattern
    if (render) {
      return React.cloneElement(render, {
        ...props,
        className: cn(
          "hover:text-foreground transition-colors",
          className,
          (render.props as { className?: string }).className
        ),
        ref,
        "data-slot": "breadcrumb-link",
      })
    }

    // Otherwise render as native anchor
    return (
      <a
        ref={ref}
        data-slot="breadcrumb-link"
        className={cn("hover:text-foreground transition-colors", className)}
        {...props}
      >
        {children}
      </a>
    )
  }
)
BreadcrumbLink.displayName = "BreadcrumbLink"

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("text-foreground font-normal", className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
