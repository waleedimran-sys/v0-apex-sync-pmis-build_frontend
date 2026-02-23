import type { Athlete, AlertItem, DecisionEntry, DecisionBrief } from "./types"

const owners = [
  { name: "Dr. Sarah Chen", avatar: "SC" },
  { name: "Mark Torres", avatar: "MT" },
  { name: "James Wright", avatar: "JW" },
  { name: "Lisa Park", avatar: "LP" },
]

export const athletes: Athlete[] = [
  { id: "1", name: "Marcus Rivera", position: "Forward", positionAbbr: "FW", avatar: "MR", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 94, owner: owners[0] },
  { id: "2", name: "James Okafor", position: "Forward", positionAbbr: "FW", avatar: "JO", status: "Available", medical: "cleared", load: "Optimal", subjective: 9, rehabProgress: null, confidence: 97, owner: owners[1] },
  { id: "3", name: "Liam Patterson", position: "Midfielder", positionAbbr: "MF", avatar: "LP", status: "Pending", medical: "caution", load: "Elevated", subjective: 6, rehabProgress: null, confidence: 42, owner: owners[0] },
  { id: "4", name: "Andre Silva", position: "Midfielder", positionAbbr: "MF", avatar: "AS", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, confidence: 88, owner: owners[2] },
  { id: "5", name: "Kai Tanaka", position: "Defender", positionAbbr: "DF", avatar: "KT", status: "Modified", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: 72, confidence: 61, owner: owners[0] },
  { id: "6", name: "Dylan Murray", position: "Goalkeeper", positionAbbr: "GK", avatar: "DM", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 91, owner: owners[3] },
  { id: "7", name: "Erik Lindqvist", position: "Defender", positionAbbr: "DF", avatar: "EL", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, confidence: 89, owner: owners[1] },
  { id: "8", name: "Tomás Herrera", position: "Midfielder", positionAbbr: "MF", avatar: "TH", status: "Pending", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: null, confidence: 38, owner: owners[2] },
  { id: "9", name: "Noah Williams", position: "Forward", positionAbbr: "FW", avatar: "NW", status: "Unavailable", medical: "restricted", load: "Critical", subjective: 3, rehabProgress: 35, confidence: 12, owner: owners[0] },
  { id: "10", name: "Ryu Nakamura", position: "Midfielder", positionAbbr: "MF", avatar: "RN", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 93, owner: owners[3] },
  { id: "11", name: "Chris Bennett", position: "Defender", positionAbbr: "DF", avatar: "CB", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, confidence: 86, owner: owners[1] },
  { id: "12", name: "Mateo Rossi", position: "Forward", positionAbbr: "FW", avatar: "MRo", status: "Modified", medical: "caution", load: "Elevated", subjective: 6, rehabProgress: 58, confidence: 55, owner: owners[2] },
  { id: "13", name: "Oscar Johansson", position: "Defender", positionAbbr: "DF", avatar: "OJ", status: "Available", medical: "cleared", load: "Optimal", subjective: 9, rehabProgress: null, confidence: 95, owner: owners[0] },
  { id: "14", name: "Finn McCarthy", position: "Midfielder", positionAbbr: "MF", avatar: "FM", status: "Pending", medical: "caution", load: "Elevated", subjective: 4, rehabProgress: null, confidence: 29, owner: owners[3] },
  { id: "15", name: "Diego Vargas", position: "Forward", positionAbbr: "FW", avatar: "DV", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 90, owner: owners[1] },
  { id: "16", name: "Aiden Clarke", position: "Goalkeeper", positionAbbr: "GK", avatar: "AC", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, confidence: 87, owner: owners[2] },
  { id: "17", name: "Sami Al-Rashid", position: "Defender", positionAbbr: "DF", avatar: "SA", status: "Modified", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: 80, confidence: 64, owner: owners[0] },
  { id: "18", name: "Jack O'Brien", position: "Midfielder", positionAbbr: "MF", avatar: "JOB", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 92, owner: owners[3] },
  { id: "19", name: "Leo Andersson", position: "Defender", positionAbbr: "DF", avatar: "LA", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, confidence: 85, owner: owners[1] },
  { id: "20", name: "Hugo Moreau", position: "Forward", positionAbbr: "FW", avatar: "HM", status: "Modified", medical: "caution", load: "Elevated", subjective: 6, rehabProgress: 65, confidence: 58, owner: owners[2] },
  { id: "21", name: "Elias Brandt", position: "Midfielder", positionAbbr: "MF", avatar: "EB", status: "Available", medical: "cleared", load: "Optimal", subjective: 9, rehabProgress: null, confidence: 96, owner: owners[0] },
  { id: "22", name: "Lucas Petrov", position: "Defender", positionAbbr: "DF", avatar: "LPe", status: "Unavailable", medical: "restricted", load: "Critical", subjective: 2, rehabProgress: 20, confidence: 8, owner: owners[3] },
  { id: "23", name: "Zane Cooper", position: "Forward", positionAbbr: "FW", avatar: "ZC", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 91, owner: owners[1] },
  { id: "24", name: "Nico Fischer", position: "Midfielder", positionAbbr: "MF", avatar: "NF", status: "Available", medical: "cleared", load: "Optimal", subjective: 7, rehabProgress: null, confidence: 88, owner: owners[2] },
  { id: "25", name: "Rafael Santos", position: "Defender", positionAbbr: "DF", avatar: "RS", status: "Pending", medical: "no-data", load: "No Data", subjective: null, rehabProgress: null, confidence: 15, owner: owners[0] },
  { id: "26", name: "Will Thompson", position: "Goalkeeper", positionAbbr: "GK", avatar: "WT", status: "Available", medical: "cleared", load: "Optimal", subjective: 8, rehabProgress: null, confidence: 93, owner: owners[3] },
  { id: "27", name: "Dante Colombo", position: "Forward", positionAbbr: "FW", avatar: "DC", status: "Unavailable", medical: "restricted", load: "Critical", subjective: 3, rehabProgress: 45, confidence: 10, owner: owners[1] },
  { id: "28", name: "Miles Henderson", position: "Midfielder", positionAbbr: "MF", avatar: "MH", status: "Modified", medical: "caution", load: "Elevated", subjective: 5, rehabProgress: 70, confidence: 52, owner: owners[2] },
]

export const alerts: AlertItem[] = [
  { id: "a1", severity: "conflict", athleteName: "Liam Patterson", description: "Subjective wellness score trending up but load tolerance trending down — signals conflict in readiness indicators", timestamp: "12 min ago", athleteId: "3" },
  { id: "a2", severity: "escalation", athleteName: "Noah Williams", description: "Medical clearance expired 48h ago. Athlete attempted modified training without updated clearance. Requires immediate review.", timestamp: "34 min ago", athleteId: "9" },
  { id: "a3", severity: "conflict", athleteName: "Finn McCarthy", description: "GPS load data shows 130% of target volume while subjective score dropped to 4/10 — overload risk detected", timestamp: "1 hr ago", athleteId: "14" },
  { id: "a4", severity: "escalation", athleteName: "Lucas Petrov", description: "Rehab progress stalled at 20% for 14 consecutive days. Orthopedic reassessment recommended.", timestamp: "2 hr ago", athleteId: "22" },
  { id: "a5", severity: "conflict", athleteName: "Tomás Herrera", description: "Coach override detected — athlete marked available by coaching staff despite medical hold status", timestamp: "3 hr ago", athleteId: "8" },
]

export const recentDecisions: DecisionEntry[] = [
  { id: "d1", athleteId: "1", athleteName: "Marcus Rivera", outcome: "Cleared — Full Training", date: "2026-02-22", owner: owners[0], rationale: "All biomarkers within range. GPS load and wellness scores trending positively over 7-day window. No medical flags.", dataPoints: ["Subjective: 8/10", "Load: Optimal", "Medical: Cleared"] },
  { id: "d2", athleteId: "5", athleteName: "Kai Tanaka", outcome: "Restricted — Modified Load", date: "2026-02-21", owner: owners[0], rationale: "Hamstring strain recovery on track but not yet meeting return-to-play velocity thresholds. Restrict to 70% intensity.", dataPoints: ["Rehab: 72%", "Subjective: 5/10", "Load: Elevated"] },
  { id: "d3", athleteId: "9", athleteName: "Noah Williams", outcome: "Unavailable — Rehab Only", date: "2026-02-20", owner: owners[0], rationale: "ACL reconstruction recovery progressing but significant deficit in proprioception testing. Pool and gym work only.", dataPoints: ["Rehab: 35%", "Subjective: 3/10", "Medical: Restricted"] },
  { id: "d4", athleteId: "12", athleteName: "Mateo Rossi", outcome: "Restricted — Non-Contact", date: "2026-02-20", owner: owners[2], rationale: "Concussion protocol day 5. Symptom-free at rest but reports headache with exertion above 75% MHR.", dataPoints: ["Rehab: 58%", "Subjective: 6/10", "Medical: Caution"] },
  { id: "d5", athleteId: "17", athleteName: "Sami Al-Rashid", outcome: "Restricted — Modified Load", date: "2026-02-19", owner: owners[0], rationale: "Ankle sprain recovery. Cleared for straight-line running. No change of direction or contact until next assessment.", dataPoints: ["Rehab: 80%", "Subjective: 5/10", "Load: Elevated"] },
]

export const decisionBriefs: DecisionBrief[] = [
  {
    id: "b1", athleteId: "3", athleteName: "Liam Patterson", position: "MF",
    generatedAt: "2026-02-23T08:30:00Z", status: "draft",
    recommendation: "Restricted — Modified Load", confidence: 42,
    summary: "Mixed signals across data sources. Subjective wellness trending up (6/10) but objective load tolerance metrics declining. Recommend modified training until signal alignment.",
    riskFactors: ["Conflicting subjective vs objective data", "Elevated acute:chronic workload ratio (1.4)", "Previous hamstring injury (6 weeks ago)"],
    supportingData: [
      { label: "Subjective Score", value: "6/10", trend: "up" },
      { label: "Acute:Chronic Ratio", value: "1.4", trend: "up" },
      { label: "Sleep Quality", value: "72%", trend: "down" },
      { label: "HRV", value: "58ms", trend: "stable" },
    ]
  },
  {
    id: "b2", athleteId: "8", athleteName: "Tomás Herrera", position: "MF",
    generatedAt: "2026-02-23T07:45:00Z", status: "draft",
    recommendation: "Unavailable — Medical Hold", confidence: 38,
    summary: "Coach override conflict detected. Medical team has flagged caution status but coaching staff attempted to mark athlete as available. Subjective score of 5/10 and elevated load suggest caution.",
    riskFactors: ["Coach-medical staff conflict", "Subjective score below threshold", "GPS load 130% of target"],
    supportingData: [
      { label: "Subjective Score", value: "5/10", trend: "down" },
      { label: "GPS Load", value: "130%", trend: "up" },
      { label: "Medical Status", value: "Caution", trend: "stable" },
      { label: "Training Days Missed", value: "3", trend: "up" },
    ]
  },
  {
    id: "b3", athleteId: "14", athleteName: "Finn McCarthy", position: "MF",
    generatedAt: "2026-02-23T06:15:00Z", status: "reviewed",
    recommendation: "Restricted — Modified Load", confidence: 29,
    summary: "Significant overload indicators present. GPS data shows sustained overtraining with declining subjective wellness. Immediate load reduction recommended pending full assessment.",
    riskFactors: ["Overload pattern detected", "Subjective decline (7 to 4 over 5 days)", "No rest day in 12-day period"],
    supportingData: [
      { label: "Subjective Score", value: "4/10", trend: "down" },
      { label: "Weekly Load", value: "2,800 AU", trend: "up" },
      { label: "Recovery Score", value: "45%", trend: "down" },
      { label: "Days Since Rest", value: "12", trend: "up" },
    ]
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
    ]
  },
]

export function getStatusCounts() {
  const available = athletes.filter(a => a.status === "Available").length
  const modified = athletes.filter(a => a.status === "Modified").length
  const unavailable = athletes.filter(a => a.status === "Unavailable").length
  const pending = athletes.filter(a => a.status === "Pending").length
  return { total: athletes.length, available, modified, unavailable, pending }
}
