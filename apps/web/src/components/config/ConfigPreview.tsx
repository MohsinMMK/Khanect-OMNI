"use client"

import { APP_CONFIG, UI_CONFIG } from "@/config"
import { env } from "@/lib/config/env"
import { useFeatureFlags, useTranslation } from "@/lib/features"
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
import { ScrollArea } from "@/components/ui/scroll-area"

interface ConfigPreviewProps {
  className?: string
}

export function ConfigPreview({ className }: ConfigPreviewProps) {
  const { flags } = useFeatureFlags()
  const { language } = useTranslation()

  const configSections = [
    {
      title: "Application",
      items: [
        { label: "Name", value: APP_CONFIG.name },
        { label: "Version", value: APP_CONFIG.version },
        { label: "Environment", value: APP_CONFIG.environment },
        { label: "Language", value: language },
      ],
    },
    {
      title: "Features",
      items: Object.entries(flags).map(([key, enabled]) => ({
        label: key.replace(/([A-Z])/g, " $1").trim(),
        value: enabled ? "Enabled" : "Disabled",
        variant: enabled ? "default" : "secondary",
      })),
    },
    {
      title: "Layout",
      items: [
        { label: "Content Padding", value: `${UI_CONFIG.layout.content.padding}px` },
        { label: "Sidebar Width", value: `${UI_CONFIG.layout.sidebar.expandedWidth}px` },
        { label: "TopNav Height", value: `${UI_CONFIG.layout.topNav.height}px` },
      ],
    },
    {
      title: "API",
      items: [
        { label: "Base URL", value: APP_CONFIG.api.baseUrl || "Not configured" },
        { label: "Timeout", value: `${APP_CONFIG.api.timeout}ms` },
        { label: "Retry Attempts", value: APP_CONFIG.api.retryAttempts.toString() },
      ],
    },
    {
      title: "Environment",
      items: [
        { label: "Development", value: env.isDev ? "Yes" : "No" },
        { label: "Production", value: env.isProduction ? "Yes" : "No" },
      ],
    },
  ]

  return (
    <Card className={cn("max-w-2xl", className)}>
      <CardHeader>
        <CardTitle>Configuration Preview</CardTitle>
        <CardDescription>
          Current runtime configuration values.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="flex flex-col gap-6">
            {configSections.map((section, sectionIndex) => (
              <div key={section.title}>
                <h4 className="font-semibold mb-3">{section.title}</h4>
                <div className="flex flex-col gap-2">
                  {section.items.map((item, itemIndex, array) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-sm text-muted-foreground">
                          {item.label}
                        </span>
                        {"variant" in item ? (
                          <Badge variant={item.variant as "default" | "secondary"}>
                            {item.value}
                          </Badge>
                        ) : (
                          <span className="text-sm font-medium">{item.value}</span>
                        )}
                      </div>
                      {itemIndex < array.length - 1 && (
                        <Separator className="mt-2" />
                      )}
                    </div>
                  ))}
                </div>
                {sectionIndex < configSections.length - 1 && (
                  <Separator className="mt-6" />
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
