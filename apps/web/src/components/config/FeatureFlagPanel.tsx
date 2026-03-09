"use client"

import { useFeatureFlags, type FeatureFlag } from "@/lib/features"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface FeatureFlagPanelProps {
  className?: string
}

export function FeatureFlagPanel({ className }: FeatureFlagPanelProps) {
  const { flags, descriptions, setOverride, clearOverrides } = useFeatureFlags()

  const enabledCount = Object.values(flags).filter(Boolean).length
  const totalCount = Object.keys(flags).length

  return (
    <Card className={cn("max-w-2xl", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Feature Flags</CardTitle>
            <CardDescription>
              Toggle features at runtime. Changes persist in localStorage.
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {enabledCount}/{totalCount} enabled
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {(Object.entries(flags) as [FeatureFlag, boolean][]).map(
            ([flag, enabled], index, array) => (
              <div key={flag}>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span className="font-medium capitalize">
                      {flag.replace(/([A-Z])/g, " $1").trim()}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {descriptions[flag]}
                    </span>
                  </div>
                  <button
                    onClick={() => setOverride(flag, !enabled)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                      enabled ? "bg-primary" : "bg-muted"
                    )}
                    aria-label={`Toggle ${flag}`}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-background transition-transform",
                        enabled ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
                {index < array.length - 1 && <Separator className="mt-4" />}
              </div>
            )
          )}
        </div>
        <Separator className="my-4" />
        <div className="flex justify-end">
          <button
            onClick={clearOverrides}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Reset to defaults
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
