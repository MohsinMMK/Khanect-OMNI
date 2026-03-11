import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/shared/providers/ThemeProvider";
import { TRPCProvider } from "@/lib/trpc/react";
import { cn } from "@/lib/utils";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Khanect Omni Health | Hospital Operating System",
  description:
    "Hospital operating system for leadership visibility, clinical workflow, fulfillment coordination, and facilities execution.",
  keywords: [
    "hospital operations",
    "hospital management",
    "clinical workflow",
    "healthcare operations",
    "multi-tenant SaaS",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans", outfit.variable)}
    >
      <body className={`${outfit.variable} font-sans antialiased relative`}>
        <TRPCProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <TooltipProvider>
              <div className="isolate relative flex min-h-svh flex-col">
                {children}
              </div>
            </TooltipProvider>
            <Toaster />
          </ThemeProvider>
        </TRPCProvider>
      </body>
    </html>
  );
}
