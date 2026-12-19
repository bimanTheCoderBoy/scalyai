import { APP_ROUTES } from "@/features/layout/logic/app-routes"

/** One entry in a settings-style side nav (profile, my business, etc.). */
export type SectionNavItem = {
  id: string
  label: string
  to: string
  /** When true, NavLink only matches the exact path (not child routes). */
  end?: boolean
  /** Shows pending received invitation count when greater than zero. */
  showPendingBadge?: boolean
}

/** Side nav for `/my-business` — extend here when adding more sections. */
export const MY_BUSINESS_SECTIONS: readonly SectionNavItem[] = [
  {
    id: "my-business",
    label: "My Business",
    to: APP_ROUTES.myBusiness,
    end: true,
  },
  {
    id: "invitations",
    label: "Invitations",
    to: `${APP_ROUTES.myBusiness}/invites`,
    showPendingBadge: true,
  },
]