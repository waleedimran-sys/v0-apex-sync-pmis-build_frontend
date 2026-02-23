"use client"

import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { DecisionEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

const outcomeConfig: Record<string, string> = {
  "Cleared — Full Training": "bg-teal/10 text-teal border-teal/20",
  "Cleared — Match Day": "bg-teal/10 text-teal border-teal/20",
  "Restricted — Modified Load": "bg-amber/10 text-amber border-amber/20",
  "Restricted — Non-Contact": "bg-amber/10 text-amber border-amber/20",
  "Unavailable — Rehab Only": "bg-red/10 text-red border-red/20",
  "Unavailable — Medical Hold": "bg-red/10 text-red border-red/20",
}

export function DecisionHistoryTab({ decisions }: { decisions: DecisionEntry[] }) {
  if (decisions.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-background p-6 flex flex-col items-center justify-center gap-2">
        <p className="text-xs text-muted-foreground">No decision history for this athlete.</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border bg-background overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border">
            <TableHead className="text-[10px]">Date</TableHead>
            <TableHead className="text-[10px]">Outcome</TableHead>
            <TableHead className="text-[10px]">Owner</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {decisions.map(d => (
            <TableRow key={d.id} className="border-border">
              <TableCell className="text-xs tabular-nums text-foreground">{d.date}</TableCell>
              <TableCell>
                <Badge variant="outline" className={cn("text-[9px] h-5", outcomeConfig[d.outcome] ?? "")}>
                  {d.outcome}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Avatar className="size-5">
                    <AvatarFallback className="bg-muted text-[8px] text-foreground">{d.owner.avatar}</AvatarFallback>
                  </Avatar>
                  <span className="text-[10px] text-muted-foreground">{d.owner.name}</span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
