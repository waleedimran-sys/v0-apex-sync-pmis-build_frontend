"use client"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Check, Minus, X, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react"
import type { Athlete } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusConfig = {
  Available: { className: "bg-teal/15 text-teal border-teal/30" },
  Modified: { className: "bg-amber/15 text-amber border-amber/30" },
  Unavailable: { className: "bg-red/15 text-red border-red/30" },
  Pending: { className: "border-blue/50 text-blue bg-transparent" },
} as const

function DataRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="text-xs font-medium text-foreground">{children}</div>
    </div>
  )
}

export function AthleteDetailSheet({
  athlete,
  open,
  onClose,
}: {
  athlete: Athlete | null
  open: boolean
  onClose: () => void
}) {
  if (!athlete) return null

  const medicalLabel = { cleared: "Cleared", caution: "Caution", restricted: "Restricted", "no-data": "No Data" }
  const medicalColor = { cleared: "text-teal", caution: "text-amber", restricted: "text-red", "no-data": "text-muted-foreground" }
  const medicalIcon = {
    cleared: <Check className="size-3.5 text-teal" aria-hidden="true" />,
    caution: <Minus className="size-3.5 text-amber" aria-hidden="true" />,
    restricted: <X className="size-3.5 text-red" aria-hidden="true" />,
    "no-data": null,
  }

  const loadColor = { Optimal: "text-teal", Elevated: "text-amber", Critical: "text-red", "No Data": "text-muted-foreground" }
  const subjectiveColor = athlete.subjective !== null
    ? athlete.subjective >= 7 ? "text-teal" : athlete.subjective >= 4 ? "text-amber" : "text-red"
    : "text-muted-foreground"

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-md bg-card text-card-foreground border-border overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-3">
            <Avatar className="size-10">
              <AvatarFallback className="bg-muted text-sm text-foreground">{athlete.avatar}</AvatarFallback>
            </Avatar>
            <div>
              <SheetTitle className="text-base text-foreground">{athlete.name}</SheetTitle>
              <SheetDescription className="flex items-center gap-2">
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px] bg-muted text-muted-foreground border-0">
                  {athlete.position} ({athlete.positionAbbr})
                </Badge>
                <Badge variant="outline" className={cn("h-4 text-[10px]", statusConfig[athlete.status].className)}>
                  {athlete.status}
                </Badge>
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="px-4 pb-6">
          <div className="mt-4 rounded-lg border border-border bg-background p-4">
            <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">
              Readiness Indicators
            </h3>
            <Separator className="mb-1 bg-border" />
            <DataRow label="Medical Status">
              <span className="flex items-center gap-1.5">
                {medicalIcon[athlete.medical]}
                <span className={medicalColor[athlete.medical]}>{medicalLabel[athlete.medical]}</span>
              </span>
            </DataRow>
            <Separator className="bg-border" />
            <DataRow label="Load Status">
              <span className={loadColor[athlete.load]}>{athlete.load}</span>
            </DataRow>
            <Separator className="bg-border" />
            <DataRow label="Subjective Score">
              <span className={subjectiveColor}>
                {athlete.subjective !== null ? `${athlete.subjective}/10` : "N/A"}
              </span>
            </DataRow>
            <Separator className="bg-border" />
            <DataRow label="Rehab Progress">
              {athlete.rehabProgress !== null ? (
                <div className="flex items-center gap-2">
                  <Progress value={athlete.rehabProgress} className="h-1.5 w-16 bg-muted [&>[data-slot=progress-indicator]]:bg-primary" />
                  <span className="tabular-nums">{athlete.rehabProgress}%</span>
                </div>
              ) : (
                <span className="text-muted-foreground">N/A</span>
              )}
            </DataRow>
            <Separator className="bg-border" />
            <DataRow label="Confidence">
              <span className={cn(
                athlete.confidence > 80 ? "text-muted-foreground" : athlete.confidence >= 50 ? "text-amber" : "text-red"
              )}>
                {athlete.confidence < 50 && <AlertTriangle className="inline size-3 mr-1" aria-hidden="true" />}
                {athlete.confidence}%
              </span>
            </DataRow>
          </div>

          <div className="mt-4 rounded-lg border border-border bg-background p-4">
            <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">
              Assigned Owner
            </h3>
            <Separator className="mb-3 bg-border" />
            <div className="flex items-center gap-2">
              <Avatar className="size-6">
                <AvatarFallback className="bg-muted text-[9px] text-foreground">{athlete.owner.avatar}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-foreground">{athlete.owner.name}</span>
            </div>
          </div>

          {athlete.status === "Pending" && (
            <div className="mt-4 rounded-lg border border-blue/30 bg-blue/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="size-4 text-blue" aria-hidden="true" />
                <span className="text-xs font-semibold text-blue">Decision Required</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This athlete has pending readiness status. A decision brief should be generated and reviewed before updating availability.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
