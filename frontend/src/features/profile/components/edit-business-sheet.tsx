"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { patchBusiness } from "@/api/business"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"
import type { BusinessDetails } from "@/schemas/business"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  business: BusinessDetails
  onUpdated?: () => void
}

export function EditBusinessSheet({
  open,
  onOpenChange,
  business,
  onUpdated,
}: Props) {
  const { applyBusinessDetails } = useWorkspace()
  const [name, setName] = useState(business.name)
  const [industry, setIndustry] = useState(business.industry)
  const [description, setDescription] = useState(business.description)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setName(business.name)
      setIndustry(business.industry)
      setDescription(business.description)
    }
  }, [open, business])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      toast.warning("Business name is required")
      return
    }

    setSubmitting(true)
    try {
      const updated = await patchBusiness(business.id, {
        name: trimmedName,
        industry: industry.trim() || "General",
        description: description.trim(),
      })
      applyBusinessDetails(updated)
      toast.success("Business updated")
      onOpenChange(false)
      onUpdated?.()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update business"
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit business</SheetTitle>
          <SheetDescription>
            Update name, industry, and description for this workspace.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex flex-1 flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="edit-biz-name">Name</Label>
            <Input
              id="edit-biz-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-biz-industry">Industry</Label>
            <Input
              id="edit-biz-industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-biz-desc">Description</Label>
            <Textarea
            id="edit-biz-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="min-h-24 max-h-[40vh] w-full resize-y overflow-y-auto overflow-x-hidden"
            />
          </div>

          <SheetFooter className="px-0">
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                  Saving…
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}