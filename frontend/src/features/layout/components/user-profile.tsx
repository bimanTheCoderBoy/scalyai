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
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { APP_ROUTES } from "@/features/layout/logic"

type UserProfileProps = {
  /** Sidebar footer uses menu-button layout; compact is a round avatar for the top bar. */
  variant?: "sidebar" | "compact"
}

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

/** Account menu: profile, business, settings, and sign out. */
export function UserProfile({ variant = "compact" }: UserProfileProps) {
  const { user } = useUser()
  const { signOut } = useClerk()
  const { isMobile, state } = useSidebar()

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress ??
    ""

  const displayName = user?.fullName ?? user?.username ?? email

  const menuContent = (
    <>
      {/* <DropdownMenuLabel className="font-normal">
        <div className="flex flex-col gap-0.5">
          <span className="truncate text-sm font-medium">{displayName}</span>
          {email ? (
            <span className="truncate text-xs text-muted-foreground">
              {email}
            </span>
          ) : null}
        </div>
      </DropdownMenuLabel> */}

      {/* <DropdownMenuSeparator /> */}

      <DropdownMenuItem asChild>
        <Link to={APP_ROUTES.profile} className="cursor-pointer">
          <UserRound className="size-4" />
          User Profile
        </Link>
      </DropdownMenuItem>

      <DropdownMenuItem asChild>
        <Link to={APP_ROUTES.myBusiness} className="cursor-pointer">
          <Building className="size-4" />
          My Business
        </Link>
      </DropdownMenuItem>

      <DropdownMenuItem asChild>
        <Link to={APP_ROUTES.settings} className="cursor-pointer">
          <Settings className="size-4" />
          Settings
        </Link>
      </DropdownMenuItem>

      <DropdownMenuSeparator />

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
    </>
  )

  const avatar = (
    <Avatar className="size-8 shrink-0 rounded-lg">
      {user?.imageUrl ? (
        <AvatarImage src={user.imageUrl} alt={displayName ?? "Account"} />
      ) : null}
      <AvatarFallback className="rounded-lg bg-primary/15 text-xs text-primary">
        {userInitials(displayName, email)}
      </AvatarFallback>
    </Avatar>
  )

  if (variant === "sidebar") {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                tooltip={displayName || "Account"}
              >
                {avatar}
                <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-medium">{displayName}</span>
                  {email ? (
                    <span className="truncate text-xs text-muted-foreground">
                      {email}
                    </span>
                  ) : null}
                </div>
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-56 rounded-lg"
              side={isMobile ? "bottom" : state === "collapsed" ? "right" : "top"}
              align="end"
              sideOffset={4}
            >
              {menuContent}
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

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
                {avatar}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>

          <TooltipContent side="bottom" align="center">
            Account
          </TooltipContent>
        </Tooltip>

        <DropdownMenuContent align="end" className="w-56">
          {menuContent}
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  )
}