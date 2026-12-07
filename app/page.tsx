"use client"

import { useEffect, useState } from "react"
import { TeamReadinessOverview } from "@/components/dashboard/stat-cards"
import { ActiveAlerts } from "@/components/dashboard/active-alerts"
import { ReadinessTable } from "@/components/dashboard/readiness-table"
import { RecentDecisions } from "@/components/dashboard/recent-decisions"
import { AthleteDetailSheet } from "@/components/athlete-detail-sheet"
import { RecordDecisionSheet } from "@/components/record-decision-sheet"
import { getDashboard } from "@/lib/api"
import type { AlertItem, Athlete, DecisionEntry } from "@/lib/types"

export default function DashboardPage() {
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [recentDecisions, setRecentDecisions] = useState<DecisionEntry[]>([])
  const [counts, setCounts] = useState({
    total: 0,
    available: 0,
    modified: 0,
    unavailable: 0,
    pending: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null)
  const [recordDecisionAthlete, setRecordDecisionAthlete] = useState<Athlete | null>(null)

  async function loadDashboard(showSpinner = true) {
    if (showSpinner) setLoading(true)
    setError(null)
    const result = await getDashboard()

    if (!result.success || !result.data) {
      setError(result.error || "Unable to load dashboard")
      setLoading(false)
      return
    }

    setAthletes(result.data.athletes)
    setAlerts(result.data.alerts ?? [])
    setRecentDecisions(result.data.recentDecisions ?? [])
    setCounts(result.data.counts)
    setLoading(false)
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  const handleRecordDecision = (athlete: Athlete) => {
    setSelectedAthlete(null)
    setRecordDecisionAthlete(athlete)
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading WHOOP athlete data…</p>
  }

  if (error) {
    return <p className="text-sm text-red">{error}</p>
  }

  return (
    <div className="flex gap-6">
      <div className="flex flex-1 flex-col gap-6 min-w-0">
        <TeamReadinessOverview
          total={counts.total}
          available={counts.available}
          modified={counts.modified}
          unavailable={counts.unavailable}
          pending={counts.pending}
        />
        <ActiveAlerts alerts={alerts} onChanged={() => void loadDashboard(false)} />
        <ReadinessTable
          athletes={athletes}
          onSelectAthlete={setSelectedAthlete}
          onRecordDecision={handleRecordDecision}
        />
      </div>
      <div className="hidden xl:block w-72 shrink-0">
        <div className="sticky top-20">
          <RecentDecisions decisions={recentDecisions} />
        </div>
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
        alerts={alerts}
        onDecisionRecorded={() => {
          void loadDashboard(false)
        }}
      />
    </div>
  )
}
