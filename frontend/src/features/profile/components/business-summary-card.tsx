import { Building2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { BusinessMembership } from "@/schemas/business"
import { cn } from "@/lib/utils"

type BusinessSummaryCardProps = {
  membership: BusinessMembership
  selected: boolean
  isActive: boolean
  onSelect: () => void
}

export function BusinessSummaryCard({
  membership,
  selected,
  isActive,
  onSelect,
}: BusinessSummaryCardProps) {
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        "h-full w-full cursor-pointer transition-colors hover:bg-muted/40",
        selected && "border-primary ring-1 ring-primary/30"
      )}
    >
      <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-2">
        <Building2
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <CardTitle className="truncate text-base">{membership.name}</CardTitle>
          <CardDescription className="line-clamp-2">
            {membership.description || "No description"}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2 pt-0">
        <Badge variant="secondary">{membership.industry || "General"}</Badge>
        <Badge variant="outline" className="capitalize">
          {membership.role}
        </Badge>
        {isActive ? <Badge>Active workspace</Badge> : null}
      </CardContent>
    </Card>
  )
}