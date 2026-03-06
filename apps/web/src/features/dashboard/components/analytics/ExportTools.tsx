"use client"

import { Download, Printer } from "@/components/icons/phosphor"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function ExportTools() {
  const handleExport = () => {
    toast.success("Downloading CSV...", {
        description: "Your report is being generated."
    })
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="flex items-center gap-2 print:hidden">
      <Button variant="outline" size="sm" onClick={handleExport} className="bg-card">
        <Download className="mr-2 h-4 w-4" />
        Export CSV
      </Button>
      <Button variant="outline" size="icon" className="bg-card" onClick={handlePrint}>
        <Printer className="h-4 w-4" />
      </Button>
    </div>
  )
}
