"use client"

import { useMemo } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ClipboardEdit, History } from "lucide-react"
import type { Athlete } from "@/lib/types"
import { getAthleteDetail } from "@/lib/data"
import { cn } from "@/lib/utils"
import { OverviewTab } from "@/components/athlete-detail/overview-tab"
import { MedicalTab } from "@/components/athlete-detail/medical-tab"
import { LoadTab } from "@/components/athlete-detail/load-tab"
import { SubjectiveTab } from "@/components/athlete-detail/subjective-tab"
import { RehabTab, NoRehabData } from "@/components/athlete-detail/rehab-tab"
import { DecisionHistoryTab } from "@/components/athlete-detail/decision-history-tab"
import { DecisionBriefPanel } from "@/components/athlete-detail/decision-brief-panel"

const statusConfig = {
  Available: { className: "bg-teal/15 text-teal border-teal/30" },
  Modified: { className: "bg-amber/15 text-amber border-amber/30" },
  Unavailable: { className: "bg-red/15 text-red border-red/30" },
  Pending: { className: "border-blue/50 text-blue bg-transparent" },
} as const

export function AthleteDetailSheet({
  athlete,
  open,
  onClose,
  onRecordDecision,
}: {
  athlete: Athlete | null
  open: boolean
  onClose: () => void
  onRecordDecision?: (athlete: Athlete) => void
}) {
  const detail = useMemo(() => {
    if (!athlete) return null
    return getAthleteDetail(athlete)
  }, [athlete])

  if (!athlete || !detail) return null

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-lg bg-card text-card-foreground border-border overflow-y-auto p-0">
        {/* Header */}
        <SheetHeader className="sticky top-0 z-10 bg-card border-b border-border px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                {athlete.avatarUrl && (
                  <AvatarImage src={athlete.avatarUrl} alt={athlete.name} />
                )}
                <AvatarFallback className="bg-muted text-sm text-foreground font-semibold">
                  {athlete.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <SheetTitle className="text-base text-foreground">{athlete.name}</SheetTitle>
                <SheetDescription className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground">
                    {athlete.position} ({athlete.positionAbbr})
                  </span>
                  <Badge variant="outline" className={cn("h-4 text-[10px]", statusConfig[athlete.status].className)}>
                    {athlete.status}
                  </Badge>
                </SheetDescription>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <Button 
              size="sm" 
              className="h-7 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => onRecordDecision?.(athlete)}
            >
              <ClipboardEdit className="size-3" aria-hidden="true" />
              Record Decision
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
              <History className="size-3" aria-hidden="true" />
              View Decision History
            </Button>
          </div>
        </SheetHeader>

        {/* Tabs */}
        <div className="px-5 pt-4 pb-6">
          <Tabs defaultValue="overview">
            <TabsList className="w-full bg-muted h-auto flex-wrap gap-1">
              <TabsTrigger value="overview" className="text-[11px] px-2">Overview</TabsTrigger>
              <TabsTrigger value="brief" className="text-[11px] px-2">LLM Brief</TabsTrigger>
              <TabsTrigger value="medical" className="text-[11px] px-2">Medical</TabsTrigger>
              <TabsTrigger value="load" className="text-[11px] px-2">Load</TabsTrigger>
              <TabsTrigger value="subjective" className="text-[11px] px-2">Subjective</TabsTrigger>
              <TabsTrigger value="rehab" className="text-[11px] px-2">Rehab</TabsTrigger>
              <TabsTrigger value="history" className="text-[11px] px-2">History</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <OverviewTab detail={detail} owner={athlete.owner} dataFreshness={athlete.dataFreshness} />
            </TabsContent>

            <TabsContent value="brief" className="mt-4">
              <DecisionBriefPanel athleteId={athlete.id} />
            </TabsContent>

            <TabsContent value="medical" className="mt-4">
              <MedicalTab notes={detail.medicalNotes} />
            </TabsContent>

            <TabsContent value="load" className="mt-4">
              <LoadTab loadData={detail.loadData} />
            </TabsContent>

            <TabsContent value="subjective" className="mt-4">
              <SubjectiveTab subjectiveData={detail.subjectiveData} />
            </TabsContent>

            <TabsContent value="rehab" className="mt-4">
              {detail.rehabData ? (
                <RehabTab rehabData={detail.rehabData} />
              ) : (
                <NoRehabData />
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              <DecisionHistoryTab decisions={detail.decisionHistory} />
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  )
}
