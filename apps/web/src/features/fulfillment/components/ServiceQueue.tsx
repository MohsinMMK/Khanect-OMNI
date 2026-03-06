
"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "@/components/icons/phosphor"

const queueItems = [
  { id: "RX-9012", patient: "Sarah Connor", item: "Amoxicillin 500mg", type: "RX", status: "PENDING", time: "12m" },
  { id: "LB-8821", patient: "John Doe", item: "Complex Metabolic Panel", type: "LAB", status: "PROCESSING", time: "45m" },
  { id: "SP-7712", patient: "OR Room 3", item: "Surgical Kit B", type: "SUPPLY", status: "URGENT", time: "5m" },
  { id: "RX-9013", patient: "Jane Smith", item: "Metformin 1000mg", type: "RX", status: "READY", time: "2h" },
  { id: "LB-8822", patient: "Robert Paulson", item: "Urinalysis", type: "LAB", status: "PROCESSING", time: "1h" },
  { id: "SP-7713", patient: "ER Bed 4", item: "IV Tubing Set", type: "SUPPLY", status: "DONE", time: "3h" },
  { id: "RX-9014", patient: "Kyle Reese", item: "Ibuprofen 800mg", type: "RX", status: "PENDING", time: "2m" },
  { id: "LB-8823", patient: "Ellen Ripley", item: "Type & Screen", type: "LAB", status: "PENDING", time: "10m" },
]

export function ServiceQueue() {
  return (
    <div className="rounded-md border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">ID</TableHead>
            <TableHead>Patient / Location</TableHead>
            <TableHead>Item / Service</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Time</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {queueItems.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.id}</TableCell>
              <TableCell>{item.patient}</TableCell>
              <TableCell>{item.item}</TableCell>
              <TableCell>
                <Badge variant="outline" className="text-[10px]">
                  {item.type}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge 
                  className={
                    item.status === "URGENT" ? "bg-destructive/15 text-destructive hover:bg-destructive/15 border-destructive/30" :
                    item.status === "PENDING" ? "bg-secondary text-secondary-foreground hover:bg-secondary border-border" :
                    item.status === "PROCESSING" ? "bg-accent/15 text-accent hover:bg-accent/15 border-accent/30" :
                    item.status === "READY" ? "bg-primary/15 text-primary hover:bg-primary/15 border-primary/30" :
                    "bg-muted text-muted-foreground hover:bg-muted border-border"
                  }
                >
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right text-muted-foreground">{item.time}</TableCell>
              <TableCell>
                 <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                 </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
