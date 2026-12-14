"use client"

import { useState } from "react"
import { Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { deleteBusinessMember, patchBusinessMember } from "@/api/business"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { BusinessMember, BusinessUserRole } from "@/schemas/business"
import { ConfirmDialog } from "@/components/confirm-dialog"

const ROLES: BusinessUserRole[] = ["owner", "admin", "member"]

type Props = {
  businessId: number
  member: BusinessMember
  canManage: boolean
  isCurrentUser: boolean
  onChanged: () => void
}

export function BusinessMemberRow({
  businessId,
  member,
  canManage,
  isCurrentUser,
  onChanged,
}: Props) {
  const [busy, setBusy] = useState(false)
  const [ removeOpen, setRemoveOpen ] = useState(false)
  const memberLabel = member.name || member.email || "this member"

  async function handleRoleChange(nextRole: string) {
    const role = nextRole as BusinessUserRole
    if (role === member.role) return

    setBusy(true)
    try {
      await patchBusinessMember(businessId, member.id, { role })
      toast.success("Member role updated")
      onChanged()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update role"
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  async function handleConfirmRemove() {
    setBusy(true)
    try {
      await deleteBusinessMember(businessId, member.id)
      toast.success("Member removed")
      onChanged()
      setRemoveOpen(false)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to remove member"
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  const showActions = canManage && !isCurrentUser

  return (
    <>
    <li className="grid grid-cols-1 items-center gap-3 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <p className="font-medium">
          {member.name}
          {isCurrentUser ? (
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              (you)
            </span>
          ) : null}
        </p>
        <p className="truncate text-xs text-muted-foreground">{member.email}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-self-end">
        {showActions ? (
          <>
            <Select
              value={member.role}
              onValueChange={(v) => void handleRoleChange(v)}
              disabled={busy}
            >
              <SelectTrigger size="sm" className="w-[7.5rem] capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r} className="capitalize">
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={busy}
              aria-label={`Remove ${member.name}`}
              onClick={() => setRemoveOpen(true)}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Trash2 className="size-4" aria-hidden />
              )}
            </Button>
          </>
        ) : (
          <Badge variant="outline" className="w-fit capitalize">
            {member.role}
          </Badge>
        )}
      </div>
    </li>

    <ConfirmDialog
      open={removeOpen}
      onOpenChange={setRemoveOpen}
      title="Remove this member?"
      description={
        <>
          Remove {memberLabel} from this business? They will lose access.
        </>
      }
      confirmLabel="Remove"
      busy={busy}
      onConfirm={handleConfirmRemove}
    />
    </>
  )
}