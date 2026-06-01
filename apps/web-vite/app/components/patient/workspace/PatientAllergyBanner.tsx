"use client";

import { Alert, AlertDescription } from "@khanect/ui";
import { Warning } from "@/components/icons/hugeicons";

interface PatientAllergyBannerProps {
  allergies: string;
}

export function PatientAllergyBanner({ allergies }: PatientAllergyBannerProps) {
  return (
    <div className="px-4 pt-2 max-w-screen-2xl mx-auto w-full motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
      <Alert className="border-destructive/50 bg-destructive/5 text-destructive motion-safe:animate-pulse-ring">
        <Warning className="size-4 shrink-0" weight="fill" />
        <AlertDescription className="font-medium">
          <span className="font-semibold">Allergy alert:</span> {allergies}
        </AlertDescription>
      </Alert>
    </div>
  );
}
