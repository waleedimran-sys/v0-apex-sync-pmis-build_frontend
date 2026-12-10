"use client"

import { useState, useMemo } from "react"
import {
  Check,
  Minus,
  X,
  ArrowUpDown,
  Circle,
} from "lucide-react"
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { Athlete, DataFreshness } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusConfig = {
  Available: { className: "bg-teal/15 text-teal border-teal/30" },
  Modified: { className: "bg-amber/15 text-amber border-amber/30" },
  Unavailable: { className: "bg-red/15 text-red border-red/30" },
  Pending: { className: "border-blue/50 text-blue bg-transparent" },
} as const

function MedicalIndicator({ status }: { status: Athlete["medical"] }) {
  switch (status) {
    case "cleared":
      return <Check className="size-4 text-teal" aria-label="Medical cleared" />
    case "caution":
      return <Minus className="size-4 text-amber" aria-label="Medical caution" />
    case "restricted":
      return <X className="size-4 text-red" aria-label="Medical restricted" />
    default:
      return <span className="text-xs text-muted-foreground" aria-label="No medical data">&mdash;</span>
  }
}

function LoadIndicator({ status }: { status: Athlete["load"] }) {
  const colorMap = {
    Optimal: "text-teal",
    Elevated: "text-amber",
    Critical: "text-red",
    "No Data": "text-muted-foreground",
  }
  return (
    <span className={cn("text-xs font-medium", colorMap[status])}>
      {status}
    </span>
  )
}

function SubjectiveScore({ score }: { score: number | null }) {
  if (score === null) return <span className="text-xs text-muted-foreground">&mdash;</span>
  const color = score >= 7 ? "text-teal" : score >= 4 ? "text-amber" : "text-red"
  return <span className={cn("text-xs font-semibold tabular-nums", color)}>{score}/10</span>
}

function DataFreshnessDisplay({ freshness }: { freshness: DataFreshness }) {
  const { status, staleCount, domains } = freshness
  
  const getStatusDisplay = () => {
    if (status === "all-fresh") {
      return (
        <span className="flex items-center gap-1.5 text-xs text-teal">
          <Circle className="size-2 fill-teal text-teal" aria-hidden="true" />
          All Fresh
        </span>
      )
    }
    if (status === "missing") {
      return (
        <span className="flex items-center gap-1.5 text-xs text-red">
          <Circle className="size-2 fill-red text-red" aria-hidden="true" />
          Missing Data
        </span>
      )
    }
    return (
      <span className="flex items-center gap-1.5 text-xs text-amber">
        <Circle className="size-2 fill-amber text-amber" aria-hidden="true" />
        {staleCount} Stale
      </span>
    )
  }

  const tooltipContent = (
    <div className="flex flex-col gap-1 text-[10px]">
      <div className="flex items-center justify-between gap-4">
        <span>GPS Load:</span>
        <span className={cn(domains.gps.isMissing ? "text-red" : domains.gps.isStale ? "text-amber" : "text-teal")}>
          {domains.gps.lastUpdated}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span>Rehab:</span>
        <span className={cn(domains.rehab.isMissing ? "text-red" : domains.rehab.isStale ? "text-amber" : "text-teal")}>
          {domains.rehab.lastUpdated}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span>Medical:</span>
        <span className={cn(domains.medical.isMissing ? "text-red" : domains.medical.isStale ? "text-amber" : "text-teal")}>
          {domains.medical.lastUpdated}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span>Subjective:</span>
        <span className={cn(domains.subjective.isMissing ? "text-red" : domains.subjective.isStale ? "text-amber" : "text-teal")}>
          {domains.subjective.lastUpdated}
        </span>
      </div>
    </div>
  )

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded-sm">
          {getStatusDisplay()}
        </button>
      </TooltipTrigger>
      <TooltipContent className="bg-popover text-popover-foreground border-border">
        {tooltipContent}
      </TooltipContent>
    </Tooltip>
  )
}

type SortKey = "status" | "freshness" | "athlete" | "subjective" | "load"
type SortDir = "asc" | "desc"

const statusOrder = { Pending: 0, Unavailable: 1, Modified: 2, Available: 3 }
const freshnessOrder = { missing: 0, stale: 1, "all-fresh": 2 }

function SortButton({
  label,
  field,
  onSort,
}: {
  label: string
  field: SortKey
  onSort: (field: SortKey) => void
}) {
  return (
    <button
      onClick={() => onSort(field)}
      className="flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded-sm"
      aria-label={`Sort by ${label}`}
    >
      {label}
      <ArrowUpDown className="size-3 text-muted-foreground" aria-hidden="true" />
    </button>
  )
}

export function ReadinessTable({
  athletes,
  onSelectAthlete,
  onRecordDecision,
}: {
  athletes: Athlete[]
  onSelectAthlete: (athlete: Athlete) => void
  onRecordDecision?: (athlete: Athlete) => void
}) {
  const [sortKey, setSortKey] = useState<SortKey>("status")
  const [sortDir, setSortDir] = useState<SortDir>("asc")

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  const sorted = useMemo(() => {
    return [...athletes].sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case "status":
          cmp = statusOrder[a.status] - statusOrder[b.status]
          if (cmp === 0) cmp = freshnessOrder[a.dataFreshness.status] - freshnessOrder[b.dataFreshness.status]
          break
        case "freshness":
          cmp = freshnessOrder[a.dataFreshness.status] - freshnessOrder[b.dataFreshness.status]
          if (cmp === 0) cmp = a.dataFreshness.staleCount - b.dataFreshness.staleCount
          break
        case "athlete":
          cmp = a.name.localeCompare(b.name)
          break
        case "subjective":
          cmp = (a.subjective ?? -1) - (b.subjective ?? -1)
          break
        case "load": {
          const loadOrder = { Critical: 0, Elevated: 1, Optimal: 2, "No Data": 3 }
          cmp = loadOrder[a.load] - loadOrder[b.load]
          break
        }
      }
      return sortDir === "desc" ? -cmp : cmp
    })
  }, [athletes, sortKey, sortDir])

  return (
    <section aria-label="Athlete readiness grid">
      <h2 className="text-sm font-semibold text-foreground mb-3">
        Athlete Readiness Grid
      </h2>
      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead><SortButton label="Athlete" field="athlete" onSort={toggleSort} /></TableHead>
              <TableHead><SortButton label="Status" field="status" onSort={toggleSort} /></TableHead>
              <TableHead>Medical</TableHead>
              <TableHead><SortButton label="Load" field="load" onSort={toggleSort} /></TableHead>
              <TableHead><SortButton label="Subjective" field="subjective" onSort={toggleSort} /></TableHead>
              <TableHead>Rehab</TableHead>
              <TableHead><SortButton label="Data Freshness" field="freshness" onSort={toggleSort} /></TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((athlete) => (
              <TableRow
                key={athlete.id}
                className="cursor-pointer border-border"
                onClick={() => onSelectAthlete(athlete)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onSelectAthlete(athlete)
                  }
                }}
                aria-label={`${athlete.name}, ${athlete.status}`}
              >
                <TableCell>
<div className="flex items-center gap-2">
                      <Avatar className="size-7">
                        {athlete.avatarUrl && (
                          <AvatarImage src={athlete.avatarUrl} alt={athlete.name} />
                        )}
                        <AvatarFallback className="bg-muted text-[10px] text-foreground">
                          {athlete.avatar}
                        </AvatarFallback>
                      </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-foreground">{athlete.name}</span>
                      <Badge variant="secondary" className="w-fit h-4 px-1 text-[9px] text-muted-foreground bg-muted border-0">
                        {athlete.positionAbbr}
                      </Badge>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn("text-[10px] h-5", statusConfig[athlete.status].className)}
                  >
                    {athlete.status}
                  </Badge>
                </TableCell>
                <TableCell><MedicalIndicator status={athlete.medical} /></TableCell>
                <TableCell><LoadIndicator status={athlete.load} /></TableCell>
                <TableCell><SubjectiveScore score={athlete.subjective} /></TableCell>
                <TableCell>
                  {athlete.rehabProgress !== null ? (
                    <div className="flex items-center gap-2 min-w-20">
                      <Progress value={athlete.rehabProgress} className="h-1.5 w-14 bg-muted [&>[data-slot=progress-indicator]]:bg-primary" />
                      <span className="text-[10px] text-muted-foreground tabular-nums">
                        {athlete.rehabProgress}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">N/A</span>
                  )}
                </TableCell>
                <TableCell><DataFreshnessDisplay freshness={athlete.dataFreshness} /></TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Avatar className="size-6">
                        <AvatarFallback className="bg-muted text-[9px] text-foreground">
                          {athlete.owner.avatar}
                        </AvatarFallback>
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>{athlete.owner.name}</TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  {athlete.status === "Pending" ? (
                    <Button
                      size="sm"
                      className="h-6 text-xs px-2.5 bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRecordDecision?.(athlete)
                      }}
                    >
                      Record Decision
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2.5 text-muted-foreground"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectAthlete(athlete)
                      }}
                    >
                      View
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
