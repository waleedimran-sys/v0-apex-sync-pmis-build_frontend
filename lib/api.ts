// n8n Webhook endpoints
const WEBHOOKS = {
  generateBrief: "https://ktg.app.n8n.cloud/webhook/generate-brief",
  finalizeDecision: "https://ktg.app.n8n.cloud/webhook/finalize-decision",
  checkConflicts: "https://ktg.app.n8n.cloud/webhook/check-conflicts",
  captureData: "https://ktg.app.n8n.cloud/webhook/capture-data",
  getAthleteData: "https://ktg.app.n8n.cloud/webhook/get-athlete-data",
} as const

export interface GenerateBriefPayload {
  athleteId: string
  athleteName: string
  position: string
  requestedBy: string
  timestamp: string
}

export interface FinalizeDecisionPayload {
  briefId: string
  athleteId: string
  athleteName: string
  decision: string
  keyFactors: string[]
  tradeOffs: string
  dissentingViews: string
  submittedBy: string
  submittedAt: string
  confidence: number
}

export interface CheckConflictsPayload {
  athleteId: string
}

export interface CaptureDataPayload {
  athleteId: string
  dataType: "subjective" | "medical" | "load" | "rehab"
  data: Record<string, unknown>
  source: string
  timestamp: string
}

export interface GetAthleteDataPayload {
  athleteId: string
}

async function callWebhook<T>(url: string, payload: T): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}: ${response.statusText}` }
    }

    const data = await response.json().catch(() => ({}))
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function generateBrief(payload: GenerateBriefPayload) {
  return callWebhook(WEBHOOKS.generateBrief, payload)
}

export async function finalizeDecision(payload: FinalizeDecisionPayload) {
  return callWebhook(WEBHOOKS.finalizeDecision, payload)
}

export async function checkConflicts(payload: CheckConflictsPayload) {
  return callWebhook(WEBHOOKS.checkConflicts, payload)
}

export async function captureData(payload: CaptureDataPayload) {
  return callWebhook(WEBHOOKS.captureData, payload)
}

export async function getAthleteData(payload: GetAthleteDataPayload) {
  return callWebhook(WEBHOOKS.getAthleteData, payload)
}
