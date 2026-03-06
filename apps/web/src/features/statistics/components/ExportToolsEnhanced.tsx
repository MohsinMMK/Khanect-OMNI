'use client'

import { Download, FileText, Printer } from '@/components/icons/phosphor'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function ExportToolsEnhanced() {
  const handleExportCSV = () => {
    toast.success('Downloading CSV...', {
      description: 'Your report is being generated.',
    })
  }

  const handleExportPDF = () => {
    toast.success('Generating PDF...', {
      description: 'Your PDF report is being prepared.',
    })
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="flex items-center gap-2 print:hidden">
      <Button variant="outline" size="sm" onClick={handleExportCSV} className="bg-card">
        <Download className="mr-2 h-4 w-4" />
        Export CSV
      </Button>
      <Button variant="outline" size="sm" onClick={handleExportPDF} className="bg-card">
        <FileText className="mr-2 h-4 w-4" />
        Export PDF
      </Button>
      <Button variant="outline" size="sm" onClick={handlePrint} className="bg-card">
        <Printer className="mr-2 h-4 w-4" />
        Print
      </Button>
    </div>
  )
}
