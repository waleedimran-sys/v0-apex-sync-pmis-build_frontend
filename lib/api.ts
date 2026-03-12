// P0 MVP n8n Webhook endpoints
const WEBHOOKS = {
  uploadCsv: "https://ktg.app.n8n.cloud/webhook/upload-csv",
  checkConflicts: "https://ktg.app.n8n.cloud/webhook/check-conflicts",
  captureDecision: "https://ktg.app.n8n.cloud/webhook/capture-decision",
  confirmDismissAlert: "https://ktg.app.n8n.cloud/webhook/confirm-dismiss-alert",
  getAthleteData: "https://ktg.app.n8n.cloud/webhook/get-athlete-data",
} as const

export interface UploadCsvPayload {
  fileType: "gps-load" | "rehab-milestone"
  fileName: string
  data: string // CSV content as base64 or raw string
  uploadedBy: string
  timestamp: string
}

export interface UploadCsvResponse {
  success: boolean
  athletesProcessed: number
  alertsTriggered: number
  alerts?: { athleteName: string; alertType: string; description: string }[]
  error?: string
}

export interface CheckConflictsPayload {
  athleteId?: string // optional - if not provided, check all
}

export interface CaptureDecisionPayload {
  athleteId: string
  athleteName: string
  decision: "clear-full" | "clear-modified" | "not-cleared" | "escalate"
  keyFactors: string[]
  tradeOffs: string
  dissentingViews: string
  decidedBy: string
  timestamp: string
  activeAlertIds: string[] // alerts to be marked resolved
}

export interface ConfirmDismissAlertPayload {
  alertId: string
  athleteId: string
  action: "confirm" | "dismiss"
  reasonCode: string
  note?: string
  performedBy: string
  timestamp: string
}

export interface GetAthleteDataPayload {
  athleteId: string
}

async function callWebhook<T, R = unknown>(url: string, payload: T): Promise<{ success: boolean; data?: R; error?: string }> {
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
    return { success: true, data: data as R }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function uploadCsv(payload: UploadCsvPayload) {
  return callWebhook<UploadCsvPayload, UploadCsvResponse>(WEBHOOKS.uploadCsv, payload)
}

export async function checkConflicts(payload: CheckConflictsPayload) {
  return callWebhook(WEBHOOKS.checkConflicts, payload)
}

export async function captureDecision(payload: CaptureDecisionPayload) {
  return callWebhook(WEBHOOKS.captureDecision, payload)
}

export async function confirmDismissAlert(payload: ConfirmDismissAlertPayload) {
  return callWebhook(WEBHOOKS.confirmDismissAlert, payload)
}

export async function getAthleteData(payload: GetAthleteDataPayload) {
  return callWebhook(WEBHOOKS.getAthleteData, payload)
}
