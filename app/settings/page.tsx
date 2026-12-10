"use client"

import { useEffect, useMemo, useState } from "react"
import { Settings, Bell, Users, Database, Upload, Link2, AlertTriangle, Shield, Mail, Watch, Globe } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { dataSources } from "@/lib/data"
import { type Permission } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { TeamMembersPanel } from "@/components/settings/team-members-panel"
import { RolesPanel } from "@/components/settings/roles-panel"
import { EscalationRulesPanel } from "@/components/settings/escalation-rules-panel"
import { NotificationPrefsPanel } from "@/components/settings/notification-prefs-panel"
import { FrontendConfigPanel } from "@/components/settings/frontend-config-panel"
import { SmtpConfigPanel } from "@/components/settings/smtp-config-panel"
import { WhoopConfigPanel } from "@/components/settings/whoop-config-panel"

function getSourceStatusBadge(status: "connected" | "disconnected" | "error") {
  switch (status) {
    case "connected": return "bg-teal/15 text-teal border-teal/30"
    case "disconnected": return "border-border text-muted-foreground"
    case "error": return "bg-red/15 text-red border-red/30"
  }
}

function getSourceStatusLabel(status: "connected" | "disconnected" | "error") {
  switch (status) {
    case "connected": return "Connected"
    case "disconnected": return "Disconnected"
    case "error": return "Error"
  }
}

const SETTINGS_TABS = [
  {
    id: "organization",
    label: "Organization",
    icon: Settings,
    permission: "settings:org" as Permission,
  },
  {
    id: "data-sources",
    label: "Data Sources",
    icon: Database,
    permission: "settings:integrations" as Permission,
  },
  {
    id: "frontend-config",
    label: "App URLs",
    icon: Globe,
    permission: "settings:config" as Permission,
  },
  {
    id: "smtp-config",
    label: "SMTP Config",
    icon: Mail,
    permission: "settings:config" as Permission,
  },
  {
    id: "whoop-config",
    label: "WHOOP Config",
    icon: Watch,
    permission: "settings:config" as Permission,
  },
  {
    id: "escalation",
    label: "Escalation Rules",
    icon: AlertTriangle,
    permission: "settings:escalation" as Permission,
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    permission: "settings:notifications" as Permission,
  },
  {
    id: "roles",
    label: "Roles",
    icon: Shield,
    permission: "settings:roles" as Permission,
  },
  {
    id: "team",
    label: "Team Members",
    icon: Users,
    permission: "settings:team" as Permission,
  },
] as const

type SettingsTabId = (typeof SETTINGS_TABS)[number]["id"]

export default function SettingsPage() {
  const { user } = useAuth()
  const permissions = user?.permissions ?? []

  const can = (permission: Permission) => permissions.includes(permission)

  const visibleTabs = useMemo(
    () => SETTINGS_TABS.filter((tab) => can(tab.permission)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- can derives from permissions
    [permissions],
  )

  const defaultTab = (visibleTabs[0]?.id ?? "notifications") as SettingsTabId
  const [activeTab, setActiveTab] = useState<SettingsTabId>(defaultTab)

  useEffect(() => {
    if (visibleTabs.length === 0) return
    if (!visibleTabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(visibleTabs[0].id)
    }
  }, [visibleTabs, activeTab])

  const canManageUsers = can("settings:team")
  const canManageRoles = can("settings:roles")
  const orgName = user?.organization?.name ?? "Apex FC"
  const teamName = user?.organization?.teamName ?? "Apex FC First Team"

  if (visibleTabs.length === 0) {
    return (
      <div className="flex flex-col gap-4 max-w-4xl">
        <div className="flex items-center gap-2">
          <Settings className="size-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-foreground">Settings</h1>
        </div>
        <Card className="p-6 bg-card border-border">
          <p className="text-xs text-muted-foreground">
            Your role does not have access to any settings sections.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 max-w-4xl">
      <div className="flex items-center gap-2">
        <Settings className="size-4 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as SettingsTabId)}>
        <TabsList className="bg-muted border-border">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground"
              >
                <Icon className="size-3" aria-hidden="true" /> {tab.label}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {can("settings:org") && (
          <TabsContent value="organization" className="mt-4">
            <Card className="p-6 bg-card text-card-foreground border-border">
              <h2 className="text-sm font-semibold text-foreground mb-1">Organization</h2>
              <p className="text-xs text-muted-foreground mb-4">Configure your organization and team details.</p>
              <Separator className="bg-border" />
              <div className="flex flex-col gap-5 mt-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="org-name" className="text-xs text-foreground">Organization Name</Label>
                    <Input id="org-name" defaultValue={orgName} className="h-8 text-xs bg-secondary text-secondary-foreground border-border" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="team-name" className="text-xs text-foreground">Team Name</Label>
                    <Input id="team-name" defaultValue={teamName} className="h-8 text-xs bg-secondary text-secondary-foreground border-border" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-foreground">Team Logo</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex size-16 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
                      <Upload className="size-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Button variant="outline" size="sm" className="h-7 text-xs border-border text-foreground bg-transparent hover:bg-muted w-fit">
                        Upload Logo
                      </Button>
                      <span className="text-[10px] text-muted-foreground">PNG, SVG, or JPG. Max 2MB.</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sport" className="text-xs text-foreground">Sport</Label>
                    <Select defaultValue="football">
                      <SelectTrigger id="sport" className="h-8 text-xs bg-secondary text-secondary-foreground border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover text-popover-foreground border-border">
                        <SelectItem value="football">Football</SelectItem>
                        <SelectItem value="basketball">Basketball</SelectItem>
                        <SelectItem value="rugby">Rugby</SelectItem>
                        <SelectItem value="hockey">Ice Hockey</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="season" className="text-xs text-foreground">Current Season</Label>
                    <Input id="season" defaultValue="2025-2026" className="h-8 text-xs bg-secondary text-secondary-foreground border-border" />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button size="sm" className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90">Save Changes</Button>
              </div>
            </Card>
          </TabsContent>
        )}

        {can("settings:config") && (
          <TabsContent value="frontend-config" className="mt-4">
            <FrontendConfigPanel />
          </TabsContent>
        )}

        {can("settings:config") && (
          <TabsContent value="smtp-config" className="mt-4">
            <SmtpConfigPanel />
          </TabsContent>
        )}

        {can("settings:config") && (
          <TabsContent value="whoop-config" className="mt-4">
            <WhoopConfigPanel />
          </TabsContent>
        )}

        {can("settings:integrations") && (
          <TabsContent value="data-sources" className="mt-4 space-y-4">
            <Card className="p-6 bg-card text-card-foreground border-border">
              <h2 className="text-sm font-semibold text-foreground mb-1">Data sources</h2>
              <p className="text-xs text-muted-foreground mb-4">
                Placeholder connectors (Catapult / EMR). WHOOP credentials &amp; connect live under{" "}
                <strong>WHOOP Config</strong>.
              </p>
              <Separator className="bg-border mb-4" />
              <div className="flex flex-col gap-3">
                {dataSources.filter((ds) => !ds.name.toLowerCase().includes("whoop")).map((ds) => (
                  <div key={ds.id} className="flex items-center justify-between rounded-lg bg-muted/20 px-4 py-3 border border-border">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex size-8 items-center justify-center rounded-full",
                        ds.status === "connected" ? "bg-teal/10" : ds.status === "error" ? "bg-red/10" : "bg-muted"
                      )}>
                        {ds.status === "error" ? (
                          <AlertTriangle className="size-3.5 text-red" aria-hidden="true" />
                        ) : (
                          <Link2 className={cn("size-3.5", ds.status === "connected" ? "text-teal" : "text-muted-foreground")} aria-hidden="true" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-foreground">{ds.name}</span>
                        <span className="text-[10px] text-muted-foreground">Last sync: {ds.lastSync}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={cn("text-[10px] h-5", getSourceStatusBadge(ds.status))}>
                        {getSourceStatusLabel(ds.status)}
                      </Badge>
                      <Button variant="outline" size="sm" className="h-7 text-[10px] px-2.5 border-border text-foreground bg-transparent hover:bg-muted">
                        Configure
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        )}

        {can("settings:escalation") && (
          <TabsContent value="escalation" className="mt-4">
            <EscalationRulesPanel />
          </TabsContent>
        )}

        {can("settings:notifications") && (
          <TabsContent value="notifications" className="mt-4">
            <NotificationPrefsPanel />
          </TabsContent>
        )}

        {canManageRoles && (
          <TabsContent value="roles" className="mt-4">
            <RolesPanel />
          </TabsContent>
        )}

        {canManageUsers && (
          <TabsContent value="team" className="mt-4">
            <TeamMembersPanel />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
