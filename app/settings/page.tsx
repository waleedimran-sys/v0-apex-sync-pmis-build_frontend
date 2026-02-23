"use client"

import { Settings, Shield, Bell, Users, Database } from "lucide-react"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function SettingsRow({
  label,
  description,
  children,
}: {
  label: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </div>
      <div>{children}</div>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <div className="flex items-center gap-2">
        <Settings className="size-4 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="bg-muted border-border">
          <TabsTrigger value="general" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Settings className="size-3" aria-hidden="true" /> General
          </TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Bell className="size-3" aria-hidden="true" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="access" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Shield className="size-3" aria-hidden="true" /> Access
          </TabsTrigger>
          <TabsTrigger value="integrations" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Database className="size-3" aria-hidden="true" /> Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Organization</h2>
            <p className="text-xs text-muted-foreground mb-4">Configure your organization details.</p>
            <Separator className="bg-border" />
            <div className="flex flex-col gap-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="org-name" className="text-xs text-foreground">Organization Name</Label>
                  <Input id="org-name" defaultValue="Apex FC" className="h-8 text-xs bg-secondary text-secondary-foreground border-border" />
                </div>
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
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="season" className="text-xs text-foreground">Current Season</Label>
                <Input id="season" defaultValue="2025-2026" className="h-8 text-xs bg-secondary text-secondary-foreground border-border max-w-xs" />
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button size="sm" className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90">
                Save Changes
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Alert Preferences</h2>
            <p className="text-xs text-muted-foreground mb-4">Configure when and how you receive alerts.</p>
            <Separator className="bg-border" />
            <SettingsRow label="Conflict Alerts" description="Notify when readiness indicators conflict">
              <Switch defaultChecked aria-label="Toggle conflict alerts" />
            </SettingsRow>
            <Separator className="bg-border" />
            <SettingsRow label="Escalation Alerts" description="Notify when decisions require immediate escalation">
              <Switch defaultChecked aria-label="Toggle escalation alerts" />
            </SettingsRow>
            <Separator className="bg-border" />
            <SettingsRow label="Decision Reminders" description="Remind about pending decisions older than 24 hours">
              <Switch defaultChecked aria-label="Toggle decision reminders" />
            </SettingsRow>
            <Separator className="bg-border" />
            <SettingsRow label="Daily Summary" description="Receive a daily team readiness digest at 07:00">
              <Switch aria-label="Toggle daily summary" />
            </SettingsRow>
            <Separator className="bg-border" />
            <SettingsRow label="Email Notifications" description="Send critical alerts via email in addition to in-app">
              <Switch defaultChecked aria-label="Toggle email notifications" />
            </SettingsRow>
          </Card>
        </TabsContent>

        <TabsContent value="access" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Role Management</h2>
            <p className="text-xs text-muted-foreground mb-4">Manage staff access to the platform.</p>
            <Separator className="bg-border mb-4" />
            <div className="flex flex-col gap-3">
              {[
                { name: "Dr. Sarah Chen", role: "Medical Lead", access: "Full" },
                { name: "Mark Torres", role: "Head Athletic Trainer", access: "Full" },
                { name: "James Wright", role: "Sports Scientist", access: "Read & Write" },
                { name: "Lisa Park", role: "Assistant Trainer", access: "Read Only" },
              ].map((member) => (
                <div key={member.name} className="flex items-center justify-between rounded-md bg-muted/30 px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-7 items-center justify-center rounded-full bg-muted">
                      <Users className="size-3 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-foreground">{member.name}</span>
                      <span className="text-[10px] text-muted-foreground">{member.role}</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] h-5 border-border text-muted-foreground">
                    {member.access}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Data Integrations</h2>
            <p className="text-xs text-muted-foreground mb-4">Connect external data sources to enrich athlete profiles.</p>
            <Separator className="bg-border mb-4" />
            <div className="flex flex-col gap-3">
              {[
                { name: "GPS Tracking (Catapult)", status: "Connected", connected: true },
                { name: "Wellness Surveys (Custom)", status: "Connected", connected: true },
                { name: "Medical Records (EMR)", status: "Connected", connected: true },
                { name: "Force Plate (Vald)", status: "Not Connected", connected: false },
                { name: "Sleep Tracking (Whoop)", status: "Not Connected", connected: false },
              ].map((integration) => (
                <div key={integration.name} className="flex items-center justify-between rounded-md bg-muted/30 px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-7 items-center justify-center rounded-full bg-muted">
                      <Database className="size-3 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-medium text-foreground">{integration.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] h-5",
                        integration.connected
                          ? "bg-teal/15 text-teal border-teal/30"
                          : "border-border text-muted-foreground"
                      )}
                    >
                      {integration.status}
                    </Badge>
                    {!integration.connected && (
                      <Button size="sm" variant="outline" className="h-6 text-[10px] px-2 border-border text-foreground">
                        Connect
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}


