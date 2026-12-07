"use client"

import { useEffect, useState, useMemo } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { AlertTriangle, Circle, Clock } from "lucide-react"
import type { Athlete, AlertItem, DataFreshness } from "@/lib/types"
import { cn } from "@/lib/utils"
import { captureDecision, listAlerts } from "@/lib/api"

const statusConfig = {
  Available: { className: "bg-teal/15 text-teal border-teal/30" },
  Modified: { className: "bg-amber/15 text-amber border-amber/30" },
  Unavailable: { className: "bg-red/15 text-red border-red/30" },
  Pending: { className: "border-blue/50 text-blue bg-transparent" },
} as const

const decisionOptions = [
  { value: "clear-full", label: "Clear: Full Training" },
  { value: "clear-modified", label: "Clear: Modified Activity" },
  { value: "not-cleared", label: "Not Cleared" },
  { value: "escalate", label: "Escalate for Senior Review" },
] as const

const keyFactorOptions = [
  "Load data within safe range",
  "Medical clearance confirmed",
  "Rehab milestone completed",
  "Subjective wellness positive",
  "Conflict reviewed and resolved",
  "Escalation recommended",
] as const

type DecisionValue = typeof decisionOptions[number]["value"]

function DataFreshnessCard({ freshness }: { freshness: DataFreshness }) {
  const { domains } = freshness

  const rows = [
    { label: "GPS Load", data: domains.gps, threshold: "< 48h" },
    { label: "Rehab", data: domains.rehab, threshold: "< 72h" },
    { label: "Medical", data: domains.medical, threshold: "< 5 days" },
    { label: "Subjective", data: domains.subjective, threshold: "< 24h" },
  ]

  return (
    <div className="rounded-lg border border-border bg-muted/20">
      <div className="px-3 py-2 border-b border-border">
        <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider">Data Freshness</h4>
      </div>
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-muted-foreground">{row.label}</span>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-[10px]",
                row.data.isMissing ? "text-red" : row.data.isStale ? "text-amber" : "text-muted-foreground"
              )}>
                {row.data.lastUpdated}
              </span>
              <Circle
                className={cn(
                  "size-2",
                  row.data.isMissing ? "fill-red text-red" : row.data.isStale ? "fill-amber text-amber" : "fill-teal text-teal"
                )}
                aria-hidden="true"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ActiveAlertsSection({ alerts }: { alerts: AlertItem[] }) {
  if (alerts.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/20 p-3">
        <p className="text-xs text-muted-foreground">No active alerts for this athlete.</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-amber/30 bg-amber/5">
      <div className="px-3 py-2 border-b border-amber/30">
        <h4 className="text-[10px] font-semibold text-foreground uppercase tracking-wider">Active Alerts</h4>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          These conflicts will be marked resolved when this decision is submitted.
        </p>
      </div>
      <div className="divide-y divide-amber/20">
        {alerts.map((alert) => (
          <div key={alert.id} className="flex items-start gap-2 px-3 py-2">
            <AlertTriangle className="size-3.5 text-amber mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-foreground">{alert.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={cn(
                  "text-[9px] h-4",
                  alert.alertType === "escalation" ? "border-red/40 text-red bg-red/10" :
                  alert.alertType === "data-gap" ? "border-blue/40 text-blue bg-blue/10" :
                  "border-amber/40 text-amber bg-amber/10"
                )}>
                  {alert.alertType === "escalation" ? "Escalation" : alert.alertType === "data-gap" ? "Data Gap" : "Conflict"}
                </Badge>
                {alert.conflictingData && (
                  <span className="text-[10px] text-muted-foreground">
                    {alert.conflictingData.sourceA.value} | {alert.conflictingData.sourceB.value}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function RecordDecisionSheet({
  athlete,
  open,
  onClose,
  onDecisionRecorded,
  alerts: alertsProp,
}: {
  athlete: Athlete | null
  open: boolean
  onClose: () => void
  onDecisionRecorded?: () => void
  alerts?: AlertItem[]
}) {
  const [decision, setDecision] = useState<DecisionValue | "">("")
  const [keyFactors, setKeyFactors] = useState<string[]>([])
  const [tradeOffs, setTradeOffs] = useState("")
  const [dissentingViews, setDissentingViews] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [fetchedAlerts, setFetchedAlerts] = useState<AlertItem[]>([])

  useEffect(() => {
    if (!open || !athlete) return
    if (alertsProp) {
      setFetchedAlerts(alertsProp)
      return
    }
    let cancelled = false
    void listAlerts("all").then((result) => {
      if (cancelled || !result.success || !result.data) return
      setFetchedAlerts(result.data)
    })
    return () => {
      cancelled = true
    }
  }, [open, athlete, alertsProp])

  const athleteAlerts = useMemo(() => {
    if (!athlete) return []
    const source = alertsProp ?? fetchedAlerts
    return source.filter(
      (a) =>
        a.athleteId === athlete.id &&
        (a.alertStatus === "active" || a.alertStatus === "confirmed"),
    )
  }, [athlete, alertsProp, fetchedAlerts])

  const isFormValid = useMemo(() => {
    return (
      decision !== "" &&
      keyFactors.length >= 1 &&
      tradeOffs.trim().length >= 20
    )
  }, [decision, keyFactors, tradeOffs])

  const handleKeyFactorToggle = (factor: string) => {
    setKeyFactors(prev =>
      prev.includes(factor)
        ? prev.filter(f => f !== factor)
        : [...prev, factor]
    )
  }

  const handleSubmitClick = () => {
    if (isFormValid) {
      setShowConfirmation(true)
    }
  }

  const handleConfirmSubmit = async () => {
    if (!athlete) return

    setSubmitting(true)
    setShowConfirmation(false)
    setSubmitError(null)

    const result = await captureDecision({
      athleteId: athlete.id,
      athleteName: athlete.name,
      decision: decision as DecisionValue,
      keyFactors,
      tradeOffs,
      dissentingViews,
      decidedBy: "current-user",
      timestamp: new Date().toISOString(),
      activeAlertIds: athleteAlerts.map(a => a.id),
    })

    setSubmitting(false)

    if (!result.success) {
      setSubmitError(result.error || "Failed to record decision")
      return
    }

    setDecision("")
    setKeyFactors([])
    setTradeOffs("")
    setDissentingViews("")

    onDecisionRecorded?.()
    onClose()
  }

  const handleClose = () => {
    setDecision("")
    setKeyFactors([])
    setTradeOffs("")
    setDissentingViews("")
    onClose()
  }

  if (!athlete) return null

  const decisionLabel = decisionOptions.find(o => o.value === decision)?.label || decision

  return (
    <>
      <Sheet open={open} onOpenChange={(o) => !o && handleClose()}>
        <SheetContent className="w-full sm:max-w-lg bg-card text-card-foreground border-border overflow-y-auto p-0">
          {/* Header */}
          <SheetHeader className="sticky top-0 z-10 bg-card border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
<Avatar className="size-10">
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
          </SheetHeader>

          {/* Form Content */}
          <div className="flex flex-col gap-5 px-5 py-5">
            {/* Active Alerts */}
            <ActiveAlertsSection alerts={athleteAlerts} />

            {/* Data Freshness */}
            <DataFreshnessCard freshness={athlete.dataFreshness} />

            <Separator className="bg-border" />

            {/* Decision Selector */}
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold text-foreground">
                Decision <span className="text-red">*</span>
              </Label>
              <RadioGroup value={decision} onValueChange={(v) => setDecision(v as DecisionValue)}>
                <div className="grid grid-cols-1 gap-2">
                  {decisionOptions.map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
                        decision === option.value
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/30"
                      )}
                    >
                      <RadioGroupItem value={option.value} id={option.value} />
                      <span className="text-sm text-foreground">{option.label}</span>
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Key Factors */}
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold text-foreground">
                Key Factors <span className="text-red">*</span>
                <span className="text-muted-foreground font-normal ml-1">(select at least 1)</span>
              </Label>
              <div className="flex flex-wrap gap-2">
                {keyFactorOptions.map((factor) => (
                  <label
                    key={factor}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1.5 cursor-pointer transition-colors",
                      keyFactors.includes(factor)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-muted/20 text-muted-foreground hover:bg-muted/40"
                    )}
                  >
                    <Checkbox
                      checked={keyFactors.includes(factor)}
                      onCheckedChange={() => handleKeyFactorToggle(factor)}
                      className="sr-only"
                    />
                    <span className="text-xs">{factor}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Trade-offs */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="tradeoffs" className="text-xs font-semibold text-foreground">
                Trade-offs Acknowledged <span className="text-red">*</span>
                <span className="text-muted-foreground font-normal ml-1">(min 20 characters)</span>
              </Label>
              <Textarea
                id="tradeoffs"
                placeholder="What risks are you accepting with this decision, if any?"
                value={tradeOffs}
                onChange={(e) => setTradeOffs(e.target.value)}
                className="min-h-[80px] bg-background border-border text-foreground placeholder:text-muted-foreground"
              />
              <span className={cn(
                "text-[10px]",
                tradeOffs.length >= 20 ? "text-muted-foreground" : "text-amber"
              )}>
                {tradeOffs.length}/20 characters minimum
              </span>
            </div>

            {/* Dissenting Views */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="dissenting" className="text-xs font-semibold text-foreground">
                Dissenting Views <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Textarea
                id="dissenting"
                placeholder="Were any stakeholders not aligned? Capture their perspective."
                value={dissentingViews}
                onChange={(e) => setDissentingViews(e.target.value)}
                className="min-h-[60px] bg-background border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            {submitError && (
              <p className="text-[11px] text-red">{submitError}</p>
            )}

            {/* Submit Button */}
            <Button
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={!isFormValid || submitting}
              onClick={handleSubmitClick}
            >
              {submitting ? "Submitting..." : "Submit Decision"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <AlertDialogContent className="bg-card text-card-foreground border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Confirm Decision</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Please review your decision before submitting.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="flex flex-col gap-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Athlete:</span>
              <span className="text-xs font-medium text-foreground">{athlete.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Decision:</span>
              <Badge variant="outline" className="text-xs border-primary/40 text-primary bg-primary/10">
                {decisionLabel}
              </Badge>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Key Factors:</span>
              <div className="flex flex-wrap gap-1">
                {keyFactors.map((factor) => (
                  <Badge key={factor} variant="secondary" className="text-[10px]">
                    {factor}
                  </Badge>
                ))}
              </div>
            </div>
            {athleteAlerts.length > 0 && (
              <div className="flex items-center gap-2 text-amber">
                <AlertTriangle className="size-3.5" />
                <span className="text-xs">{athleteAlerts.length} active alert(s) will be marked resolved</span>
              </div>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-muted">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleConfirmSubmit}
            >
              Confirm & Submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
