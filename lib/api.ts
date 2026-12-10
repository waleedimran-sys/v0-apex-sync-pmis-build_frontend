/**
 * ApexSync frontend → Express API client.
 * Auth/users are live. Domain routes (uploads/alerts/decisions) are wired
 * to Express paths and will work once those modules land.
 */

/** Prefer env; otherwise same-origin `/api/v1` (proxied by Next rewrites). */
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "/api/v1"
).replace(/\/$/, "")

const ACCESS_TOKEN_KEY = "apex_access_token"
const REFRESH_TOKEN_KEY = "apex_refresh_token"

export type RoleCode = string
export type Permission = string

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: RoleCode
  roleId: string
  roleName: string
  organizationId: string
  permissions: Permission[]
  status?: string
  organization?: {
    id: string
    name: string
    teamName: string | null
  }
}

export interface ApiResult<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface UploadCsvPayload {
  fileType: "gps-load" | "rehab-milestone"
  fileName: string
  data: string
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
  athleteId?: string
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
  activeAlertIds: string[]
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

export interface TeamUser {
  id: string
  email: string
  firstName: string
  lastName: string
  roleId: string
  role: RoleCode
  roleName: string
  status: string
  lastLoginAt: string | null
  createdAt: string
}

export interface OrgRole {
  id: string
  code: string
  name: string
  description: string | null
  isSystem: boolean
  permissions: Permission[]
  userCount: number
}

export interface PermissionCatalogGroup {
  page: string
  pageKey: string
  permissions: { key: Permission; label: string }[]
}

type TokenPair = {
  accessToken: string
  refreshToken: string
}

type LoginResponse = TokenPair & { user: AuthUser }

function canUseStorage() {
  return typeof window !== "undefined"
}

export function getAccessToken(): string | null {
  if (!canUseStorage()) return null
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (!canUseStorage()) return null
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setTokens(accessToken: string, refreshToken: string) {
  if (!canUseStorage()) return
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens() {
  if (!canUseStorage()) return
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  DIRECTOR_OF_PERFORMANCE: "Director of Performance",
  HEAD_ATHLETIC_TRAINER: "Head Athletic Trainer",
  SPORTS_SCIENCE_LEAD: "Sports Science Lead",
  REHAB_LEAD: "Rehab Lead",
  HEAD_COACH: "Head Coach",
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback
  const error = (payload as { error?: unknown }).error
  if (typeof error === "string") return error
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === "string") return message
  }
  return fallback
}

let refreshPromise: Promise<boolean> | null = null

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false

  try {
    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })

    const payload = await response.json().catch(() => ({}))
    if (!response.ok || !payload?.success || !payload?.data?.accessToken) {
      clearTokens()
      return false
    }

    setTokens(payload.data.accessToken, payload.data.refreshToken ?? refreshToken)
    return true
  } catch {
    clearTokens()
    return false
  }
}

async function ensureFreshToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  auth = true,
): Promise<ApiResult<T>> {
  const headers = new Headers(options.headers)
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json")
  }

  if (auth) {
    const token = getAccessToken()
    if (token) headers.set("Authorization", `Bearer ${token}`)
  }

  try {
    let response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    })

    if (response.status === 401 && auth) {
      const refreshed = await ensureFreshToken()
      if (refreshed) {
        const retryHeaders = new Headers(options.headers)
        if (!retryHeaders.has("Content-Type") && options.body) {
          retryHeaders.set("Content-Type", "application/json")
        }
        const newToken = getAccessToken()
        if (newToken) retryHeaders.set("Authorization", `Bearer ${newToken}`)
        response = await fetch(`${API_BASE}${path}`, {
          ...options,
          headers: retryHeaders,
        })
      }
    }

    const payload = await response.json().catch(() => ({}))

    if (!response.ok) {
      return {
        success: false,
        error: extractErrorMessage(
          payload,
          `HTTP ${response.status}: ${response.statusText || "Request failed"}`,
        ),
      }
    }

    if (payload && typeof payload === "object" && "success" in payload) {
      if (!payload.success) {
        return {
          success: false,
          error: extractErrorMessage(payload, "Request failed"),
        }
      }
      return { success: true, data: payload.data as T }
    }

    return { success: true, data: payload as T }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to reach API. Check NEXT_PUBLIC_API_URL / API_PROXY_TARGET and that the backend is running.",
    }
  }
}

export async function healthCheck() {
  return apiRequest<{ status: string; service?: string }>("/health", { method: "GET" }, false)
}

export async function login(email: string, password: string) {
  const result = await apiRequest<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
    false,
  )

  if (result.success && result.data) {
    setTokens(result.data.accessToken, result.data.refreshToken)
  }

  return result
}

export async function logout() {
  clearTokens()
}

export async function fetchMe() {
  return apiRequest<AuthUser>("/auth/me", { method: "GET" })
}

export async function refreshSession() {
  const ok = await ensureFreshToken()
  return ok
    ? ({ success: true } satisfies ApiResult)
    : ({ success: false, error: "Session expired" } satisfies ApiResult)
}

export async function listUsers() {
  return apiRequest<TeamUser[]>("/users", { method: "GET" })
}

export async function inviteUser(input: {
  email: string
  firstName: string
  lastName: string
  roleId: string
}) {
  return apiRequest<{
    userId: string
    email: string
    roleId: string
    role: RoleCode
    roleName: string
    expiresAt: string
    emailSent: boolean
    emailError?: string | null
    inviteToken?: string
    acceptUrl?: string
  }>("/auth/invite", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function updateUser(
  userId: string,
  input: {
    firstName?: string
    lastName?: string
    roleId?: string
    email?: string
  },
) {
  return apiRequest<TeamUser>(`/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export async function listRoles() {
  return apiRequest<OrgRole[]>("/roles", { method: "GET" })
}

export async function getPermissionCatalog() {
  return apiRequest<PermissionCatalogGroup[]>("/roles/catalog", { method: "GET" })
}

export async function createRole(input: {
  name: string
  code: string
  description?: string
  permissions: Permission[]
}) {
  return apiRequest<OrgRole>("/roles", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function updateRole(
  roleId: string,
  input: {
    name?: string
    description?: string | null
    permissions?: Permission[]
  },
) {
  return apiRequest<OrgRole>(`/roles/${roleId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export async function deleteRole(roleId: string) {
  return apiRequest<{ id: string; deleted: boolean }>(`/roles/${roleId}`, {
    method: "DELETE",
  })
}

export async function setUserStatus(userId: string, status: "ACTIVE" | "DISABLED") {
  return apiRequest<TeamUser>(`/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
}

export async function deleteUser(userId: string) {
  return apiRequest<{ id: string; deleted: boolean }>(`/users/${userId}`, {
    method: "DELETE",
  })
}

export async function acceptInvite(token: string, password: string) {
  const result = await apiRequest<LoginResponse>(
    "/auth/accept-invite",
    {
      method: "POST",
      body: JSON.stringify({ token, password }),
    },
    false,
  )

  if (result.success && result.data) {
    setTokens(result.data.accessToken, result.data.refreshToken)
  }

  return result
}

export type DashboardResponse = {
  counts: {
    total: number
    available: number
    modified: number
    unavailable: number
    pending: number
  }
  athletes: import("@/lib/types").Athlete[]
  alerts: import("@/lib/types").AlertItem[]
  recentDecisions: import("@/lib/types").DecisionEntry[]
}

export async function listAthletes() {
  return apiRequest<import("@/lib/types").Athlete[]>("/athletes", { method: "GET" })
}

export async function getDashboard() {
  return apiRequest<DashboardResponse>("/athletes/dashboard", { method: "GET" })
}

export async function getAthlete(athleteId: string) {
  return apiRequest<import("@/lib/types").Athlete>(`/athletes/${athleteId}`, { method: "GET" })
}

export async function generateAthleteBrief(athleteId: string) {
  return apiRequest<import("@/lib/types").DecisionBrief>(
    `/briefs/athlete/${athleteId}/generate`,
    { method: "POST" },
  )
}

export async function getLatestAthleteBrief(athleteId: string) {
  return apiRequest<import("@/lib/types").DecisionBrief | null>(
    `/briefs/athlete/${athleteId}`,
    { method: "GET" },
  )
}

export async function listBriefs() {
  return apiRequest<import("@/lib/types").DecisionBrief[]>("/briefs", { method: "GET" })
}

/** Domain APIs — Express paths reserved for upcoming MVP modules */
export async function uploadCsv(payload: UploadCsvPayload) {
  return apiRequest<UploadCsvResponse>("/uploads/csv", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function checkConflicts(payload: CheckConflictsPayload) {
  return apiRequest("/alerts/check-conflicts", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function listAlerts(status: "active" | "confirmed" | "dismissed" | "resolved" | "all" = "all") {
  const query = status === "all" ? "" : `?status=${status}`
  return apiRequest<import("@/lib/types").AlertItem[]>(`/alerts${query}`, {
    method: "GET",
  })
}

export async function listDecisions() {
  return apiRequest<import("@/lib/types").DecisionEntry[]>("/decisions", {
    method: "GET",
  })
}

export async function captureDecision(payload: CaptureDecisionPayload) {
  return apiRequest<import("@/lib/types").DecisionEntry>("/decisions", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function confirmDismissAlert(payload: ConfirmDismissAlertPayload) {
  return apiRequest<import("@/lib/types").AlertItem>(
    `/alerts/${payload.alertId}/${payload.action}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  )
}

export async function getAthleteData(payload: GetAthleteDataPayload) {
  return apiRequest(`/athletes/${payload.athleteId}`, { method: "GET" })
}

export type EscalationRuleDto = {
  id: string
  ownerRoleCode: string
  role: string
  deadlineHours: number
  escalateToRoleCode: string
  escalationRecipient: string
  autoEscalate: boolean
}

export type NotificationPreferenceDto = {
  type: string
  label: string
  inApp: boolean
  email: boolean
  slack: boolean
  slackDummy?: boolean
}

export type AppNotificationDto = {
  id: string
  type: string
  title: string
  body: string
  link: string | null
  emailSent: boolean
  readAt: string | null
  createdAt: string
}

export async function listEscalationRules() {
  return apiRequest<EscalationRuleDto[]>("/escalation/rules", { method: "GET" })
}

export async function updateEscalationRules(
  rules: Array<{ id: string; deadlineHours: number; autoEscalate: boolean }>,
) {
  return apiRequest<EscalationRuleDto[]>("/escalation/rules", {
    method: "PUT",
    body: JSON.stringify({ rules }),
  })
}

export async function listNotificationPreferences() {
  return apiRequest<NotificationPreferenceDto[]>("/notifications/preferences", {
    method: "GET",
  })
}

export async function updateNotificationPreferences(
  preferences: Array<{
    type: string
    inApp: boolean
    email: boolean
    slack: boolean
  }>,
) {
  return apiRequest<NotificationPreferenceDto[]>("/notifications/preferences", {
    method: "PUT",
    body: JSON.stringify({ preferences }),
  })
}

export async function listNotifications() {
  return apiRequest<{ unreadCount: number; items: AppNotificationDto[] }>(
    "/notifications",
    { method: "GET" },
  )
}

export async function markNotificationRead(id: string) {
  return apiRequest<{ unreadCount: number; items: AppNotificationDto[] }>(
    `/notifications/${id}/read`,
    { method: "POST" },
  )
}

export async function markAllNotificationsRead() {
  return apiRequest<{ unreadCount: number; items: AppNotificationDto[] }>(
    "/notifications/read-all",
    { method: "POST" },
  )
}

export type WhoopConnectionDto = {
  id: string
  whoopUserId: number
  email: string | null
  name: string | null
  status: string
  lastSyncedAt: string | null
  athleteId: string | null
  athleteName: string | null
}

export type WhoopStatusDto = {
  configured: boolean
  redirectUri: string
  status: "connected" | "disconnected" | "error"
  connectionCount: number
  lastSync: string | null
  connections: WhoopConnectionDto[]
}

export async function getWhoopStatus() {
  return apiRequest<WhoopStatusDto>("/whoop/status", { method: "GET" })
}

export async function startWhoopOAuth(athleteId?: string) {
  const query = athleteId ? `?athleteId=${encodeURIComponent(athleteId)}` : ""
  return apiRequest<{
    state: string
    authorizeUrl: string
    redirectUri: string
  }>(`/whoop/oauth/start${query}`, { method: "GET" })
}

export async function completeWhoopOAuth(code: string, state: string) {
  return apiRequest<{
    connectionId: string
    whoopUserId: number
    email: string | null
    athleteId: string | null
    lastSyncedAt: string | null
  }>(
    "/whoop/oauth/callback",
    {
      method: "POST",
      body: JSON.stringify({ code, state }),
    },
    false,
  )
}

export async function syncWhoopAll() {
  return apiRequest<{
    synced: number
    results: Array<Record<string, unknown>>
  }>("/whoop/sync", { method: "POST" })
}

export async function syncWhoopConnection(connectionId: string) {
  return apiRequest(`/whoop/connections/${connectionId}/sync`, { method: "POST" })
}

export async function disconnectWhoopConnection(connectionId: string) {
  return apiRequest<{ id: string; deleted: boolean }>(
    `/whoop/connections/${connectionId}`,
    { method: "DELETE" },
  )
}

export type AppConfigFieldDto = {
  key: string
  label: string
  description?: string
  secret: boolean
  readOnly: boolean
  type: string
  value: string
  source: "database" | "env" | "empty"
  updatedAt: string | null
}

export type AppConfigGroup = {
  id: string
  label: string
  fields: AppConfigFieldDto[]
}

export async function getAppConfig(groups?: string[]) {
  const query =
    groups && groups.length ? `?groups=${encodeURIComponent(groups.join(","))}` : ""
  return apiRequest<{ groups: AppConfigGroup[] }>(`/config${query}`, { method: "GET" })
}

export async function updateAppConfig(values: Record<string, string>) {
  return apiRequest<{ groups: AppConfigGroup[] }>("/config", {
    method: "PUT",
    body: JSON.stringify({ values }),
  })
}
