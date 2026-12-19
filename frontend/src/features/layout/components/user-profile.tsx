import { useClerk, useUser } from "@clerk/react"
import { Building, LogOut, Settings, UserRound } from "lucide-react"
import { Link } from "react-router-dom"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { APP_ROUTES } from "@/features/layout/logic"

/** Two-letter avatar fallback from display name or email. */
function userInitials(
  name: string | null | undefined,
  email: string | undefined
) {
  if (name?.trim()) {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }
  if (email) {
    return email.slice(0, 2).toUpperCase()
  }
  return "SA"
}

/** Top-bar account menu: profile, business, settings, and sign out. */
export function UserProfile() {
  const { user } = useUser()
  const { signOut } = useClerk()

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress ??
    ""

  const displayName = user?.fullName ?? user?.username ?? email
  return (
    <TooltipProvider>
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative size-9 rounded-full p-0"
                aria-label="Open account menu"
              >
                <Avatar className="size-8">
                  {user?.imageUrl ? (
                    <AvatarImage
                      src={user.imageUrl}
                      alt={displayName ?? "Account"}
                    />
                  ) : null}
                  <AvatarFallback className="bg-primary/15 text-xs text-primary">
                    {userInitials(displayName, email)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>

          <TooltipContent side="bottom" align="center">
            Account
          </TooltipContent>
        </Tooltip>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-0.5">
              <span className="truncate text-sm font-medium">
                {displayName}
              </span>
              {email ? (
                <span className="truncate text-xs text-muted-foreground">
                  {email}
                </span>
              ) : null}
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          {/* User Profile */}
          <DropdownMenuItem asChild>
            <Link to={APP_ROUTES.profile} className="cursor-pointer">
              <UserRound className="size-4" />
              User Profile
            </Link>
          </DropdownMenuItem>

          {/* My Business */}
          <DropdownMenuItem asChild>
            <Link to={APP_ROUTES.myBusiness} className="cursor-pointer">
              <Building className="size-4" />
              My Business
            </Link>
          </DropdownMenuItem>

          {/* Settings */}
          <DropdownMenuItem asChild>
            <Link to={APP_ROUTES.settings} className="cursor-pointer">
              <Settings className="size-4" />
              Settings
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Sign Out */}
          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer"
            onSelect={() => {
              void signOut({ redirectUrl: "/login" })
            }}
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  )

}