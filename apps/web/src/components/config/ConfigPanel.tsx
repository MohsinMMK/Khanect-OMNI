"use client"

import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FeatureFlagPanel } from "./FeatureFlagPanel"
import { LanguageSelector } from "./LanguageSelector"
import { ConfigPreview } from "./ConfigPreview"

interface ConfigPanelProps {
  className?: string
}

export function ConfigPanel({ className }: ConfigPanelProps) {
  return (
    <Tabs defaultValue="features" className={cn("w-full", className)}>
      <TabsList className="grid w-full grid-cols-3 max-w-md">
        <TabsTrigger value="features">Features</TabsTrigger>
        <TabsTrigger value="language">Language</TabsTrigger>
        <TabsTrigger value="preview">Preview</TabsTrigger>
      </TabsList>
      <TabsContent value="features" className="mt-6">
        <FeatureFlagPanel />
      </TabsContent>
      <TabsContent value="language" className="mt-6">
        <LanguageSelector />
      </TabsContent>
      <TabsContent value="preview" className="mt-6">
        <ConfigPreview />
      </TabsContent>
    </Tabs>
  )
}
