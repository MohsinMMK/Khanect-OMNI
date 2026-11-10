import { cn } from "@khanect/ui/lib/utils"
import { LoaderCircleIcon } from "lucide-react"

function Spinner({
  className,
  strokeWidth: _strokeWidth,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <LoaderCircleIcon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
