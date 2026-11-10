"use client";

import { Alert, AlertDescription } from "@khanect/ui";
import { TriangleAlertIcon } from "lucide-react";

interface PatientAllergyBannerProps {
  allergies: string;
}

/** coss error Alert (p-alert): a known allergy is critical, so it keeps its destructive colour. */
export function PatientAllergyBanner({ allergies }: PatientAllergyBannerProps) {
  return (
    <div className="px-4 pt-2 max-w-screen-2xl mx-auto w-full motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
      <Alert variant="error" className="motion-safe:animate-pulse-ring">
        <TriangleAlertIcon />
        <AlertDescription className="text-destructive">
          <p>
            <span className="font-semibold">Allergy alert:</span> {allergies}
          </p>
        </AlertDescription>
      </Alert>
    </div>
  );
}
