"use client"

import { useEffect, useState, useMemo } from "react"
import { History, ChevronDown, ChevronRight, Download, Search, FileText } from "lucide-react"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import type { DecisionEntry } from "@/lib/types"
import { cn } from "@/lib/utils"
import { listDecisions } from "@/lib/api"

function getOutcomeBadge(outcome: string) {
  if (outcome.includes("Cleared — Full")) return "bg-teal/15 text-teal border-teal/30"
  if (outcome.includes("Cleared — Match")) return "bg-teal/15 text-teal border-teal/30"
  if (outcome.includes("Restricted")) return "bg-amber/15 text-amber border-amber/30"
  if (outcome.includes("Unavailable")) return "bg-red/15 text-red border-red/30"
  if (outcome.includes("Escalat")) return "bg-blue/15 text-blue border-blue/30"
  return "bg-muted text-muted-foreground border-border"
}

function getOutcomeTrackingBadge(tracking: string) {
  switch (tracking) {
    case "Successful Return": return "bg-teal/15 text-teal border-teal/30"
    case "Re-injury": return "bg-red/15 text-red border-red/30"
    case "Pending": return "bg-amber/15 text-amber border-amber/30"
    default: return "bg-muted/50 text-muted-foreground border-border"
  }
}

function getConfidenceColor(confidence: number) {
  if (confidence >= 70) return "text-teal"
  if (confidence >= 40) return "text-amber"
  return "text-red"
}

function DecisionRowExpanded({ decision }: { decision: DecisionEntry }) {
  return (
    <div className="flex flex-col gap-5">
      {/* Full brief read-only */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-2">
            Captured Rationale
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {decision.rationale}
          </p>
        </div>
        <div>
          <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-2">
            Key Factors
          </h4>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {decision.keyFactors.map((f, i) => (
              <Badge key={i} variant="secondary" className="text-[10px] bg-primary/10 text-primary border-0">
                {f}
              </Badge>
            ))}
          </div>
          <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1 mt-3">
            Supporting Data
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

      {/* Trade-offs and Dissenting Views */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
            Trade-Offs Acknowledged
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {decision.tradeOffs}
          </p>
        </div>
        <div>
          <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
            Dissenting Views
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {decision.dissentingViews}
          </p>
        </div>
      </div>

      {/* Linked outcome if available */}
      {decision.linkedOutcome && (
        <div>
          <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
            Linked Outcome Data
          </h4>
          <Card className={cn(
            "px-3 py-2 text-xs leading-relaxed border",
            decision.outcomeTracking === "Successful Return" ? "bg-teal/5 border-teal/20 text-teal" :
            decision.outcomeTracking === "Re-injury" ? "bg-red/5 border-red/20 text-red" :
            "bg-muted/30 border-border text-muted-foreground"
          )}>
            {decision.linkedOutcome}
          </Card>
        </div>
      )}
    </div>
  )
}

export default function DecisionLogPage() {
  const [decisions, setDecisions] = useState<DecisionEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [outcomeFilter, setOutcomeFilter] = useState<string>("all")
  const [ownerFilter, setOwnerFilter] = useState<string>("all")

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      const result = await listDecisions()
      if (cancelled) return
      if (!result.success || !result.data) {
        setError(result.error || "Unable to load decision log")
        setLoading(false)
        return
      }
      setDecisions(result.data)
      setLoading(false)
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const uniqueOwners = useMemo(() => {
    const seen = new Set<string>()
    return decisions
      .filter((d) => { if (seen.has(d.owner.name)) return false; seen.add(d.owner.name); return true })
      .map((d) => d.owner)
  }, [decisions])

  const filtered = useMemo(() => {
    return decisions.filter((d) => {
      if (search && !d.athleteName.toLowerCase().includes(search.toLowerCase())) return false
      if (typeFilter !== "all" && d.decisionType !== typeFilter) return false
      if (outcomeFilter !== "all") {
        if (outcomeFilter === "cleared" && !d.outcome.startsWith("Cleared")) return false
        if (outcomeFilter === "restricted" && !d.outcome.startsWith("Restricted")) return false
        if (outcomeFilter === "unavailable" && !d.outcome.startsWith("Unavailable")) return false
        if (outcomeFilter === "escalated" && d.outcome !== "Escalated") return false
      }
      if (ownerFilter !== "all" && d.owner.name !== ownerFilter) return false
      return true
    })
  }, [decisions, search, typeFilter, outcomeFilter, ownerFilter])

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading decision log…</p>
  }

  if (error) {
    return <p className="text-sm text-red">{error}</p>
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="size-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-foreground">Decision Log</h1>
          <Badge variant="secondary" className="h-5 text-[10px] bg-muted text-muted-foreground border-0">
            {decisions.length} decisions
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 border-border text-foreground bg-transparent hover:bg-muted">
            <Download className="size-3" aria-hidden="true" /> Export CSV
          </Button>
          <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 border-border text-foreground bg-transparent hover:bg-muted">
            <FileText className="size-3" aria-hidden="true" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search athlete..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs bg-secondary text-secondary-foreground border-border"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-8 w-[160px] text-xs bg-secondary text-secondary-foreground border-border">
            <SelectValue placeholder="Decision Type" />
          </SelectTrigger>
          <SelectContent className="bg-popover text-popover-foreground border-border">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Readiness">Readiness</SelectItem>
            <SelectItem value="Return-to-Play">Return-to-Play</SelectItem>
            <SelectItem value="Load Modification">Load Modification</SelectItem>
          </SelectContent>
        </Select>
        <Select value={outcomeFilter} onValueChange={setOutcomeFilter}>
          <SelectTrigger className="h-8 w-[160px] text-xs bg-secondary text-secondary-foreground border-border">
            <SelectValue placeholder="Outcome" />
          </SelectTrigger>
          <SelectContent className="bg-popover text-popover-foreground border-border">
            <SelectItem value="all">All Outcomes</SelectItem>
            <SelectItem value="cleared">Cleared</SelectItem>
            <SelectItem value="restricted">Restricted</SelectItem>
            <SelectItem value="unavailable">Unavailable</SelectItem>
            <SelectItem value="escalated">Escalated</SelectItem>
          </SelectContent>
        </Select>
        <Select value={ownerFilter} onValueChange={setOwnerFilter}>
          <SelectTrigger className="h-8 w-[160px] text-xs bg-secondary text-secondary-foreground border-border">
            <SelectValue placeholder="Owner" />
          </SelectTrigger>
          <SelectContent className="bg-popover text-popover-foreground border-border">
            <SelectItem value="all">All Owners</SelectItem>
            {uniqueOwners.map((o) => (
              <SelectItem key={o.name} value={o.name}>{o.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="w-8 text-foreground" />
              <TableHead className="text-foreground text-xs">Date</TableHead>
              <TableHead className="text-foreground text-xs">Athlete</TableHead>
              <TableHead className="text-foreground text-xs">Type</TableHead>
              <TableHead className="text-foreground text-xs">Outcome</TableHead>
              <TableHead className="text-foreground text-xs">Owner</TableHead>
              <TableHead className="text-foreground text-xs text-right">Confidence</TableHead>
              <TableHead className="text-foreground text-xs text-center">Conflicts</TableHead>
              <TableHead className="text-foreground text-xs">Outcome Tracking</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={9} className="text-center py-8 text-sm text-muted-foreground">
                  No decisions match the current filters.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((decision) => {
              const isExpanded = expandedId === decision.id
              return (
                <TableRow
                  key={decision.id}
                  className="cursor-pointer border-border group"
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
                  data-expanded={isExpanded || undefined}
                >
                  <TableCell className="w-8 pr-0">
                    {isExpanded ? (
                      <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground tabular-nums">{decision.date}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-6">
                        {decision.avatarUrl && (
                          <AvatarImage src={decision.avatarUrl} alt={decision.athleteName} />
                        )}
                        <AvatarFallback className="bg-muted text-[9px] text-foreground">{decision.avatar}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-foreground">{decision.athleteName}</span>
                        <span className="text-[10px] text-muted-foreground">{decision.position}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] h-5 border-border text-muted-foreground">
                      {decision.decisionType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-[10px] h-5", getOutcomeBadge(decision.outcome))}>
                      {decision.outcome}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-5">
                        <AvatarFallback className="bg-muted text-[8px] text-foreground">{decision.owner.avatar}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">{decision.owner.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={cn("text-xs font-semibold tabular-nums", getConfidenceColor(decision.confidence))}>
                      {decision.confidence}%
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {decision.conflictsCount > 0 ? (
                      <Badge variant="secondary" className="text-[10px] h-5 bg-amber/15 text-amber border-0 tabular-nums">
                        {decision.conflictsCount}
                      </Badge>
                    ) : (
                      <span className="text-[10px] text-muted-foreground/50">0</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-[10px] h-5", getOutcomeTrackingBadge(decision.outcomeTracking))}>
                      {decision.outcomeTracking}
                    </Badge>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        {/* Expanded detail rows rendered outside the table for proper layout */}
        {filtered.map((decision) => {
          if (expandedId !== decision.id) return null
          return (
            <div key={`${decision.id}-detail`} className="border-t border-border bg-muted/20 px-6 py-5">
              <DecisionRowExpanded decision={decision} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
