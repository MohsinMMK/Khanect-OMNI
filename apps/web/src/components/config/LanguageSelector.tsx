"use client"

import { useTranslation, SUPPORTED_LANGUAGES, type Language } from "@/lib/features"
import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface LanguageSelectorProps {
  className?: string
}

export function LanguageSelector({ className }: LanguageSelectorProps) {
  const { language, setLanguage } = useTranslation()

  const currentLanguage = SUPPORTED_LANGUAGES.find((l) => l.code === language)

  return (
    <Card className={cn("max-w-md", className)}>
      <CardHeader>
        <CardTitle>Language</CardTitle>
        <CardDescription>
          Choose your preferred language for the interface.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Select
          value={language}
          onValueChange={(value) => setLanguage(value as Language)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select language">
              {currentLanguage && (
                <span className="flex items-center gap-2">
                  <span className="text-lg">{currentLanguage.nativeName}</span>
                  <span className="text-muted-foreground">
                    ({currentLanguage.name})
                  </span>
                </span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Available Languages</SelectLabel>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  <span className="flex items-center gap-2">
                    <span>{lang.nativeName}</span>
                    <span className="text-muted-foreground text-sm">
                      {lang.name}
                    </span>
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  )
}
