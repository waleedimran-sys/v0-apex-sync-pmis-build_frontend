"use client"

import { useState } from "react"
import { Settings, Shield, Bell, Users, Database, Upload, Link2, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { escalationRules, teamMembers, dataSources } from "@/lib/data"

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

const roles = [
  "Director of Performance",
  "Head Athletic Trainer",
  "Sports Science Lead",
  "Rehab Lead",
  "Team Physician",
  "Head Coach",
  "Performance Director",
  "Head of Sports Medicine",
]

export default function SettingsPage() {
  const [autoEscalateStates, setAutoEscalateStates] = useState<Map<string, boolean>>(() => {
    const map = new Map<string, boolean>()
    escalationRules.forEach((r) => map.set(r.id, r.autoEscalate))
    return map
  })

  return (
    <div className="flex flex-col gap-4 max-w-4xl">
      <div className="flex items-center gap-2">
        <Settings className="size-4 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>
      </div>

      <Tabs defaultValue="organization">
        <TabsList className="bg-muted border-border">
          <TabsTrigger value="organization" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Settings className="size-3" aria-hidden="true" /> Organization
          </TabsTrigger>
          <TabsTrigger value="data-sources" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Database className="size-3" aria-hidden="true" /> Data Sources
          </TabsTrigger>
          <TabsTrigger value="escalation" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <AlertTriangle className="size-3" aria-hidden="true" /> Escalation Rules
          </TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Bell className="size-3" aria-hidden="true" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="team" className="text-xs gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground">
            <Users className="size-3" aria-hidden="true" /> Team Members
          </TabsTrigger>
        </TabsList>

        {/* Organization Tab */}
        <TabsContent value="organization" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Organization</h2>
            <p className="text-xs text-muted-foreground mb-4">Configure your organization and team details.</p>
            <Separator className="bg-border" />
            <div className="flex flex-col gap-5 mt-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="org-name" className="text-xs text-foreground">Organization Name</Label>
                  <Input id="org-name" defaultValue="Apex FC" className="h-8 text-xs bg-secondary text-secondary-foreground border-border" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="team-name" className="text-xs text-foreground">Team Name</Label>
                  <Input id="team-name" defaultValue="Apex FC First Team" className="h-8 text-xs bg-secondary text-secondary-foreground border-border" />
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

        {/* Data Sources Tab */}
        <TabsContent value="data-sources" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Connected Data Sources</h2>
            <p className="text-xs text-muted-foreground mb-4">Manage integrations that feed athlete data into ApexSync.</p>
            <Separator className="bg-border mb-4" />
            <div className="flex flex-col gap-3">
              {dataSources.map((ds) => (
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

        {/* Escalation Rules Tab */}
        <TabsContent value="escalation" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Escalation Rules</h2>
            <p className="text-xs text-muted-foreground mb-4">Configure decision deadlines and escalation pathways per role.</p>
            <Separator className="bg-border mb-4" />
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border">
                    <TableHead className="text-foreground text-xs">Role</TableHead>
                    <TableHead className="text-foreground text-xs text-center">Deadline (hours)</TableHead>
                    <TableHead className="text-foreground text-xs">Escalation Recipient</TableHead>
                    <TableHead className="text-foreground text-xs text-center">Auto-Escalate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {escalationRules.map((rule) => (
                    <TableRow key={rule.id} className="border-border">
                      <TableCell>
                        <span className="text-xs font-medium text-foreground">{rule.role}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Input
                          type="number"
                          defaultValue={rule.deadlineHours}
                          className="h-7 w-16 text-xs text-center bg-secondary text-secondary-foreground border-border mx-auto"
                        />
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">{rule.escalationRecipient}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          defaultChecked={autoEscalateStates.get(rule.id)}
                          onCheckedChange={(checked) => {
                            setAutoEscalateStates((prev) => { const m = new Map(prev); m.set(rule.id, checked); return m })
                          }}
                          aria-label={`Auto-escalate for ${rule.role}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-4 flex justify-end">
              <Button size="sm" className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90">Save Rules</Button>
            </div>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <h2 className="text-sm font-semibold text-foreground mb-1">Notification Preferences</h2>
            <p className="text-xs text-muted-foreground mb-4">Configure how you receive alerts across different channels.</p>
            <Separator className="bg-border mb-4" />
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border">
                    <TableHead className="text-foreground text-xs">Alert Type</TableHead>
                    <TableHead className="text-foreground text-xs text-center">In-App</TableHead>
                    <TableHead className="text-foreground text-xs text-center">Email</TableHead>
                    <TableHead className="text-foreground text-xs text-center">Slack</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { type: "Conflict Alerts", inApp: true, email: true, slack: false },
                    { type: "Escalation Alerts", inApp: true, email: true, slack: true },
                    { type: "Data Gap Alerts", inApp: true, email: false, slack: false },
                    { type: "Decision Reminders", inApp: true, email: true, slack: false },
                    { type: "Daily Summary Digest", inApp: false, email: true, slack: true },
                    { type: "Protocol Breach Alerts", inApp: true, email: true, slack: true },
                  ].map((pref) => (
                    <TableRow key={pref.type} className="border-border">
                      <TableCell>
                        <span className="text-xs font-medium text-foreground">{pref.type}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch defaultChecked={pref.inApp} aria-label={`In-app notification for ${pref.type}`} />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch defaultChecked={pref.email} aria-label={`Email notification for ${pref.type}`} />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch defaultChecked={pref.slack} aria-label={`Slack notification for ${pref.type}`} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-4 flex justify-end">
              <Button size="sm" className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90">Save Preferences</Button>
            </div>
          </Card>
        </TabsContent>

        {/* Team Members Tab */}
        <TabsContent value="team" className="mt-4">
          <Card className="p-6 bg-card text-card-foreground border-border">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold text-foreground">Team Members</h2>
              <Button size="sm" className="h-7 text-xs bg-primary text-primary-foreground hover:bg-primary/90">
                Add Member
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Manage staff access and roles within the platform.</p>
            <Separator className="bg-border mb-4" />
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border">
                    <TableHead className="text-foreground text-xs">Member</TableHead>
                    <TableHead className="text-foreground text-xs">Role</TableHead>
                    <TableHead className="text-foreground text-xs">Email</TableHead>
                    <TableHead className="text-foreground text-xs w-8" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamMembers.map((member) => (
                    <TableRow key={member.id} className="border-border">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7">
                            <AvatarFallback className="bg-muted text-[9px] text-foreground">{member.avatar}</AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-foreground">{member.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select defaultValue={member.role}>
                          <SelectTrigger className="h-7 text-[11px] bg-secondary text-secondary-foreground border-border w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-popover text-popover-foreground border-border">
                            {roles.map((r) => (
                              <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">{member.email}</span>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2 text-muted-foreground hover:text-foreground">
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
