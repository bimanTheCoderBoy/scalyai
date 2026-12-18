"use client"

import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CenteredOverlayDialog } from "@/features/invitations/components/centered-overlay-dialog"
import { useInvitationActions } from "@/features/invitations/logic/use-invitation-actions"
import { mapInviteEmailError } from "@/features/invitations/logic/invitations-utils"
import type { BusinessUserRole } from "@/schemas/business"
import { INVITABLE_ROLES } from "@/schemas/invitations"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  businessId: number
  businessName: string
  /** Refetch sent invitations after a successful send. */
  onSent?: () => void | Promise<void>
}

/**
 * Modal to invite an existing ScalyAI user by email (`POST /invitations/send`).
 */
export function InviteMemberDialog({
  open,
  onOpenChange,
  businessId,
  businessName,
  onSent,
}: Props) {
  const { busy, send } = useInvitationActions({ onSuccess: onSent })
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<BusinessUserRole>("member")
  const [fieldError, setFieldError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) {
      setEmail("")
      setRole("member")
      setFieldError(null)
    }
  }, [open])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setFieldError("Email is required.")
      return
    }
    setFieldError(null)
    try {
      await send(
        {
          business_id: businessId,
          to_user_email: trimmed,
          role,
        },
        businessName
      )
      onOpenChange(false)
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Failed to send invite"
      setFieldError(mapInviteEmailError(raw))
    }
  }

  return (
    <CenteredOverlayDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Invite to ${businessName}`}
      description="Enter the email of a user who already has a ScalyAI account."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Close
          </Button>
          <Button
            type="submit"
            form="invite-member-form"
            disabled={busy}
          >
            {busy ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                Sending…
              </>
            ) : (
              "Send invite"
            )}
          </Button>
        </>
      }
    >
      <form id="invite-member-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="invite-email">Email address</Label>
          <Input
            id="invite-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value.toLowerCase())
              setFieldError(null)
            }}
            aria-invalid={fieldError != null}
            aria-describedby={fieldError ? "invite-email-error" : undefined}
            placeholder="name@company.com"
          />
          {fieldError ? (
            <p id="invite-email-error" className="text-sm text-destructive">
              {fieldError}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="invite-role">Role</Label>
          <Select
            value={role}
            onValueChange={(v) => setRole(v as BusinessUserRole)}
          >
            <SelectTrigger id="invite-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INVITABLE_ROLES.map((r) => (
                <SelectItem key={r} value={r} className="capitalize">
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </form>
    </CenteredOverlayDialog>
  )
}