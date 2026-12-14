import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BusinessInviteStatus } from "@/schemas/invitations"

const statusStyles: Record<BusinessInviteStatus, string> = {
  pending: "bg-amber-500/15 text-amber-900 dark:text-amber-200",
  accepted: "bg-primary/15 text-primary",
  rejected: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
}

type Props = {
  status: BusinessInviteStatus
  className?: string
}

/** Theme-aware status label for invitation list rows. */
export function InvitationStatusBadge({ status, className }: Props) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent capitalize",
        statusStyles[status],
        className
      )}
    >
      {status}
    </Badge>
  )
}