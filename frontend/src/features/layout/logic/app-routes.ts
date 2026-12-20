/**
 * Single source of truth for app paths — keep in sync with `src/router.tsx`.
 */
export const AUTH_ROUTES = {
  login: "/login",
  signup: "/signup",
  ssoCallback: "/sso-callback",
} as const

export const APP_ROUTES = {
  dashboard: "/",
  leads: "/leads",
  conversations: "/conversations",
  activity: "/activity",
  settings: "/settings",
  getStarted: "/get-started",
  profile: "/profile",
  myBusiness: "/my-business",
} as const

/** Paths rendered inside `DashboardLayout` (excludes onboarding). */
export const DASHBOARD_APP_PATHS = [
  APP_ROUTES.dashboard,
  APP_ROUTES.leads,
  APP_ROUTES.conversations,
  APP_ROUTES.activity,
  APP_ROUTES.settings,
  APP_ROUTES.profile,
  APP_ROUTES.myBusiness,
] as const

/**
 * Whether the dashboard may render this path when the user has no business yet.
 * @param pathname - `location.pathname` from the router.
 */
export function isDashboardPathWithoutBusinessRequirement(pathname: string): boolean {
  if (
    pathname === APP_ROUTES.settings ||
    pathname === APP_ROUTES.myBusiness ||
    pathname === APP_ROUTES.profile
  ) {
    return true
  }
  return (
    pathname.startsWith(`${APP_ROUTES.profile}/`) ||
    pathname.startsWith(`${APP_ROUTES.myBusiness}/`)
  )
}
