"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { Pencil, Plus, Shield, Trash2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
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
  createRole,
  deleteRole,
  getPermissionCatalog,
  listRoles,
  updateRole,
  type OrgRole,
  type Permission,
  type PermissionCatalogGroup,
} from "@/lib/api"

type RoleForm = {
  name: string
  code: string
  description: string
  permissions: Set<Permission>
}

const emptyForm = (): RoleForm => ({
  name: "",
  code: "",
  description: "",
  permissions: new Set(),
})

function toCode(name: string) {
  return name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
}

export function RolesPanel() {
  const [roles, setRoles] = useState<OrgRole[]>([])
  const [catalog, setCatalog] = useState<PermissionCatalogGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<OrgRole | null>(null)
  const [form, setForm] = useState<RoleForm>(emptyForm())
  const [formError, setFormError] = useState<string | null>(null)
  const [formBusy, setFormBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<OrgRole | null>(null)

  const allPermissionKeys = useMemo(
    () => catalog.flatMap((group) => group.permissions.map((p) => p.key)),
    [catalog],
  )

  const load = async () => {
    setLoading(true)
    setError(null)
    const [rolesResult, catalogResult] = await Promise.all([listRoles(), getPermissionCatalog()])
    if (!rolesResult.success || !rolesResult.data) {
      setError(rolesResult.error || "Unable to load roles")
      setLoading(false)
      return
    }
    if (!catalogResult.success || !catalogResult.data) {
      setError(catalogResult.error || "Unable to load permission catalog")
      setLoading(false)
      return
    }
    setRoles(rolesResult.data)
    setCatalog(catalogResult.data)
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (role: OrgRole) => {
    setEditing(role)
    setForm({
      name: role.name,
      code: role.code,
      description: role.description ?? "",
      permissions: new Set(role.permissions),
    })
    setFormError(null)
    setFormOpen(true)
  }

  const togglePermission = (key: Permission, checked: boolean) => {
    setForm((prev) => {
      const next = new Set(prev.permissions)
      if (checked) next.add(key)
      else next.delete(key)
      return { ...prev, permissions: next }
    })
  }

  const togglePage = (group: PermissionCatalogGroup, checked: boolean) => {
    setForm((prev) => {
      const next = new Set(prev.permissions)
      for (const permission of group.permissions) {
        if (checked) next.add(permission.key)
        else next.delete(permission.key)
      }
      return { ...prev, permissions: next }
    })
  }

  const selectAll = (checked: boolean) => {
    setForm((prev) => ({
      ...prev,
      permissions: checked ? new Set(allPermissionKeys) : new Set(),
    }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormBusy(true)
    setFormError(null)

    const permissions = [...form.permissions]

    if (editing) {
      const result = await updateRole(editing.id, {
        name: form.name.trim(),
        description: form.description.trim() || null,
        permissions,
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

    const code = form.code.trim() || toCode(form.name)
    const result = await createRole({
      name: form.name.trim(),
      code,
      description: form.description.trim() || undefined,
      permissions,
    })
    setFormBusy(false)
    if (!result.success) {
      setFormError(result.error || "Create failed")
      return
    }
    setFormOpen(false)
    await load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const result = await deleteRole(deleteTarget.id)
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
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-foreground">Roles & Permissions</h2>
          </div>
          <Button
            size="sm"
            className="h-7 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={openCreate}
          >
            <Plus className="size-3" aria-hidden="true" />
            Create Role
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Create roles and choose exactly which pages and actions each role can access.
        </p>
        <Separator className="bg-border mb-4" />
        {error && <p className="mb-3 text-xs text-red">{error}</p>}

        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead className="text-foreground text-xs">Role</TableHead>
                <TableHead className="text-foreground text-xs">Code</TableHead>
                <TableHead className="text-foreground text-xs">Permissions</TableHead>
                <TableHead className="text-foreground text-xs">Users</TableHead>
                <TableHead className="text-foreground text-xs text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow className="border-border">
                  <TableCell colSpan={5} className="text-xs text-muted-foreground">
                    Loading roles…
                  </TableCell>
                </TableRow>
              )}
              {!loading &&
                roles.map((role) => (
                  <TableRow key={role.id} className="border-border">
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-medium text-foreground">{role.name}</span>
                        {role.isSystem && (
                          <Badge variant="outline" className="w-fit h-4 text-[9px]">
                            System
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] text-muted-foreground font-mono">{role.code}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {role.permissions.length} granted
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">{role.userCount}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-[10px]"
                          onClick={() => openEdit(role)}
                        >
                          <Pencil className="size-3 mr-1" aria-hidden="true" />
                          Edit
                        </Button>
                        {!role.isSystem && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[10px] text-red hover:text-red"
                            onClick={() => setDeleteTarget(role)}
                          >
                            <Trash2 className="size-3 mr-1" aria-hidden="true" />
                            Delete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="bg-card border-border text-card-foreground sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm">
              {editing ? `Edit role — ${editing.name}` : "Create role"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Toggle permissions per page. Users with this role only see what you allow.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="role-name" className="text-xs">
                  Role name
                </Label>
                <Input
                  id="role-name"
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value
                    setForm((prev) => ({
                      ...prev,
                      name,
                      code: editing ? prev.code : toCode(name),
                    }))
                  }}
                  className="h-8 text-xs bg-secondary border-border"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="role-code" className="text-xs">
                  Code
                </Label>
                <Input
                  id="role-code"
                  value={form.code}
                  onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  className="h-8 text-xs bg-secondary border-border font-mono"
                  disabled={!!editing}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role-desc" className="text-xs">
                Description
              </Label>
              <Input
                id="role-desc"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                className="h-8 text-xs bg-secondary border-border"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-xs">Page permissions</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-[10px] border-border"
                  onClick={() => selectAll(true)}
                >
                  Select all
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-[10px] border-border"
                  onClick={() => selectAll(false)}
                >
                  Clear
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {catalog.map((group) => {
                const pageKeys = group.permissions.map((p) => p.key)
                const selectedCount = pageKeys.filter((key) => form.permissions.has(key)).length
                const allSelected = selectedCount === pageKeys.length && pageKeys.length > 0
                const partial = selectedCount > 0 && !allSelected

                return (
                  <div key={group.pageKey} className="rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={allSelected ? true : partial ? "indeterminate" : false}
                          onCheckedChange={(checked) => togglePage(group, checked === true)}
                          aria-label={`Toggle all ${group.page}`}
                        />
                        <span className="text-xs font-semibold text-foreground">{group.page}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        {selectedCount}/{pageKeys.length}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {group.permissions.map((permission) => (
                        <label
                          key={permission.key}
                          className="flex items-start gap-2 rounded-md px-2 py-1.5 hover:bg-muted/40 cursor-pointer"
                        >
                          <Checkbox
                            checked={form.permissions.has(permission.key)}
                            onCheckedChange={(checked) =>
                              togglePermission(permission.key, checked === true)
                            }
                            className="mt-0.5"
                          />
                          <span className="flex flex-col">
                            <span className="text-[11px] text-foreground">{permission.label}</span>
                            <span className="text-[9px] text-muted-foreground font-mono">
                              {permission.key}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            {formError && <p className="text-xs text-red">{formError}</p>}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="h-8 text-xs border-border"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={formBusy}
                className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {formBusy ? "Saving…" : editing ? "Save role" : "Create role"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-card border-border text-card-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">Delete role?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              This permanently removes <span className="font-medium text-foreground">{deleteTarget?.name}</span>.
              Roles with assigned users cannot be deleted.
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
