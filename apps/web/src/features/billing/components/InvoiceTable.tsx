'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Copy, Download, Send } from '@/components/icons/phosphor'

const filters = ['All', 'Telemedicine', 'In clinic', 'Insurance']

const invoices = [
  { type: 'In clinic', date: 'Feb 10, 2026', name: 'Emma Wilson', amount: '$320.00', recipient: 'emma@mail.com', due: 'Feb 17, 2026', status: 'Paid' },
  { type: 'Telemedicine', date: 'Feb 9, 2026', name: 'James Lee', amount: '$185.00', recipient: 'james@mail.com', due: 'Feb 16, 2026', status: 'Requested' },
  { type: 'Insurance', date: 'Feb 9, 2026', name: 'Sofia Garcia', amount: '$450.00', recipient: 'sofia@mail.com', due: 'Feb 16, 2026', status: 'Sent' },
  { type: 'In clinic', date: 'Feb 8, 2026', name: 'Oliver Brown', amount: '$210.00', recipient: 'oliver@mail.com', due: 'Feb 15, 2026', status: 'Paid' },
  { type: 'Telemedicine', date: 'Feb 8, 2026', name: 'Mia Johnson', amount: '$150.00', recipient: 'mia@mail.com', due: 'Feb 15, 2026', status: 'Requested' },
  { type: 'Insurance', date: 'Feb 7, 2026', name: 'Liam Davis', amount: '$520.00', recipient: 'liam@mail.com', due: 'Feb 14, 2026', status: 'Sent' },
  { type: 'In clinic', date: 'Feb 7, 2026', name: 'Ava Martinez', amount: '$275.00', recipient: 'ava@mail.com', due: 'Feb 14, 2026', status: 'Paid' },
]

const statusStyles: Record<string, string> = {
  Requested: 'bg-secondary text-secondary-foreground',
  Paid: 'bg-accent/20 text-accent',
  Sent: 'bg-muted text-muted-foreground',
}

export function InvoiceTable() {
  const [activeFilter, setActiveFilter] = useState('All')

  const filtered = activeFilter === 'All'
    ? invoices
    : invoices.filter(inv => inv.type === activeFilter)

  return (
    <Card className="border-none bg-card rounded-2xl">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">Invoices</h3>
          <div className="flex gap-1">
            {filters.map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFilter(f)}
                className={cn(
                  'text-xs px-3 py-1 rounded-full transition-colors',
                  activeFilter === f
                    ? 'bg-foreground text-primary-foreground'
                    : 'text-foreground/50 hover:bg-muted/60'
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-foreground/5">
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Type</th>
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Send date</th>
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Name</th>
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Amount</th>
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Recipient</th>
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Due date</th>
                <th className="text-left py-2 text-xs font-medium text-foreground/40 pr-4">Status</th>
                <th className="text-right py-2 text-xs font-medium text-foreground/40">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv, i) => (
                <tr key={i} className="border-b border-foreground/5 last:border-none hover:bg-muted/60/50 transition-colors">
                  <td className="py-3 pr-4 text-foreground/70">{inv.type}</td>
                  <td className="py-3 pr-4 text-foreground/50">{inv.date}</td>
                  <td className="py-3 pr-4 font-medium text-foreground">{inv.name}</td>
                  <td className="py-3 pr-4 font-semibold text-foreground">{inv.amount}</td>
                  <td className="py-3 pr-4 text-foreground/50">{inv.recipient}</td>
                  <td className="py-3 pr-4 text-foreground/50">{inv.due}</td>
                  <td className="py-3 pr-4">
                    <span className={cn('text-xs px-2 py-1 rounded-full font-medium', statusStyles[inv.status])}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" className="p-2 rounded-md hover:bg-muted/60 transition-colors text-foreground/30 hover:text-foreground/60">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" className="p-2 rounded-md hover:bg-muted/60 transition-colors text-foreground/30 hover:text-foreground/60">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" className="p-2 rounded-md hover:bg-muted/60 transition-colors text-foreground/30 hover:text-foreground/60">
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
