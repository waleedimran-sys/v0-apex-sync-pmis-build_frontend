"use client"

import { useState } from "react"
import { History, ChevronDown, ChevronRight } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { recentDecisions } from "@/lib/data"
import type { DecisionEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

function getOutcomeColor(outcome: string) {
  if (outcome.startsWith("Cleared")) return "text-teal"
  if (outcome.startsWith("Restricted")) return "text-amber"
  return "text-red"
}

function getOutcomeBadge(outcome: string) {
  if (outcome.startsWith("Cleared")) return "bg-teal/15 text-teal border-teal/30"
  if (outcome.startsWith("Restricted")) return "bg-amber/15 text-amber border-amber/30"
  return "bg-red/15 text-red border-red/30"
}

export default function DecisionLogPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="size-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-foreground">Decision Log</h1>
        </div>
        <Badge variant="secondary" className="h-5 text-[10px] bg-muted text-muted-foreground border-0">
          {recentDecisions.length} decisions
        </Badge>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="w-8 text-foreground" />
              <TableHead className="text-foreground">Athlete</TableHead>
              <TableHead className="text-foreground">Outcome</TableHead>
              <TableHead className="text-foreground">Date</TableHead>
              <TableHead className="text-foreground">Decision Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentDecisions.map((decision) => {
              const isExpanded = expandedId === decision.id
              return (
                <>
                  <TableRow
                    key={decision.id}
                    className="cursor-pointer border-border"
                    onClick={() => setExpandedId(isExpanded ? null : decision.id)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        setExpandedId(isExpanded ? null : decision.id)
                      }
                    }}
                    aria-expanded={isExpanded}
                    aria-label={`Decision for ${decision.athleteName}`}
                  >
                    <TableCell className="w-8 pr-0">
                      {isExpanded ? (
                        <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-medium text-foreground">{decision.athleteName}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("text-[10px] h-5", getOutcomeBadge(decision.outcome))}>
                        {decision.outcome}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">{decision.date}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-5">
                          <AvatarFallback className="bg-muted text-[8px] text-foreground">{decision.owner.avatar}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-muted-foreground">{decision.owner.name}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                  {isExpanded && (
                    <TableRow key={`${decision.id}-detail`} className="border-border hover:bg-transparent">
                      <TableCell colSpan={5} className="bg-muted/30 px-6 py-4">
                        <div className="flex flex-col gap-3">
                          <div>
                            <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
                              Rationale
                            </h4>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {decision.rationale}
                            </p>
                          </div>
                          <div>
                            <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
                              Data Points
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {decision.dataPoints.map((dp, i) => (
                                <Badge key={i} variant="secondary" className="text-[10px] bg-muted text-muted-foreground border-0">
                                  {dp}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
