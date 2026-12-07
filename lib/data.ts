import type { Athlete, AlertItem, DecisionEntry, DecisionBrief, AthleteDetail, EscalationRule, TeamMember, DataFreshness } from "./types"

const owners = [
  { name: "Dr. Sarah Chen", avatar: "SC", role: "Head of Sports Medicine" },
  { name: "Mark Torres", avatar: "MT", role: "Performance Director" },
  { name: "James Wright", avatar: "JW", role: "Head Coach" },
  { name: "Lisa Park", avatar: "LP", role: "Rehab Lead" },
]

// Helper to create data freshness records
const freshAll = (): DataFreshness => ({
  status: "all-fresh",
  staleCount: 0,
  domains: {
    gps: { lastUpdated: "Today 7:30 AM", isStale: false, isMissing: false },
    rehab: { lastUpdated: "Yesterday 4:00 PM", isStale: false, isMissing: false },
    medical: { lastUpdated: "Feb 20", isStale: false, isMissing: false },
    subjective: { lastUpdated: "Today 6:15 AM", isStale: false, isMissing: false },
  }
})

const stale1 = (staleDomain: "gps" | "rehab" | "medical" | "subjective"): DataFreshness => ({
  status: "stale",
  staleCount: 1,
  domains: {
    gps: { lastUpdated: staleDomain === "gps" ? "3 days ago" : "Today 7:30 AM", isStale: staleDomain === "gps", isMissing: false },
    rehab: { lastUpdated: staleDomain === "rehab" ? "5 days ago" : "Yesterday 4:00 PM", isStale: staleDomain === "rehab", isMissing: false },
    medical: { lastUpdated: staleDomain === "medical" ? "10 days ago" : "Feb 20", isStale: staleDomain === "medical", isMissing: false },
    subjective: { lastUpdated: staleDomain === "subjective" ? "3 days ago" : "Today 6:15 AM", isStale: staleDomain === "subjective", isMissing: false },
  }
})

const stale2 = (): DataFreshness => ({
  status: "stale",
  staleCount: 2,
  domains: {
    gps: { lastUpdated: "3 days ago", isStale: true, isMissing: false },
    rehab: { lastUpdated: "Yesterday 4:00 PM", isStale: false, isMissing: false },
    medical: { lastUpdated: "Feb 20", isStale: false, isMissing: false },
    subjective: { lastUpdated: "2 days ago", isStale: true, isMissing: false },
  }
})

const missingData = (): DataFreshness => ({
  status: "missing",
  staleCount: 0,
  domains: {
    gps: { lastUpdated: "No data", isStale: false, isMissing: true },
    rehab: { lastUpdated: "No data", isStale: false, isMissing: true },
    medical: { lastUpdated: "No data", isStale: false, isMissing: true },
    subjective: { lastUpdated: "No data", isStale: false, isMissing: true },
  }
})

export const athletes: Athlete[] = [
  { id: "1", name: "Marcus Rivera", position: "Forward", positionAbbr: "FW", avatar: "MR", avatarUrl: "/avatars/marcus-rivera.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[0] },
  { id: "2", name: "James Okafor", position: "Forward", positionAbbr: "FW", avatar: "JO", avatarUrl: "/avatars/james-okafor.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 9, rehabProgress: null, dataFreshness: freshAll(), owner: owners[1] },
  { id: "3", name: "Liam Patterson", position: "Midfielder", positionAbbr: "MF", avatar: "LP", avatarUrl: "/avatars/liam-patterson.jpg", status: "Pending", medical: "caution", load: "Elevated", subjective: 6, rehabProgress: null, dataFreshness: stale1("subjective"), owner: owners[0] },
  { id: "4", name: "Andre Silva", position: "Midfielder", positionAbbr: "MF", avatar: "AS", avatarUrl: "/avatars/andre-silva.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, dataFreshness: freshAll(), owner: owners[2] },
  { id: "5", name: "Kai Tanaka", position: "Defender", positionAbbr: "DF", avatar: "KT", avatarUrl: "/avatars/kai-tanaka.jpg", status: "Modified", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: 72, dataFreshness: stale1("gps"), owner: owners[0] },
  { id: "6", name: "Dylan Murray", position: "Goalkeeper", positionAbbr: "GK", avatar: "DM", avatarUrl: "/avatars/dylan-murray.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[3] },
  { id: "7", name: "Erik Lindqvist", position: "Defender", positionAbbr: "DF", avatar: "EL", avatarUrl: "/avatars/erik-lindqvist.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, dataFreshness: freshAll(), owner: owners[1] },
  { id: "8", name: "Tomas Herrera", position: "Midfielder", positionAbbr: "MF", avatar: "TH", avatarUrl: "/avatars/tomas-herrera.jpg", status: "Pending", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: null, dataFreshness: stale2(), owner: owners[2] },
  { id: "9", name: "Noah Williams", position: "Forward", positionAbbr: "FW", avatar: "NW", avatarUrl: "/avatars/noah-williams.jpg", status: "Unavailable", medical: "restricted", load: "Critical", subjective: 3, rehabProgress: 35, dataFreshness: stale1("medical"), owner: owners[0] },
  { id: "10", name: "Ryu Nakamura", position: "Midfielder", positionAbbr: "MF", avatar: "RN", avatarUrl: "/avatars/ryu-nakamura.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[3] },
  { id: "11", name: "Chris Bennett", position: "Defender", positionAbbr: "DF", avatar: "CB", avatarUrl: "/avatars/chris-bennett.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, dataFreshness: freshAll(), owner: owners[1] },
  { id: "12", name: "Mateo Rossi", position: "Forward", positionAbbr: "FW", avatar: "MRo", avatarUrl: "/avatars/mateo-rossi.jpg", status: "Modified", medical: "caution", load: "Elevated", subjective: 6, rehabProgress: 58, dataFreshness: stale1("rehab"), owner: owners[2] },
  { id: "13", name: "Oscar Johansson", position: "Defender", positionAbbr: "DF", avatar: "OJ", avatarUrl: "/avatars/oscar-johansson.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 9, rehabProgress: null, dataFreshness: freshAll(), owner: owners[0] },
  { id: "14", name: "Finn McCarthy", position: "Midfielder", positionAbbr: "MF", avatar: "FM", avatarUrl: "/avatars/finn-mccarthy.jpg", status: "Pending", medical: "caution", load: "Elevated", subjective: 4, rehabProgress: null, dataFreshness: stale2(), owner: owners[3] },
  { id: "15", name: "Diego Vargas", position: "Forward", positionAbbr: "FW", avatar: "DV", avatarUrl: "/avatars/diego-vargas.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[1] },
  { id: "16", name: "Aiden Clarke", position: "Goalkeeper", positionAbbr: "GK", avatar: "AC", avatarUrl: "/avatars/aiden-clarke.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, dataFreshness: freshAll(), owner: owners[2] },
  { id: "17", name: "Sami Al-Rashid", position: "Defender", positionAbbr: "DF", avatar: "SA", avatarUrl: "/avatars/sami-al-rashid.jpg", status: "Modified", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: 80, dataFreshness: stale1("gps"), owner: owners[0] },
  { id: "18", name: "Jack O'Brien", position: "Midfielder", positionAbbr: "MF", avatar: "JOB", avatarUrl: "/avatars/jack-obrien.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[3] },
  { id: "19", name: "Leo Andersson", position: "Defender", positionAbbr: "DF", avatar: "LA", avatarUrl: "/avatars/leo-andersson.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, dataFreshness: freshAll(), owner: owners[1] },
  { id: "20", name: "Hugo Moreau", position: "Forward", positionAbbr: "FW", avatar: "HM", avatarUrl: "/avatars/hugo-moreau.jpg", status: "Modified", medical: "caution", load: "Elevated", subjective: 6, rehabProgress: 65, dataFreshness: stale1("subjective"), owner: owners[2] },
  { id: "21", name: "Elias Brandt", position: "Midfielder", positionAbbr: "MF", avatar: "EB", avatarUrl: "/avatars/elias-brandt.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 9, rehabProgress: null, dataFreshness: freshAll(), owner: owners[0] },
  { id: "22", name: "Lucas Petrov", position: "Defender", positionAbbr: "DF", avatar: "LPe", avatarUrl: "/avatars/lucas-petrov.jpg", status: "Unavailable", medical: "restricted", load: "Critical", subjective: 2, rehabProgress: 20, dataFreshness: stale2(), owner: owners[3] },
  { id: "23", name: "Zane Cooper", position: "Forward", positionAbbr: "FW", avatar: "ZC", avatarUrl: "/avatars/zane-cooper.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[1] },
  { id: "24", name: "Nico Fischer", position: "Midfielder", positionAbbr: "MF", avatar: "NF", avatarUrl: "/avatars/nico-fischer.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, dataFreshness: freshAll(), owner: owners[2] },
  { id: "25", name: "Rafael Santos", position: "Defender", positionAbbr: "DF", avatar: "RS", avatarUrl: "/avatars/rafael-santos.jpg", status: "Pending", medical: "no-data", load: "No Data", subjective: null, rehabProgress: null, dataFreshness: missingData(), owner: owners[0] },
  { id: "26", name: "Will Thompson", position: "Goalkeeper", positionAbbr: "GK", avatar: "WT", avatarUrl: "/avatars/will-thompson.jpg", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, dataFreshness: freshAll(), owner: owners[3] },
  { id: "27", name: "Dante Colombo", position: "Forward", positionAbbr: "FW", avatar: "DC", avatarUrl: "/avatars/dante-colombo.jpg", status: "Unavailable", medical: "restricted", load: "Critical", subjective: 3, rehabProgress: 45, dataFreshness: stale1("medical"), owner: owners[1] },
  { id: "28", name: "Miles Henderson", position: "Midfielder", positionAbbr: "MF", avatar: "MH", avatarUrl: "/avatars/miles-henderson.jpg", status: "Modified", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: 70, dataFreshness: stale2(), owner: owners[2] },
]

export const alerts: AlertItem[] = [
  {
    id: "a1", severity: "conflict", alertType: "conflict", alertStatus: "active",
    athleteName: "Liam Patterson", athleteId: "3",
    description: "Subjective wellness score trending up but load tolerance trending down — signals conflict in readiness indicators",
    timestamp: "12 min ago",
    fullContext: "Liam Patterson's subjective self-report (6/10, trending up over 3 days) conflicts with objective load tolerance data (ACWR 1.42, trending into danger zone). This divergence suggests the athlete may feel recovered but is physiologically still adapting to recent training loads. The previous hamstring injury (6 weeks ago) elevates the risk of this mismatch. Sleep quality has also declined from 85% to 72% over the past week, which may explain the disconnect between perceived readiness and objective recovery metrics.",
    conflictingData: {
      sourceA: { label: "Subjective Wellness", value: "6/10 — trending up", source: "Athlete Self-Report (Feb 23, 06:15 AM)" },
      sourceB: { label: "Acute:Chronic Ratio", value: "1.42 — danger zone", source: "Catapult GPS (Feb 23, 07:30 AM)" },
    },
    suggestedActions: ["Generate a Decision Brief to assess readiness", "Request updated medical note from team physician", "Schedule a coach-medical review meeting"],
  },
  {
    id: "a2", severity: "escalation", alertType: "escalation", alertStatus: "active",
    athleteName: "Noah Williams", athleteId: "9",
    description: "Medical clearance expired 48h ago. Athlete attempted modified training without updated clearance. Requires immediate review.",
    timestamp: "34 min ago",
    fullContext: "Noah Williams (ACL reconstruction recovery, 35% rehab progress) was seen participating in a modified field session this morning despite his medical clearance having expired 48 hours ago. The coaching staff's training log shows he was included in the session plan. The last medical note (Dr. Santos, Feb 20) explicitly states 'Pool and gym work only until further notice.' This represents a protocol breach that requires immediate escalation to the Head of Medical and the coaching staff.",
    conflictingData: {
      sourceA: { label: "Medical Status", value: "Restricted — expired 48h ago", source: "Team Physician (Feb 20)" },
      sourceB: { label: "Training Log", value: "Modified field session attended", source: "Coaching Staff (Feb 23, 08:00 AM)" },
    },
    suggestedActions: ["Immediately remove athlete from field activities", "Escalate to Head of Medical (Dr. Rivera)", "Document protocol breach in decision log", "Schedule urgent medical reassessment"],
  },
  {
    id: "a3", severity: "conflict", alertType: "conflict", alertStatus: "active",
    athleteName: "Finn McCarthy", athleteId: "14",
    description: "GPS load data shows 130% of target volume while subjective score dropped to 4/10 — overload risk detected",
    timestamp: "1 hr ago",
    fullContext: "Finn McCarthy has been training at 130% of target GPS load volume across the last 3 sessions with no rest day scheduled in a 12-day period. His subjective wellness has declined sharply from 7/10 to 4/10 over 5 days, and recovery scores have dropped to 45%. The medical team has flagged fatigue concerns but the training schedule still shows a full session planned for today. This pattern strongly suggests overtraining and elevated injury risk.",
    conflictingData: {
      sourceA: { label: "Weekly Load", value: "2,800 AU — 130% of target", source: "Catapult GPS (Feb 23, 05:45 AM)" },
      sourceB: { label: "Subjective Score", value: "4/10 — sharp decline", source: "Athlete Self-Report (Feb 23, 06:00 AM)" },
    },
    suggestedActions: ["Cancel today's full session for this athlete", "Prescribe recovery-only activities", "Generate Decision Brief for load modification"],
  },
  {
    id: "a4", severity: "escalation", alertType: "escalation", alertStatus: "active",
    athleteName: "Lucas Petrov", athleteId: "22",
    description: "Rehab progress stalled at 20% for 14 consecutive days. Orthopedic reassessment recommended.",
    timestamp: "2 hr ago",
    fullContext: "Lucas Petrov's rehab progress has plateaued at 20% for 14 consecutive days with no milestone advancement. The last rehab note (K. Johnson, Feb 9) indicates difficulty with basic range-of-motion exercises. His subjective score has dropped to 2/10 and he reports persistent pain during all activities. This stall pattern may indicate a complication with the original injury that requires orthopedic reassessment and potential treatment plan revision.",
    conflictingData: {
      sourceA: { label: "Rehab Progress", value: "20% — stalled 14 days", source: "Rehab Lead (Feb 9)" },
      sourceB: { label: "Expected Timeline", value: "Should be at 45% by now", source: "Original Rehab Protocol" },
    },
    suggestedActions: ["Schedule orthopedic reassessment", "Review and revise rehab protocol", "Consider imaging follow-up", "Escalate to Head of Medical"],
  },
  {
    id: "a5", severity: "conflict", alertType: "conflict", alertStatus: "active",
    athleteName: "Tomas Herrera", athleteId: "8",
    description: "Coach override detected — athlete marked available by coaching staff despite medical hold status",
    timestamp: "3 hr ago",
    fullContext: "The medical team placed Tomas Herrera on caution status citing elevated GPS load (130% of target) and declining subjective wellness (5/10). However, coaching staff subsequently overrode this status to mark the athlete as available for today's full session without providing documented rationale. This represents a governance conflict between medical and coaching staff that must be resolved through the escalation pathway before the athlete can participate in any training activities.",
    conflictingData: {
      sourceA: { label: "Medical Status", value: "Caution — Pending Review", source: "Team Physician (Feb 23, 06:00 AM)" },
      sourceB: { label: "Coach Override", value: "Marked as Available", source: "Coaching Staff (Feb 23, 07:15 AM)" },
    },
    suggestedActions: ["Require Head Coach to formally justify override", "Reinstate medical hold until conflict resolved", "Generate Decision Brief for formal resolution"],
  },
  {
    id: "a6", severity: "conflict", alertType: "data-gap", alertStatus: "active",
    athleteName: "Rafael Santos", athleteId: "25",
    description: "New transfer missing all baseline data — medical intake, GPS sessions, and subjective reports not submitted",
    timestamp: "5 hr ago",
    fullContext: "Rafael Santos joined the roster 2 days ago as a new transfer. No medical intake assessment has been conducted, no GPS load data has been recorded, and no subjective self-reports have been submitted. Without any baseline data, the system cannot generate meaningful risk assessments or readiness recommendations. The athlete should be held from all team activities until baseline onboarding is complete.",
    conflictingData: null,
    suggestedActions: ["Schedule medical intake assessment immediately", "Assign GPS device for next training session", "Enroll athlete in daily subjective reporting", "Brief athlete on self-report protocol"],
  },
  {
    id: "a7", severity: "escalation", alertType: "escalation", alertStatus: "resolved",
    athleteName: "Mateo Rossi", athleteId: "12",
    description: "Concussion protocol compliance flagged — athlete cleared for non-contact but was seen in contact drill",
    timestamp: "1 day ago",
    fullContext: "Mateo Rossi was observed participating in a contact drill during yesterday's afternoon session despite being on concussion protocol (day 5, non-contact only). The issue was immediately flagged and the athlete was removed from the drill. Medical staff confirmed no adverse symptoms. Protocol compliance has been reinforced with coaching staff.",
    conflictingData: {
      sourceA: { label: "Concussion Protocol", value: "Non-contact only (Day 5)", source: "Team Physician (Feb 20)" },
      sourceB: { label: "Training Log", value: "Contact drill participation", source: "Coaching Staff (Feb 22, 3:30 PM)" },
    },
    suggestedActions: ["Resolved — athlete removed from drill", "Protocol reinforced with staff"],
  },
]

export const recentDecisions: DecisionEntry[] = [
  {
    id: "d1", athleteId: "1", athleteName: "Marcus Rivera", avatar: "MR", avatarUrl: "/avatars/marcus-rivera.jpg", position: "FW",
    decisionType: "Readiness", outcome: "Cleared — Full Training", date: "2026-02-22",
    owner: owners[0], confidence: 94, conflictsCount: 0, outcomeTracking: "Successful Return",
    rationale: "All biomarkers within range. GPS load and wellness scores trending positively over 7-day window. No medical flags. Athlete has been symptom-free for 14 consecutive days with progressive load increases well tolerated.",
    keyFactors: ["All biomarkers in range", "Positive 7-day trend", "No medical flags"],
    tradeOffs: "None identified — all data sources align on full clearance.",
    dissentingViews: "None.",
    dataPoints: ["Subjective: 8/10", "Load: Optimal", "Medical: Cleared", "ACWR: 1.05"],
    linkedOutcome: "Athlete completed full training session without incident. Match day performance metrics within expected range.",
  },
  {
    id: "d2", athleteId: "5", athleteName: "Kai Tanaka", avatar: "KT", avatarUrl: "/avatars/kai-tanaka.jpg", position: "DF",
    decisionType: "Return-to-Play", outcome: "Restricted — Modified Load", date: "2026-02-21",
    owner: owners[0], confidence: 61, conflictsCount: 1, outcomeTracking: "Pending",
    rationale: "Hamstring strain recovery on track but not yet meeting return-to-play velocity thresholds. Restrict to 70% intensity. Re-evaluate after 48-hour window with updated GPS and subjective data.",
    keyFactors: ["Rehab progress at 72%", "Velocity threshold not met", "Subjective score declining"],
    tradeOffs: "Restricting load delays match readiness but reduces re-injury risk. Coach preference is to accelerate timeline for upcoming fixture.",
    dissentingViews: "Head Coach suggested full training based on athlete's verbal readiness. Medical team disagreed citing incomplete velocity testing.",
    dataPoints: ["Rehab: 72%", "Subjective: 5/10", "Load: Elevated", "Sprint Velocity: 85% of baseline"],
    linkedOutcome: null,
  },
  {
    id: "d3", athleteId: "9", athleteName: "Noah Williams", avatar: "NW", avatarUrl: "/avatars/noah-williams.jpg", position: "FW",
    decisionType: "Return-to-Play", outcome: "Unavailable — Rehab Only", date: "2026-02-20",
    owner: owners[0], confidence: 12, conflictsCount: 2, outcomeTracking: "Pending",
    rationale: "ACL reconstruction recovery progressing but significant deficit in proprioception testing. Pool and gym work only. Weekly reassessment required with orthopedic sign-off before any field progression.",
    keyFactors: ["ACL reconstruction (week 8)", "Proprioception deficit", "Medical restriction active"],
    tradeOffs: "Extended rehab-only period delays return timeline but is medically necessary. Rushing progression risks graft failure.",
    dissentingViews: "Athlete expressed frustration with pace. Rehab lead supports current conservative approach.",
    dataPoints: ["Rehab: 35%", "Subjective: 3/10", "Medical: Restricted", "Proprioception: 60% of baseline"],
    linkedOutcome: null,
  },
  {
    id: "d4", athleteId: "12", athleteName: "Mateo Rossi", avatar: "MRo", avatarUrl: "/avatars/mateo-rossi.jpg", position: "FW",
    decisionType: "Load Modification", outcome: "Restricted — Non-Contact", date: "2026-02-20",
    owner: owners[2], confidence: 55, conflictsCount: 1, outcomeTracking: "Successful Return",
    rationale: "Concussion protocol day 5. Symptom-free at rest but reports headache with exertion above 75% MHR. Non-contact training only with heart rate monitoring. Step-down if symptoms recur.",
    keyFactors: ["Concussion protocol (day 5)", "Exertional headache at 75% MHR", "Symptom-free at rest"],
    tradeOffs: "Non-contact restriction prevents match readiness but follows concussion protocol guidelines. Athlete may miss next fixture.",
    dissentingViews: "Coaching staff noted athlete 'looks fine' visually but agreed to follow protocol.",
    dataPoints: ["Rehab: 58%", "Subjective: 6/10", "Medical: Caution", "HR Threshold: 75% MHR"],
    linkedOutcome: "Athlete progressed through protocol. Cleared for full contact on Feb 24 after symptom-free exertion test.",
  },
  {
    id: "d5", athleteId: "17", athleteName: "Sami Al-Rashid", avatar: "SA", avatarUrl: "/avatars/sami-al-rashid.jpg", position: "DF",
    decisionType: "Return-to-Play", outcome: "Restricted — Modified Load", date: "2026-02-19",
    owner: owners[0], confidence: 64, conflictsCount: 0, outcomeTracking: "Pending",
    rationale: "Ankle sprain recovery. Cleared for straight-line running. No change of direction or contact until next assessment. Force plate testing shows 15% bilateral deficit remaining.",
    keyFactors: ["Ankle sprain recovery", "Straight-line running cleared", "Bilateral force deficit"],
    tradeOffs: "Restricting change of direction delays tactical integration. Progressing too fast risks ankle instability.",
    dissentingViews: "None — all staff agree on conservative approach given bilateral deficit.",
    dataPoints: ["Rehab: 80%", "Subjective: 5/10", "Load: Elevated", "Force Plate: 85% bilateral"],
    linkedOutcome: null,
  },
  {
    id: "d6", athleteId: "4", athleteName: "Andre Silva", avatar: "AS", avatarUrl: "/avatars/andre-silva.jpg", position: "MF",
    decisionType: "Readiness", outcome: "Cleared — Full Training", date: "2026-02-18",
    owner: owners[2], confidence: 88, conflictsCount: 0, outcomeTracking: "Successful Return",
    rationale: "Routine readiness assessment. All indicators green. Load management has been excellent with ACWR at 1.05. Subjective wellness consistently above 7/10. No medical concerns.",
    keyFactors: ["ACWR at 1.05", "Subjective consistently 7+", "No medical concerns"],
    tradeOffs: "None identified.",
    dissentingViews: "None.",
    dataPoints: ["Subjective: 7/10", "Load: Optimal", "Medical: Cleared", "ACWR: 1.05"],
    linkedOutcome: "Full participation in training and match. No issues reported.",
  },
  {
    id: "d7", athleteId: "20", athleteName: "Hugo Moreau", avatar: "HM", avatarUrl: "/avatars/hugo-moreau.jpg", position: "FW",
    decisionType: "Load Modification", outcome: "Restricted — Modified Load", date: "2026-02-17",
    owner: owners[2], confidence: 58, conflictsCount: 1, outcomeTracking: "Re-injury",
    rationale: "Quad tightness reported post-match. Reduced to 60% training load for 48 hours. Ice and compression protocol prescribed. Re-evaluate before next session.",
    keyFactors: ["Post-match quad tightness", "Precautionary load reduction", "48-hour monitoring window"],
    tradeOffs: "Reducing load removes athlete from full tactical preparation. Risk of progression to strain if ignored.",
    dissentingViews: "Athlete downplayed discomfort but agreed to modified load after medical consultation.",
    dataPoints: ["Subjective: 6/10", "Load: Elevated", "Medical: Caution", "Muscle screening: Tight"],
    linkedOutcome: "Athlete experienced quad strain during modified session on Feb 19. Moved to rehab program.",
  },
  {
    id: "d8", athleteId: "22", athleteName: "Lucas Petrov", avatar: "LPe", avatarUrl: "/avatars/lucas-petrov.jpg", position: "DF",
    decisionType: "Return-to-Play", outcome: "Unavailable — Medical Hold", date: "2026-02-16",
    owner: owners[3], confidence: 8, conflictsCount: 0, outcomeTracking: "Pending",
    rationale: "Post-surgical recovery (knee). Too early for any field activity. Continue gym and pool rehabilitation only. Monthly orthopedic review scheduled.",
    keyFactors: ["Post-surgical recovery", "Rehab progress stalled at 20%", "Subjective score 2/10"],
    tradeOffs: "Extended medical hold is necessary. No alternative approach available until orthopedic reassessment.",
    dissentingViews: "None — all parties agree on current restrictions.",
    dataPoints: ["Rehab: 20%", "Subjective: 2/10", "Medical: Restricted", "Post-surgical week 6"],
    linkedOutcome: null,
  },
]

export const decisionBriefs: DecisionBrief[] = [
  {
    id: "b1", athleteId: "3", athleteName: "Liam Patterson", position: "MF",
    generatedAt: "2026-02-23T08:30:00Z", status: "pending-review",
    recommendation: "Restricted — Modified Load", confidence: 42,
    summary: "Mixed signals across data sources. Subjective wellness trending up (6/10) but objective load tolerance metrics declining. Recommend modified training until signal alignment.",
    riskFactors: ["Conflicting subjective vs objective data", "Elevated acute:chronic workload ratio (1.4)", "Previous hamstring injury (6 weeks ago)"],
    supportingData: [
      { label: "Subjective Score", value: "6/10", trend: "up" },
      { label: "Acute:Chronic Ratio", value: "1.4", trend: "up" },
      { label: "Sleep Quality", value: "72%", trend: "down" },
      { label: "HRV", value: "58ms", trend: "stable" },
    ],
    statusSummary: {
      medical: { status: "Conditional — Non-Contact", source: "Team Physician — Dr. Santos", confidence: 65 },
      load: { status: "Elevated (ACWR 1.42)", source: "Catapult GPS", confidence: 82 },
      subjective: { status: "6/10 (trending up)", source: "Athlete Self-Report", confidence: 70 },
      rehab: { status: "N/A — not in program", source: "—", confidence: 100 },
    },
    contextCompleteness: 72,
    conflicts: [
      {
        id: "bc1", description: "Subjective wellness score (8/10) conflicts with declining load tolerance (ACWR 1.42)",
        sourceA: { label: "Subjective Wellness", value: "6/10 — trending up", timestamp: "Feb 23, 2026 06:15 AM" },
        sourceB: { label: "Acute:Chronic Ratio", value: "1.42 — trending up (danger zone)", timestamp: "Feb 23, 2026 07:30 AM" },
        severity: "High",
      },
      {
        id: "bc2", description: "Sleep quality declining while athlete reports feeling 'ready for full training'",
        sourceA: { label: "Sleep Quality", value: "72% — trending down", timestamp: "Feb 23, 2026 06:15 AM" },
        sourceB: { label: "Self-Report Comment", value: "'Feeling good, ready to go'", timestamp: "Feb 23, 2026 06:15 AM" },
        severity: "Moderate",
      },
    ],
    uncertaintyFlags: [
      { id: "bu1", description: "Coach behavioral observation: not submitted (last: 5 days ago)", detail: "Coach observations provide critical context for behavioral cues that may not appear in quantitative data. Without this input, the system cannot account for visual assessment of movement quality or effort levels." },
      { id: "bu2", description: "Medical note confidence: LOW — note is ambiguous regarding contact readiness", detail: "The latest medical note uses hedging language ('cautiously optimistic') without specifying concrete thresholds for contact clearance. This reduces confidence in the medical clearance signal." },
    ],
    reasoningPath: "Based on the available data, the athlete presents conflicting signals across subjective wellness and objective load metrics. Medical clearance is conditionally positive but uses hedging language ('cautiously optimistic'). Rehab is not applicable. The primary concern is the elevated ACWR (1.42) suggesting incomplete load adaptation despite subjective readiness (6/10, trending up). Sleep quality decline (72%, down from 85% over 7 days) further supports caution. The previous hamstring injury (6 weeks ago) elevates soft-tissue re-injury risk under high load. Recommendation: restrict to modified load until ACWR normalizes below 1.3 and sleep quality stabilizes above 80%.",
    recommendedOwner: { name: "Dr. Sarah Chen", role: "Head of Sports Medicine", rationale: "Conflicting medical and load signals require senior medical judgment. Dr. Chen has historical context on this athlete's hamstring injury and recovery trajectory." },
    escalation: { path: "Dr. Chen → Dr. Rivera (Head of Medical) → Technical Director", deadline: "Feb 23, 2026 6:00 PM", window: "4 hours" },
    keyFactorOptions: ["Load tolerance concern", "Positive medical clearance", "Subjective readiness", "Sleep quality decline", "Previous injury history", "ACWR elevated"],
    rationale: null,
  },
  {
    id: "b2", athleteId: "8", athleteName: "Tomas Herrera", position: "MF",
    generatedAt: "2026-02-23T07:45:00Z", status: "pending-review",
    recommendation: "Unavailable — Medical Hold", confidence: 38,
    summary: "Coach override conflict detected. Medical team has flagged caution status but coaching staff attempted to mark athlete as available. Subjective score of 5/10 and elevated load suggest caution.",
    riskFactors: ["Coach-medical staff conflict", "Subjective score below threshold", "GPS load 130% of target"],
    supportingData: [
      { label: "Subjective Score", value: "5/10", trend: "down" },
      { label: "GPS Load", value: "130%", trend: "up" },
      { label: "Medical Status", value: "Caution", trend: "stable" },
      { label: "Training Days Missed", value: "3", trend: "up" },
    ],
    statusSummary: {
      medical: { status: "Caution — Pending Review", source: "Team Physician — Dr. Santos", confidence: 55 },
      load: { status: "Overloaded (130% target)", source: "Catapult GPS", confidence: 88 },
      subjective: { status: "5/10 (declining)", source: "Athlete Self-Report", confidence: 60 },
      rehab: { status: "N/A — not in program", source: "—", confidence: 100 },
    },
    contextCompleteness: 68,
    conflicts: [
      {
        id: "bc3", description: "Coach override: athlete marked available by coaching staff despite medical caution status",
        sourceA: { label: "Medical Status", value: "Caution — Pending Review", timestamp: "Feb 23, 2026 06:00 AM" },
        sourceB: { label: "Coach Override", value: "Marked as Available", timestamp: "Feb 23, 2026 07:15 AM" },
        severity: "Critical",
      },
    ],
    uncertaintyFlags: [
      { id: "bu3", description: "Coach rationale for override: not provided", detail: "The coaching staff overrode the medical status without documenting their reasoning. This creates an accountability gap in the decision chain." },
    ],
    reasoningPath: "A critical governance conflict has been detected. The medical team placed this athlete on caution status citing elevated load (130% of target) and declining subjective wellness (5/10). However, coaching staff subsequently overrode this status to mark the athlete as available without providing documented rationale. GPS data confirms the athlete has exceeded target load thresholds across the last 3 sessions. Subjective score has declined from 7/10 to 5/10 over 5 days. The combination of staff conflict, objective overload data, and subjective decline strongly supports a medical hold until the conflict is formally resolved through the escalation pathway.",
    recommendedOwner: { name: "James Wright", role: "Head Coach", rationale: "As the override originated from coaching staff, the Head Coach must formally review and either withdraw or justify the override with documented rationale before the medical hold can be reconsidered." },
    escalation: { path: "James Wright → Dr. Chen (Sports Medicine) → Technical Director", deadline: "Feb 23, 2026 4:00 PM", window: "2 hours" },
    keyFactorOptions: ["Coach-medical conflict", "Subjective decline", "GPS overload", "Missing coach rationale", "Training days missed"],
    rationale: null,
  },
  {
    id: "b3", athleteId: "14", athleteName: "Finn McCarthy", position: "MF",
    generatedAt: "2026-02-23T06:15:00Z", status: "pending-review",
    recommendation: "Restricted — Modified Load", confidence: 29,
    summary: "Significant overload indicators present. GPS data shows sustained overtraining with declining subjective wellness. Immediate load reduction recommended pending full assessment.",
    riskFactors: ["Overload pattern detected", "Subjective decline (7 to 4 over 5 days)", "No rest day in 12-day period"],
    supportingData: [
      { label: "Subjective Score", value: "4/10", trend: "down" },
      { label: "Weekly Load", value: "2,800 AU", trend: "up" },
      { label: "Recovery Score", value: "45%", trend: "down" },
      { label: "Days Since Rest", value: "12", trend: "up" },
    ],
    statusSummary: {
      medical: { status: "Caution — Fatigue Flags", source: "Team Physician — Dr. Santos", confidence: 60 },
      load: { status: "Critical (2,800 AU weekly)", source: "Catapult GPS", confidence: 92 },
      subjective: { status: "4/10 (sharp decline)", source: "Athlete Self-Report", confidence: 75 },
      rehab: { status: "N/A — not in program", source: "—", confidence: 100 },
    },
    contextCompleteness: 85,
    conflicts: [
      {
        id: "bc4", description: "Training schedule shows no rest day planned while all load indicators are in danger zone",
        sourceA: { label: "Weekly Load", value: "2,800 AU — critical threshold", timestamp: "Feb 23, 2026 05:45 AM" },
        sourceB: { label: "Training Schedule", value: "Full session planned today (day 13)", timestamp: "Feb 23, 2026 06:00 AM" },
        severity: "High",
      },
    ],
    uncertaintyFlags: [
      { id: "bu4", description: "Recovery protocol compliance: unknown — no check-in logged", detail: "The athlete was prescribed a recovery protocol 3 days ago but no compliance check-in has been logged. It is unknown whether the athlete has followed the prescribed recovery measures." },
    ],
    reasoningPath: "This athlete presents a clear overload pattern with converging negative indicators. GPS load data shows sustained high-volume training (2,800 AU weekly, well above the 2,200 AU threshold) with no rest day in 12 consecutive days. Subjective wellness has declined sharply from 7/10 to 4/10 over the past 5 days, and recovery scores have dropped to 45%. The medical team has flagged fatigue concerns. Despite these indicators, the training schedule shows another full session planned for today. Immediate load reduction is strongly recommended to prevent injury. The athlete should be restricted to recovery-only activities until subjective scores return above 6/10 and weekly load drops below 2,200 AU.",
    recommendedOwner: { name: "Lisa Park", role: "Rehab Lead", rationale: "While not in formal rehab, this athlete requires a structured load management plan. Lisa Park can design an appropriate de-load protocol and monitor recovery metrics." },
    escalation: { path: "Lisa Park → Mark Torres (Performance Director) → Head Coach", deadline: "Feb 23, 2026 12:00 PM", window: "6 hours" },
    keyFactorOptions: ["Overload pattern", "Subjective decline", "No rest days", "Recovery score low", "Fatigue flags", "High weekly load"],
    rationale: null,
  },
  {
    id: "b4", athleteId: "25", athleteName: "Rafael Santos", position: "DF",
    generatedAt: "2026-02-22T14:00:00Z", status: "draft",
    recommendation: "Unavailable — Medical Hold", confidence: 15,
    summary: "Insufficient data to make a confident recommendation. No subjective data submitted, load data absent, and medical records pending intake review. Recommend holding until baseline assessment is complete.",
    riskFactors: ["No baseline data available", "New transfer — no historical comparison", "Medical intake incomplete"],
    supportingData: [
      { label: "Subjective Score", value: "N/A", trend: "stable" },
      { label: "Load Data", value: "N/A", trend: "stable" },
      { label: "Medical", value: "Pending", trend: "stable" },
      { label: "Days on Roster", value: "2", trend: "up" },
    ],
    statusSummary: {
      medical: { status: "Pending — No Assessment", source: "—", confidence: 0 },
      load: { status: "No Data", source: "—", confidence: 0 },
      subjective: { status: "No Data", source: "—", confidence: 0 },
      rehab: { status: "Unknown", source: "—", confidence: 0 },
    },
    contextCompleteness: 8,
    conflicts: [],
    uncertaintyFlags: [
      { id: "bu5", description: "Missing: Medical intake assessment — never submitted", detail: "No medical assessment has been conducted. The athlete cannot be cleared for any activity until a baseline medical evaluation is completed." },
      { id: "bu6", description: "Missing: Baseline load data — no GPS sessions recorded", detail: "Without historical load data, the system cannot calculate acute:chronic ratios or establish training load baselines." },
      { id: "bu7", description: "Missing: Subjective baseline — no self-reports submitted", detail: "The athlete has not submitted any subjective wellness reports. Baseline wellness scores are required for comparison." },
    ],
    reasoningPath: "This athlete is a new transfer (2 days on roster) with no historical data in the system. Medical intake assessment has not been completed. No GPS load data or subjective self-reports have been submitted. Without any baseline data, it is impossible to generate a meaningful risk assessment. The athlete must be held from all team activities until: (1) medical intake is completed, (2) baseline load testing is performed, and (3) at least 3 days of subjective reports are logged. Confidence is extremely low (15%) due to total absence of data sources.",
    recommendedOwner: { name: "Dr. Sarah Chen", role: "Head of Sports Medicine", rationale: "New transfers require medical onboarding. Dr. Chen should coordinate the intake assessment and establish the baseline data collection timeline." },
    escalation: { path: "Dr. Chen → Operations Manager → Technical Director", deadline: "Feb 24, 2026 10:00 AM", window: "24 hours" },
    keyFactorOptions: ["No baseline data", "New transfer", "Medical intake pending"],
    rationale: null,
  },
]

// --- Athlete Detail Data ---

function generateAthleteDetail(athlete: Athlete): AthleteDetail {
  const athleteId = athlete.id
  const whoop = athlete.whoop
  const isRehab = athlete.rehabProgress !== null
  const isPending = athlete.status === "Pending"
  const isUnavailable = athlete.status === "Unavailable"

  const medicalConfidence: "High" | "Medium" | "Low" = athlete.medical === "cleared" ? "High" : athlete.medical === "caution" ? "Medium" : athlete.medical === "no-data" ? "Low" : "Low"
  const loadConfidence: "High" | "Medium" | "Low" = athlete.load === "Optimal" ? "High" : athlete.load === "Elevated" ? "Medium" : athlete.load === "No Data" ? "Low" : "Low"
  const subConfidence: "High" | "Medium" | "Low" = athlete.subjective !== null ? (athlete.subjective >= 7 ? "High" : "Medium") : "Low"

  const syncedLabel = athlete.dataFreshness?.domains?.subjective?.lastUpdated ?? "Updated recently"
  const medFreshness = athlete.medical === "no-data" ? "No data" : syncedLabel
  const loadFreshness = athlete.load === "No Data" ? "No data" : syncedLabel
  const subFreshness = athlete.subjective !== null ? syncedLabel : "No data"

  const strain = whoop?.strain ?? null
  const recovery = whoop?.recoveryScore ?? null
  const sleepPerf = whoop?.sleepPerformancePercentage ?? null

  const conflicts: AthleteDetail["conflicts"] = []
  const uncertaintyFlags: AthleteDetail["uncertaintyFlags"] = []

  if (isPending && athlete.medical === "caution") {
    conflicts.push({
      id: `conflict-${athleteId}-1`,
      description: "WHOOP recovery looks moderate while strain is elevated — readiness signals conflict",
      sourceA: {
        label: "WHOOP Recovery",
        value: recovery != null ? `${recovery}%` : `${athlete.subjective}/10`,
        source: "WHOOP Recovery",
      },
      sourceB: {
        label: "WHOOP Strain",
        value: strain != null ? `${strain}` : athlete.load,
        source: "WHOOP Cycle",
      },
    })
  }
  if (isUnavailable) {
    conflicts.push({
      id: `conflict-${athleteId}-2`,
      description: "Medical clearance expired while athlete attempted modified training",
      sourceA: { label: "Medical Status", value: "Restricted / Expired", source: "Team Physician" },
      sourceB: { label: "Training Log", value: "Modified session attended", source: "Coaching Staff" },
    })
  }
  if (athlete.medical === "no-data") {
    uncertaintyFlags.push({ id: `uf-${athleteId}-1`, label: "Missing: Medical intake assessment", lastSubmitted: "Never" })
    uncertaintyFlags.push({ id: `uf-${athleteId}-2`, label: "Missing: Baseline load data", lastSubmitted: "Never" })
  }
  if (isPending && athlete.subjective !== null && athlete.subjective <= 5) {
    uncertaintyFlags.push({ id: `uf-${athleteId}-3`, label: "Missing: Coach behavioral observation", lastSubmitted: "5 days ago" })
  }

  const baseMedNotes = [
    { id: `mn-${athleteId}-1`, date: "2026-02-23", author: "Dr. Santos", text: athlete.medical === "cleared" ? "Full clearance confirmed. No restrictions. All screening tests passed." : athlete.medical === "caution" ? "Cautiously optimistic about progress. Cleared for non-contact drills. Re-evaluate in 48h." : athlete.medical === "restricted" ? "Significant restrictions remain. Pool and gym work only until further notice. MRI follow-up scheduled." : "No medical data available. Awaiting initial assessment.", tags: athlete.medical === "cleared" ? ["cleared", "full contact"] : athlete.medical === "caution" ? ["cautiously optimistic", "cleared for non-contact"] : athlete.medical === "restricted" ? ["restricted", "MRI pending"] : ["pending assessment"], source: "Team Physician — Dr. Santos" },
    { id: `mn-${athleteId}-2`, date: "2026-02-20", author: "Dr. Chen", text: "Routine screening complete. Cardiac and musculoskeletal within norms. Minor tightness noted in right hamstring — monitoring.", tags: ["routine screening", "monitoring"], source: "Head of Sports Medicine — Dr. Chen" },
    { id: `mn-${athleteId}-3`, date: "2026-02-17", author: "Dr. Santos", text: "Pre-match medical clearance. All vitals normal. No adverse reports from previous session.", tags: ["pre-match clearance"], source: "Team Physician — Dr. Santos" },
  ]

  const baseSessions: AthleteDetail["loadData"]["sessions"] = [
    {
      date: new Date().toISOString().slice(0, 10),
      type: "WHOOP Cycle",
      duration: "24h cycle",
      rpe: athlete.subjective ?? 5,
      load: Math.round((strain ?? 8) * 80),
      source: "WHOOP",
    },
    {
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      type: "WHOOP Cycle",
      duration: "24h cycle",
      rpe: Math.max(1, (athlete.subjective ?? 5) - 1),
      load: Math.round(((strain ?? 8) * 0.9) * 80),
      source: "WHOOP",
    },
  ]

  const baseDailyLoad: AthleteDetail["loadData"]["dailyLoad"] = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - i * 86400000)
    const acute = Math.round(((strain ?? 8) * 70) + Math.floor(Math.random() * 80))
    const chronic = Math.round(((strain ?? 8) * 65) + 40)
    return { date: d.toISOString().slice(0, 10), acute, chronic, ratio: +(acute / Math.max(chronic, 1)).toFixed(2) }
  }).reverse()

  const baseSubjective: AthleteDetail["subjectiveData"]["daily"] = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - i * 86400000)
    const base = athlete.subjective ?? 5
    const sleepBase = sleepPerf != null ? Math.round(sleepPerf / 10) : base
    const jitter = (v: number) => Math.max(1, Math.min(10, v + Math.floor(Math.random() * 3) - 1))
    return {
      date: d.toISOString().slice(0, 10),
      sleep: jitter(sleepBase),
      fatigue: jitter(11 - base),
      mood: jitter(base),
      stress: jitter(11 - base),
      soreness: jitter(11 - base),
      overall: jitter(base),
    }
  }).reverse()

  const rehabData: AthleteDetail["rehabData"] = isRehab ? {
    currentPhase: athlete.rehabProgress! >= 75 ? "Phase 3" : athlete.rehabProgress! >= 50 ? "Phase 2" : "Phase 1",
    milestones: [
      { id: "rm1", label: "Pain-free range of motion", completed: true, date: "2026-02-05" },
      { id: "rm2", label: "Single-leg balance 30s", completed: true, date: "2026-02-09" },
      { id: "rm3", label: "Straight-line jogging", completed: athlete.rehabProgress! >= 50, date: athlete.rehabProgress! >= 50 ? "2026-02-14" : null },
      { id: "rm4", label: "Change of direction at 70%", completed: athlete.rehabProgress! >= 65, date: athlete.rehabProgress! >= 65 ? "2026-02-18" : null },
      { id: "rm5", label: "Full-speed sprint test", completed: athlete.rehabProgress! >= 80, date: athlete.rehabProgress! >= 80 ? "2026-02-21" : null },
      { id: "rm6", label: "Contact training clearance", completed: false, date: null },
      { id: "rm7", label: "Match fitness assessment", completed: false, date: null },
    ],
    notes: [
      { id: "rn1", date: "2026-02-22", author: "K. Johnson", text: "Good session today. Athlete reporting zero pain on lateral movements. Cleared to progress to next milestone." },
      { id: "rn2", date: "2026-02-19", author: "K. Johnson", text: "Slight discomfort on deceleration drills. Reduced intensity for remainder of session. Will reassess tomorrow." },
      { id: "rn3", date: "2026-02-16", author: "K. Johnson", text: "Achieved straight-line jogging milestone. Movement quality excellent. Ready for change-of-direction progression." },
    ],
  } : null

  const athleteDecisions = recentDecisions.filter(d => d.athleteId === athleteId)

  return {
    athleteId,
    medicalClearance: {
      status: athlete.medical === "cleared" ? "Full Clearance" : athlete.medical === "caution" ? "Conditional — Non-Contact" : athlete.medical === "restricted" ? "Restricted" : "Pending Assessment",
      lastUpdated: medFreshness.includes("No") ? "N/A" : "Feb 23, 2026 10:30 AM",
      source: "Team Physician — Dr. Santos",
      confidence: medicalConfidence,
      freshness: medFreshness,
    },
    loadSummary: {
      acuteChronicRatio:
        strain != null
          ? +(strain / 10).toFixed(2)
          : athlete.load === "Optimal"
            ? 1.05
            : athlete.load === "Elevated"
              ? 1.38
              : athlete.load === "No Data"
                ? 0
                : 1.72,
      trend: athlete.load === "Optimal" ? "stable" : athlete.load === "Elevated" ? "up" : "stable",
      source: whoop ? "WHOOP Strain / Cycle" : "Catapult GPS",
      confidence: loadConfidence,
      freshness: loadFreshness,
    },
    subjectiveSummary: {
      rpe: athlete.subjective ?? 0,
      wellnessScore: recovery ?? (athlete.subjective !== null ? Math.round(athlete.subjective * 10.5) : 0),
      sleep: sleepPerf != null ? Math.round(sleepPerf / 10) : athlete.subjective !== null ? Math.max(3, athlete.subjective - 1) : 0,
      fatigue: athlete.subjective !== null ? Math.max(2, 10 - athlete.subjective) : 0,
      mood: athlete.subjective ?? 0,
      source: whoop ? "WHOOP Recovery / Sleep" : "Athlete Self-Report",
      confidence: subConfidence,
      freshness: subFreshness,
    },
    rehabSummary: isRehab ? {
      phase: athlete.rehabProgress! >= 75 ? "Phase 3" : athlete.rehabProgress! >= 50 ? "Phase 2" : "Phase 1",
      percentComplete: athlete.rehabProgress!,
      nextMilestone: athlete.rehabProgress! >= 80 ? "Contact training clearance" : athlete.rehabProgress! >= 65 ? "Full-speed sprint test" : athlete.rehabProgress! >= 50 ? "Change of direction at 70%" : "Straight-line jogging",
      source: "Rehab Lead — K. Johnson",
      confidence: athlete.rehabProgress! >= 60 ? "Medium" : "Low",
      freshness: "Updated 6h ago",
    } : null,
    conflicts,
    uncertaintyFlags,
    escalation: {
      deadline: "Feb 23, 2026",
      countdown: isPending ? "Due in 4h" : isUnavailable ? "Due in 2h" : "No deadline",
      escalatesTo: "Dr. Rivera",
      escalatesToRole: "Head of Medical",
      deadlineTime: isPending || isUnavailable ? "6:00 PM" : "N/A",
    },
    medicalNotes: whoop
      ? [
          {
            id: `mn-${athleteId}-whoop`,
            date: new Date().toISOString().slice(0, 10),
            author: "WHOOP Sync",
            text: `Latest WHOOP recovery ${recovery ?? "—"}%, strain ${strain ?? "—"}, sleep performance ${sleepPerf ?? "—"}%, RHR ${whoop.restingHeartRate ?? "—"} bpm, HRV ${whoop.hrvRmssdMilli ?? "—"} ms.`,
            tags: ["whoop", "recovery", "strain"],
            source: athlete.dataSource === "WHOOP_LIVE" ? "WHOOP Live" : "WHOOP Dummy",
          },
          ...baseMedNotes.slice(0, 2),
        ]
      : baseMedNotes,
    loadData: { sessions: baseSessions, dailyLoad: baseDailyLoad },
    subjectiveData: {
      daily: baseSubjective,
      latestComment:
        whoop
          ? `WHOOP: recovery ${recovery ?? "—"}% · sleep ${sleepPerf ?? "—"}% · consistency ${whoop.sleepConsistencyPercentage ?? "—"}%.`
          : athlete.subjective !== null && athlete.subjective <= 5
            ? "Feeling a bit off today. Legs are heavy and sleep was poor last night."
            : athlete.subjective !== null
              ? "Feeling good overall. Sleep was solid. Ready for full training."
              : "",
    },
    rehabData,
    decisionHistory: athleteDecisions,
  }
}

export function getAthleteDetail(athleteOrId: Athlete | string): AthleteDetail {
  if (typeof athleteOrId === "string") {
    const athlete = athletes.find((a) => a.id === athleteOrId)
    if (!athlete) {
      // Fallback shell for API athletes if only an id is passed
      return generateAthleteDetail({
        id: athleteOrId,
        name: "Athlete",
        position: "Unknown",
        positionAbbr: "—",
        avatar: "?",
        status: "Pending",
        medical: "no-data",
        load: "No Data",
        subjective: null,
        rehabProgress: null,
        dataFreshness: {
          status: "missing",
          staleCount: 0,
          domains: {
            gps: { lastUpdated: "No data", isStale: false, isMissing: true },
            rehab: { lastUpdated: "No data", isStale: false, isMissing: true },
            medical: { lastUpdated: "No data", isStale: false, isMissing: true },
            subjective: { lastUpdated: "No data", isStale: false, isMissing: true },
          },
        },
        owner: { name: "WHOOP Sync", avatar: "WH", role: "WHOOP Dummy" },
      })
    }
    return generateAthleteDetail(athlete)
  }
  return generateAthleteDetail(athleteOrId)
}

export function getStatusCounts() {
  const available = athletes.filter(a => a.status === "Available").length
  const modified = athletes.filter(a => a.status === "Modified").length
  const unavailable = athletes.filter(a => a.status === "Unavailable").length
  const pending = athletes.filter(a => a.status === "Pending").length
  return { total: athletes.length, available, modified, unavailable, pending }
}

// --- Settings Data ---

export const escalationRules: EscalationRule[] = [
  { id: "er1", role: "Team Physician", deadlineHours: 4, escalationRecipient: "Head of Sports Medicine", autoEscalate: true },
  { id: "er2", role: "Head of Sports Medicine", deadlineHours: 6, escalationRecipient: "Head of Medical", autoEscalate: true },
  { id: "er3", role: "Rehab Lead", deadlineHours: 8, escalationRecipient: "Performance Director", autoEscalate: false },
  { id: "er4", role: "Head Coach", deadlineHours: 4, escalationRecipient: "Technical Director", autoEscalate: true },
  { id: "er5", role: "Performance Director", deadlineHours: 12, escalationRecipient: "Technical Director", autoEscalate: false },
]

export const teamMembers: TeamMember[] = [
  { id: "tm1", name: "Dr. Sarah Chen", role: "Head of Sports Medicine", email: "s.chen@apexfc.com", avatar: "SC" },
  { id: "tm2", name: "Mark Torres", role: "Performance Director", email: "m.torres@apexfc.com", avatar: "MT" },
  { id: "tm3", name: "James Wright", role: "Head Coach", email: "j.wright@apexfc.com", avatar: "JW" },
  { id: "tm4", name: "Lisa Park", role: "Rehab Lead", email: "l.park@apexfc.com", avatar: "LP" },
  { id: "tm5", name: "Dr. Santos", role: "Team Physician", email: "d.santos@apexfc.com", avatar: "DS" },
  { id: "tm6", name: "K. Johnson", role: "Sports Science Lead", email: "k.johnson@apexfc.com", avatar: "KJ" },
  { id: "tm7", name: "Dr. Rivera", role: "Head Athletic Trainer", email: "d.rivera@apexfc.com", avatar: "DR" },
]

export const dataSources = [
  { id: "ds1", name: "GPS / Load — Catapult", status: "connected" as const, lastSync: "2 min ago" },
  { id: "ds2", name: "Medical — EMR", status: "connected" as const, lastSync: "15 min ago" },
  { id: "ds3", name: "Subjective — Internal", status: "connected" as const, lastSync: "3 hr ago" },
  { id: "ds4", name: "Rehab — Internal", status: "connected" as const, lastSync: "1 hr ago" },
  { id: "ds5", name: "Force Plate — Vald", status: "disconnected" as const, lastSync: "N/A" },
  { id: "ds6", name: "Sleep — Whoop", status: "error" as const, lastSync: "Auth expired 2 days ago" },
]
