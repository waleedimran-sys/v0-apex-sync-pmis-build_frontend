export type AthleteStatus = "Available" | "Modified" | "Unavailable" | "Pending"
export type MedicalStatus = "cleared" | "caution" | "restricted" | "no-data"
export type LoadStatus = "Optimal" | "Elevated" | "Critical" | "No Data"
export type AlertSeverity = "conflict" | "escalation"
export type DecisionOutcome = "Cleared — Full Training" | "Cleared — Match Day" | "Restricted — Modified Load" | "Restricted — Non-Contact" | "Unavailable — Rehab Only" | "Unavailable — Medical Hold" | "Escalated"
export type ConfidenceLevel = "High" | "Medium" | "Low"
export type RehabPhase = "Phase 1" | "Phase 2" | "Phase 3" | "Return to Play"

export type DataFreshnessStatus = "all-fresh" | "stale" | "missing"

export interface DataFreshness {
  status: DataFreshnessStatus
  staleCount: number
  domains: {
    gps: { lastUpdated: string; isStale: boolean; isMissing: boolean }
    rehab: { lastUpdated: string; isStale: boolean; isMissing: boolean }
    medical: { lastUpdated: string; isStale: boolean; isMissing: boolean }
    subjective: { lastUpdated: string; isStale: boolean; isMissing: boolean }
  }
}

export interface WhoopMetrics {
  userId: number | null
  cycleId: number | null
  scoreState: string | null
  recoveryScore: number | null
  restingHeartRate: number | null
  hrvRmssdMilli: number | null
  spo2Percentage: number | null
  skinTempCelsius: number | null
  strain: number | null
  kilojoule: number | null
  averageHeartRate: number | null
  maxHeartRate: number | null
  stepCount: number | null
  sleepPerformancePercentage: number | null
  sleepConsistencyPercentage: number | null
  sleepEfficiencyPercentage: number | null
  respiratoryRate: number | null
  syncedAt: string | null
}

export interface Athlete {
  id: string
  name: string
  position: string
  positionAbbr: string
  avatar: string
  avatarUrl?: string
  status: AthleteStatus
  medical: MedicalStatus
  load: LoadStatus
  subjective: number | null
  rehabProgress: number | null
  dataFreshness: DataFreshness
  owner: { name: string; avatar: string; role: string }
  dataSource?: string
  whoop?: WhoopMetrics
}

export type AlertStatus = "active" | "confirmed" | "dismissed" | "resolved"
export type AlertType = "conflict" | "escalation" | "data-gap"

export interface AlertItem {
  id: string
  severity: AlertSeverity
  alertType: AlertType
  alertStatus: AlertStatus
  athleteName: string
  athleteId: string
  description: string
  timestamp: string
  fullContext: string
  conflictingData: { sourceA: { label: string; value: string; source: string }; sourceB: { label: string; value: string; source: string } } | null
  suggestedActions: string[]
}

export type DecisionType = "Readiness" | "Return-to-Play" | "Load Modification"
export type OutcomeTracking = "Successful Return" | "Re-injury" | "Pending" | "N/A"

export interface DecisionEntry {
  id: string
  athleteId: string
  athleteName: string
  avatar: string
  avatarUrl?: string
  position: string
  decisionType: DecisionType
  outcome: DecisionOutcome
  date: string
  owner: { name: string; avatar: string; role: string }
  confidence: number
  conflictsCount: number
  outcomeTracking: OutcomeTracking
  rationale: string
  keyFactors: string[]
  tradeOffs: string
  dissentingViews: string
  dataPoints: string[]
  linkedOutcome: string | null
}

export interface EscalationRule {
  id: string
  role: string
  deadlineHours: number
  escalationRecipient: string
  autoEscalate: boolean
}

export interface TeamMember {
  id: string
  name: string
  role: string
  email: string
  avatar: string
}

export type BriefStatus = "draft" | "pending-review" | "finalized"
export type DecisionChoice = "clear-full" | "clear-modified" | "not-cleared" | "escalate"

export interface BriefConflict {
  id: string
  description: string
  sourceA: { label: string; value: string; timestamp: string }
  sourceB: { label: string; value: string; timestamp: string }
  severity: "Moderate" | "High" | "Critical"
}

export interface BriefUncertaintyFlag {
  id: string
  description: string
  detail: string
}

export interface BriefRationale {
  decision: DecisionChoice
  keyFactors: string[]
  tradeOffs: string
  dissentingViews: string
  submittedAt: string
  submittedBy: string
}

export interface DecisionBrief {
  id: string
  athleteId: string
  athleteName: string
  position: string
  generatedAt: string
  status: BriefStatus
  recommendation: DecisionOutcome
  confidence: number
  summary: string
  riskFactors: string[]
  supportingData: { label: string; value: string; trend: "up" | "down" | "stable" }[]
  statusSummary: {
    medical: { status: string; source: string; confidence: number }
    load: { status: string; source: string; confidence: number }
    subjective: { status: string; source: string; confidence: number }
    rehab: { status: string; source: string; confidence: number }
  }
  contextCompleteness: number
  conflicts: BriefConflict[]
  uncertaintyFlags: BriefUncertaintyFlag[]
  reasoningPath: string
  recommendedOwner: { name: string; role: string; rationale: string }
  escalation: { path: string; deadline: string; window: string }
  keyFactorOptions: string[]
  rationale: BriefRationale | null
  disclaimer?: string
  provider?: string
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
