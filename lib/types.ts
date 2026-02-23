export type AthleteStatus = "Available" | "Modified" | "Unavailable" | "Pending"
export type MedicalStatus = "cleared" | "caution" | "restricted" | "no-data"
export type LoadStatus = "Optimal" | "Elevated" | "Critical" | "No Data"
export type AlertSeverity = "conflict" | "escalation"
export type DecisionOutcome = "Cleared — Full Training" | "Cleared — Match Day" | "Restricted — Modified Load" | "Restricted — Non-Contact" | "Unavailable — Rehab Only" | "Unavailable — Medical Hold"
export type ConfidenceLevel = "High" | "Medium" | "Low"
export type RehabPhase = "Phase 1" | "Phase 2" | "Phase 3" | "Return to Play"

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
  owner: { name: string; avatar: string; role: string }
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
  owner: { name: string; avatar: string; role: string }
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

// --- Athlete Detail Types ---

export interface MedicalNote {
  id: string
  date: string
  author: string
  text: string
  tags: string[]
  source: string
}

export interface LoadSession {
  date: string
  type: string
  duration: string
  rpe: number
  load: number
  source: string
}

export interface TrainingLoadDay {
  date: string
  acute: number
  chronic: number
  ratio: number
}

export interface SubjectiveDay {
  date: string
  sleep: number
  fatigue: number
  mood: number
  stress: number
  soreness: number
  overall: number
}

export interface RehabMilestone {
  id: string
  label: string
  completed: boolean
  date: string | null
}

export interface RehabNote {
  id: string
  date: string
  author: string
  text: string
}

export interface ConflictItem {
  id: string
  description: string
  sourceA: { label: string; value: string; source: string }
  sourceB: { label: string; value: string; source: string }
}

export interface UncertaintyFlag {
  id: string
  label: string
  lastSubmitted: string
}

export interface AthleteDetail {
  athleteId: string
  medicalClearance: { status: string; lastUpdated: string; source: string; confidence: ConfidenceLevel; freshness: string }
  loadSummary: { acuteChronicRatio: number; trend: "up" | "down" | "stable"; source: string; confidence: ConfidenceLevel; freshness: string }
  subjectiveSummary: { rpe: number; wellnessScore: number; sleep: number; fatigue: number; mood: number; source: string; confidence: ConfidenceLevel; freshness: string }
  rehabSummary: { phase: RehabPhase; percentComplete: number; nextMilestone: string; source: string; confidence: ConfidenceLevel; freshness: string } | null
  conflicts: ConflictItem[]
  uncertaintyFlags: UncertaintyFlag[]
  escalation: { deadline: string; countdown: string; escalatesTo: string; escalatesToRole: string; deadlineTime: string }
  medicalNotes: MedicalNote[]
  loadData: { sessions: LoadSession[]; dailyLoad: TrainingLoadDay[] }
  subjectiveData: { daily: SubjectiveDay[]; latestComment: string }
  rehabData: { currentPhase: RehabPhase; milestones: RehabMilestone[]; notes: RehabNote[] } | null
  decisionHistory: DecisionEntry[]
}
