"use client"

import { useEffect, useState, useMemo } from "react"
import { Search, Filter } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Check, Minus, X } from "lucide-react"
import { AthleteDetailSheet } from "@/components/athlete-detail-sheet"
import { RecordDecisionSheet } from "@/components/record-decision-sheet"
import { listAthletes } from "@/lib/api"
import type { Athlete, AthleteStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusConfig = {
  Available: { className: "bg-teal/15 text-teal border-teal/30" },
  Modified: { className: "bg-amber/15 text-amber border-amber/30" },
  Unavailable: { className: "bg-red/15 text-red border-red/30" },
  Pending: { className: "border-blue/50 text-blue bg-transparent" },
} as const

const positions = ["FW", "MF", "DF", "GK"]

export default function AthletesPage() {
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<Set<AthleteStatus>>(new Set())
  const [posFilter, setPosFilter] = useState<Set<string>>(new Set())
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null)
  const [recordDecisionAthlete, setRecordDecisionAthlete] = useState<Athlete | null>(null)

  async function loadAthletes(showSpinner = true) {
    if (showSpinner) setLoading(true)
    setError(null)
    const result = await listAthletes()
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load athletes")
      setLoading(false)
      return
    }
    setAthletes(result.data)
    setLoading(false)
  }

  useEffect(() => {
    void loadAthletes()
  }, [])

  const handleRecordDecision = (athlete: Athlete) => {
    setSelectedAthlete(null)
    setRecordDecisionAthlete(athlete)
  }

  const filtered = useMemo(() => {
    return athletes.filter((a) => {
      if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false
      if (statusFilter.size > 0 && !statusFilter.has(a.status)) return false
      if (posFilter.size > 0 && !posFilter.has(a.positionAbbr)) return false
      return true
    })
  }, [athletes, search, statusFilter, posFilter])

  const toggleStatus = (s: AthleteStatus) => {
    const next = new Set(statusFilter)
    if (next.has(s)) next.delete(s)
    else next.add(s)
    setStatusFilter(next)
  }

  const togglePos = (p: string) => {
    const next = new Set(posFilter)
    if (next.has(p)) next.delete(p)
    else next.add(p)
    setPosFilter(next)
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading WHOOP athletes…</p>
  }

  if (error) {
    return <p className="text-sm text-red">{error}</p>
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Athletes</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {athletes.length} athletes · WHOOP dummy metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search athletes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-56 pl-8 text-xs bg-secondary text-secondary-foreground border-border placeholder:text-muted-foreground"
              aria-label="Search athletes"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-border text-foreground">
                <Filter className="size-3" aria-hidden="true" /> Status
                {statusFilter.size > 0 && (
                  <Badge variant="secondary" className="h-4 px-1 text-[9px] bg-primary/20 text-primary border-0">
                    {statusFilter.size}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover text-popover-foreground border-border">
              {(["Available", "Modified", "Unavailable", "Pending"] as AthleteStatus[]).map((s) => (
                <DropdownMenuCheckboxItem key={s} checked={statusFilter.has(s)} onCheckedChange={() => toggleStatus(s)}>
                  {s}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-border text-foreground">
                <Filter className="size-3" aria-hidden="true" /> Position
                {posFilter.size > 0 && (
                  <Badge variant="secondary" className="h-4 px-1 text-[9px] bg-primary/20 text-primary border-0">
                    {posFilter.size}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover text-popover-foreground border-border">
              {positions.map((p) => (
                <DropdownMenuCheckboxItem key={p} checked={posFilter.has(p)} onCheckedChange={() => togglePos(p)}>
                  {p}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-foreground">Athlete</TableHead>
              <TableHead className="text-foreground">Position</TableHead>
              <TableHead className="text-foreground">Status</TableHead>
              <TableHead className="text-foreground">Medical</TableHead>
              <TableHead className="text-foreground">Load</TableHead>
              <TableHead className="text-foreground">Subjective</TableHead>
              <TableHead className="text-foreground">Rehab</TableHead>
              <TableHead className="text-foreground">Data Freshness</TableHead>
              <TableHead className="text-foreground">Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((athlete) => (
              <TableRow
                key={athlete.id}
                className="cursor-pointer border-border"
                onClick={() => setSelectedAthlete(athlete)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    setSelectedAthlete(athlete)
                  }
                }}
                aria-label={`${athlete.name}, ${athlete.position}`}
              >
                <TableCell>
                  <div className="flex items-center gap-2">
<Avatar className="size-7">
                          {athlete.avatarUrl && (
                            <AvatarImage src={athlete.avatarUrl} alt={athlete.name} />
                          )}
                          <AvatarFallback className="bg-muted text-[10px] text-foreground">{athlete.avatar}</AvatarFallback>
                        </Avatar>
                    <span className="text-xs font-medium text-foreground">{athlete.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-[10px] bg-muted text-muted-foreground border-0">
                    {athlete.positionAbbr}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn("text-[10px] h-5", statusConfig[athlete.status].className)}>
                    {athlete.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {athlete.medical === "cleared" && <Check className="size-4 text-teal" aria-label="Cleared" />}
                  {athlete.medical === "caution" && <Minus className="size-4 text-amber" aria-label="Caution" />}
                  {athlete.medical === "restricted" && <X className="size-4 text-red" aria-label="Restricted" />}
                  {athlete.medical === "no-data" && <span className="text-xs text-muted-foreground">&mdash;</span>}
                </TableCell>
                <TableCell>
                  <span className={cn("text-xs font-medium", {
                    "text-teal": athlete.load === "Optimal",
                    "text-amber": athlete.load === "Elevated",
                    "text-red": athlete.load === "Critical",
                    "text-muted-foreground": athlete.load === "No Data",
                  })}>
                    {athlete.load}
                  </span>
                </TableCell>
                <TableCell>
                  {athlete.subjective !== null ? (
                    <span className={cn("text-xs font-semibold tabular-nums", {
                      "text-teal": athlete.subjective >= 7,
                      "text-amber": athlete.subjective >= 4 && athlete.subjective < 7,
                      "text-red": athlete.subjective < 4,
                    })}>
                      {athlete.subjective}/10
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">&mdash;</span>
                  )}
                </TableCell>
                <TableCell>
                  {athlete.rehabProgress !== null ? (
                    <div className="flex items-center gap-2">
                      <Progress value={athlete.rehabProgress} className="h-1.5 w-12 bg-muted [&>[data-slot=progress-indicator]]:bg-primary" />
                      <span className="text-[10px] text-muted-foreground tabular-nums">{athlete.rehabProgress}%</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">N/A</span>
                  )}
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className={cn("text-xs font-medium", {
                        "text-teal": athlete.dataFreshness.status === "all-fresh",
                        "text-amber": athlete.dataFreshness.status === "stale",
                        "text-red": athlete.dataFreshness.status === "missing",
                      })}>
                        {athlete.dataFreshness.status === "all-fresh" ? "All Fresh" :
                         athlete.dataFreshness.status === "stale" ? `${athlete.dataFreshness.staleCount} Stale` :
                         "Missing"}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between gap-3">
                          <span>GPS:</span>
                          <span className={athlete.dataFreshness.domains.gps.isStale ? "text-amber" : athlete.dataFreshness.domains.gps.isMissing ? "text-red" : ""}>
                            {athlete.dataFreshness.domains.gps.lastUpdated}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span>Subjective:</span>
                          <span className={athlete.dataFreshness.domains.subjective.isStale ? "text-amber" : athlete.dataFreshness.domains.subjective.isMissing ? "text-red" : ""}>
                            {athlete.dataFreshness.domains.subjective.lastUpdated}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span>Medical:</span>
                          <span className={athlete.dataFreshness.domains.medical.isStale ? "text-amber" : athlete.dataFreshness.domains.medical.isMissing ? "text-red" : ""}>
                            {athlete.dataFreshness.domains.medical.lastUpdated}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span>Rehab:</span>
                          <span className={athlete.dataFreshness.domains.rehab.isStale ? "text-amber" : athlete.dataFreshness.domains.rehab.isMissing ? "text-red" : ""}>
                            {athlete.dataFreshness.domains.rehab.lastUpdated}
                          </span>
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Avatar className="size-6">
                        <AvatarFallback className="bg-muted text-[9px] text-foreground">{athlete.owner.avatar}</AvatarFallback>
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>{athlete.owner.name}</TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-sm text-muted-foreground">
                  No athletes match the current filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AthleteDetailSheet
        athlete={selectedAthlete}
        open={!!selectedAthlete}
        onClose={() => setSelectedAthlete(null)}
        onRecordDecision={handleRecordDecision}
      />
      
      <RecordDecisionSheet
        athlete={recordDecisionAthlete}
        open={!!recordDecisionAthlete}
        onClose={() => setRecordDecisionAthlete(null)}
        onDecisionRecorded={() => {
          void loadAthletes(false)
        }}
      />
    </div>
  )
}
