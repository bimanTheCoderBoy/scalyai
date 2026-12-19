import { APP_ROUTES } from "@/features/layout/logic/app-routes"
import type { SectionNavItem } from "@/features/profile/logic/my-business-sections"

/** Side nav for `/profile` when using nested profile routes. */
export const PROFILE_SECTIONS: readonly SectionNavItem[] = [
  {
    id: "account",
    label: "Account",
    to: APP_ROUTES.profile,
    end: true,
  },
]