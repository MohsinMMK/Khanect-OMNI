import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@khanect/ui/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-2.5!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary-active",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-muted",
        destructive: "bg-destructive text-destructive-foreground [a]:hover:bg-destructive/90",
        success: "bg-success text-success-foreground [a]:hover:bg-success/90",
        warning: "bg-warning text-warning-foreground [a]:hover:bg-warning/90",
        error: "bg-destructive text-destructive-foreground [a]:hover:bg-destructive/90",
        info: "bg-info text-info-foreground [a]:hover:bg-info/90",
        critical: "bg-critical text-white [a]:hover:bg-critical/90",
        urgent: "bg-urgent text-white [a]:hover:bg-urgent/90",
        abnormal: "bg-abnormal text-white [a]:hover:bg-abnormal/90",
        normal: "bg-normal text-white [a]:hover:bg-normal/90",
        allergy: "bg-allergy text-white [a]:hover:bg-allergy/90",
        isolation: "bg-isolation text-white [a]:hover:bg-isolation/90",
        outline:
          "border border-border bg-card text-foreground [a]:hover:bg-muted",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
