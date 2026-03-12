"use client"

import { useState } from "react"
import { TeamReadinessOverview } from "@/components/dashboard/stat-cards"
import { ActiveAlerts } from "@/components/dashboard/active-alerts"
import { ReadinessTable } from "@/components/dashboard/readiness-table"
import { RecentDecisions } from "@/components/dashboard/recent-decisions"
import { AthleteDetailSheet } from "@/components/athlete-detail-sheet"
import { RecordDecisionSheet } from "@/components/record-decision-sheet"
import { athletes, alerts, recentDecisions, getStatusCounts } from "@/lib/data"
import type { Athlete } from "@/lib/types"

export default function DashboardPage() {
  const counts = getStatusCounts()
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null)
  const [recordDecisionAthlete, setRecordDecisionAthlete] = useState<Athlete | null>(null)

  const handleRecordDecision = (athlete: Athlete) => {
    setSelectedAthlete(null) // Close detail sheet if open
    setRecordDecisionAthlete(athlete)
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
        <ActiveAlerts alerts={alerts} />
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
        onDecisionRecorded={() => {
          // Could refresh data here
        }}
      />
    </div>
  )
}
