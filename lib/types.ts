export type AthleteStatus = "Available" | "Modified" | "Unavailable" | "Pending"
export type MedicalStatus = "cleared" | "caution" | "restricted" | "no-data"
export type LoadStatus = "Optimal" | "Elevated" | "Critical" | "No Data"
export type AlertSeverity = "conflict" | "escalation"
export type DecisionOutcome = "Cleared — Full Training" | "Cleared — Match Day" | "Restricted — Modified Load" | "Restricted — Non-Contact" | "Unavailable — Rehab Only" | "Unavailable — Medical Hold"

export interface Athlete {
  id: string
  name: string
  position: string
  positionAbbr: string
  avatar: string
  status: AthleteStatus
  medical: MedicalStatus
  load: LoadStatus
  subjective: number | null
  rehabProgress: number | null
  confidence: number
  owner: { name: string; avatar: string }
}

export interface AlertItem {
  id: string
  severity: AlertSeverity
  athleteName: string
  description: string
  timestamp: string
  athleteId: string
}

export interface DecisionEntry {
  id: string
  athleteId: string
  athleteName: string
  outcome: DecisionOutcome
  date: string
  owner: { name: string; avatar: string }
  rationale: string
  dataPoints: string[]
}

export interface DecisionBrief {
  id: string
  athleteId: string
  athleteName: string
  position: string
  generatedAt: string
  status: "draft" | "reviewed" | "approved" | "rejected"
  recommendation: DecisionOutcome
  confidence: number
  summary: string
  riskFactors: string[]
  supportingData: { label: string; value: string; trend: "up" | "down" | "stable" }[]
}
