import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

type DashboardStateCardProps = {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function DashboardStateCard({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: DashboardStateCardProps) {
  return (
    <Card className={className} role="status">
      <CardHeader className="gap-2">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {actionLabel ? <Separator /> : null}
      {actionLabel ? (
        <CardFooter className="justify-start bg-transparent">
          <Button type="button" variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        </CardFooter>
      ) : (
        <CardContent className="pt-0" />
      )}
    </Card>
  )
}
