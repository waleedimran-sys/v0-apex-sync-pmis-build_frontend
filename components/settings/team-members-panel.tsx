"use client"

import { FormEvent, useEffect, useState } from "react"
import { Pencil, Trash2, UserPlus, Power } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  deleteUser,
  inviteUser,
  listRoles,
  listUsers,
  setUserStatus,
  updateUser,
  type OrgRole,
  type TeamUser,
} from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

type MemberForm = {
  firstName: string
  lastName: string
  email: string
  roleId: string
}

function statusBadgeClass(status: string) {
  switch (status) {
    case "ACTIVE":
      return "bg-teal/15 text-teal border-teal/30"
    case "INVITED":
      return "bg-amber/15 text-amber border-amber/30"
    case "DISABLED":
      return "bg-red/15 text-red border-red/30"
    default:
      return "border-border text-muted-foreground"
  }
}

export function TeamMembersPanel() {
  const { user } = useAuth()
  const [teamMembers, setTeamMembers] = useState<TeamUser[]>([])
  const [roles, setRoles] = useState<OrgRole[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TeamUser | null>(null)
  const [form, setForm] = useState<MemberForm>({
    firstName: "",
    lastName: "",
    email: "",
    roleId: "",
  })
  const [formError, setFormError] = useState<string | null>(null)
  const [formBusy, setFormBusy] = useState(false)
  const [inviteResult, setInviteResult] = useState<{
    emailSent: boolean
    email?: string
    inviteToken?: string
    acceptUrl?: string
    emailError?: string | null
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TeamUser | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    const [usersResult, rolesResult] = await Promise.all([listUsers(), listRoles()])
    if (!usersResult.success || !usersResult.data) {
      setError(usersResult.error || "Unable to load team members")
      setLoading(false)
      return
    }
    if (rolesResult.success && rolesResult.data) {
      setRoles(rolesResult.data)
    }
    setTeamMembers(usersResult.data)
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  const openAdd = () => {
    setEditing(null)
    setForm({
      firstName: "",
      lastName: "",
      email: "",
      roleId: roles.find((r) => r.code === "HEAD_ATHLETIC_TRAINER")?.id ?? roles[0]?.id ?? "",
    })
    setFormError(null)
    setInviteResult(null)
    setFormOpen(true)
  }

  const openEdit = (member: TeamUser) => {
    setEditing(member)
    setForm({
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      roleId: member.roleId,
    })
    setFormError(null)
    setInviteResult(null)
    setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormBusy(true)
    setFormError(null)
    setInviteResult(null)

    if (!form.roleId) {
      setFormBusy(false)
      setFormError("Select a role")
      return
    }

    if (editing) {
      const result = await updateUser(editing.id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        roleId: form.roleId,
      })
      setFormBusy(false)
      if (!result.success) {
        setFormError(result.error || "Update failed")
        return
      }
      setFormOpen(false)
      await load()
      return
    }

    const result = await inviteUser({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      roleId: form.roleId,
    })
    setFormBusy(false)

    if (!result.success || !result.data) {
      setFormError(result.error || "Invite failed")
      return
    }

    setInviteResult({
      emailSent: result.data.emailSent,
      email: result.data.email,
      inviteToken: result.data.inviteToken,
      acceptUrl: result.data.acceptUrl,
      emailError: result.data.emailError,
    })
    await load()
  }

  const handleToggleStatus = async (member: TeamUser) => {
    if (member.id === user?.id) return
    if (member.status === "INVITED") {
      setError("Invited users must accept invite before they can be activated.")
      return
    }

    const nextStatus = member.status === "DISABLED" ? "ACTIVE" : "DISABLED"
    setBusyId(member.id)
    setError(null)
    const result = await setUserStatus(member.id, nextStatus)
    setBusyId(null)

    if (!result.success) {
      setError(result.error || "Status update failed")
      return
    }
    await load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusyId(deleteTarget.id)
    setError(null)
    const result = await deleteUser(deleteTarget.id)
    setBusyId(null)
    setDeleteTarget(null)

    if (!result.success) {
      setError(result.error || "Delete failed")
      return
    }
    await load()
  }

  return (
    <>
      <Card className="p-6 bg-card text-card-foreground border-border">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-semibold text-foreground">Team Members</h2>
          <Button
            size="sm"
            className="h-7 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={openAdd}
          >
            <UserPlus className="size-3" aria-hidden="true" />
            Add Member
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Invite staff, assign roles, activate/deactivate, or remove accounts.
        </p>
        <Separator className="bg-border mb-4" />
        {error && <p className="mb-3 text-xs text-red">{error}</p>}
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead className="text-foreground text-xs">Member</TableHead>
                <TableHead className="text-foreground text-xs">Role</TableHead>
                <TableHead className="text-foreground text-xs">Email</TableHead>
                <TableHead className="text-foreground text-xs">Status</TableHead>
                <TableHead className="text-foreground text-xs text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow className="border-border">
                  <TableCell colSpan={5} className="text-xs text-muted-foreground">
                    Loading team from API…
                  </TableCell>
                </TableRow>
              )}
              {!loading && teamMembers.length === 0 && !error && (
                <TableRow className="border-border">
                  <TableCell colSpan={5} className="text-xs text-muted-foreground">
                    No team members found.
                  </TableCell>
                </TableRow>
              )}
              {!loading &&
                teamMembers.map((member) => {
                  const name = `${member.firstName} ${member.lastName}`
                  const initials =
                    `${member.firstName?.[0] ?? ""}${member.lastName?.[0] ?? ""}`.toUpperCase()
                  const isSelf = member.id === user?.id
                  const canActivateToggle = member.status === "ACTIVE" || member.status === "DISABLED"

                  return (
                    <TableRow key={member.id} className="border-border">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7">
                            <AvatarFallback className="bg-muted text-[9px] text-foreground">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-foreground">{name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {member.roleName || member.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">{member.email}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn("h-5 text-[10px]", statusBadgeClass(member.status))}
                        >
                          {member.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[10px] text-muted-foreground hover:text-foreground"
                            onClick={() => openEdit(member)}
                            disabled={busyId === member.id}
                          >
                            <Pencil className="size-3 mr-1" aria-hidden="true" />
                            Edit
                          </Button>
                          {canActivateToggle && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-[10px] text-muted-foreground hover:text-foreground"
                              onClick={() => void handleToggleStatus(member)}
                              disabled={isSelf || busyId === member.id}
                            >
                              <Power className="size-3 mr-1" aria-hidden="true" />
                              {member.status === "DISABLED" ? "Activate" : "Deactivate"}
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[10px] text-red hover:text-red"
                            onClick={() => setDeleteTarget(member)}
                            disabled={isSelf || busyId === member.id}
                          >
                            <Trash2 className="size-3 mr-1" aria-hidden="true" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) {
            setInviteResult(null)
            setFormError(null)
          }
        }}
      >
        <DialogContent className="bg-card border-border text-card-foreground sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm">
              {editing ? "Edit team member" : "Add team member"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {editing
                ? "Update name, email, or role."
                : "Invite-only access. An email with an accept link will be sent."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="member-first" className="text-xs">
                  First name
                </Label>
                <Input
                  id="member-first"
                  value={form.firstName}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                  className="h-8 text-xs bg-secondary border-border"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="member-last" className="text-xs">
                  Last name
                </Label>
                <Input
                  id="member-last"
                  value={form.lastName}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                  className="h-8 text-xs bg-secondary border-border"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="member-email" className="text-xs">
                Email
              </Label>
              <Input
                id="member-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="h-8 text-xs bg-secondary border-border"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Role</Label>
              <Select
                value={form.roleId}
                onValueChange={(value) => setForm((f) => ({ ...f, roleId: value }))}
              >
                <SelectTrigger className="h-8 text-xs bg-secondary border-border">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground border-border">
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id} className="text-xs">
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formError && <p className="text-xs text-red">{formError}</p>}
            {inviteResult && (
              <div className="rounded-md border border-teal/30 bg-teal/10 px-3 py-2 text-[10px] text-foreground break-all space-y-1">
                {inviteResult.emailSent ? (
                  <p>Invite email sent to {inviteResult.email}.</p>
                ) : (
                  <p className="text-amber">
                    Invite created, but email failed
                    {inviteResult.emailError ? `: ${inviteResult.emailError}` : "."}
                  </p>
                )}
                {inviteResult.acceptUrl && (
                  <p>
                    Accept link:{" "}
                    <a href={inviteResult.acceptUrl} className="underline text-primary">
                      {inviteResult.acceptUrl}
                    </a>
                  </p>
                )}
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                className="h-8 text-xs border-border"
                onClick={() => setFormOpen(false)}
              >
                {inviteResult ? "Close" : "Cancel"}
              </Button>
              {!inviteResult && (
                <Button
                  type="submit"
                  disabled={formBusy}
                  className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {formBusy ? "Saving…" : editing ? "Save changes" : "Send invite"}
                </Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-card border-border text-card-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">Delete team member?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              This permanently removes{" "}
              <span className="text-foreground font-medium">
                {deleteTarget ? `${deleteTarget.firstName} ${deleteTarget.lastName}` : ""}
              </span>{" "}
              ({deleteTarget?.email}).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-8 text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="h-8 text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => void handleDelete()}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
