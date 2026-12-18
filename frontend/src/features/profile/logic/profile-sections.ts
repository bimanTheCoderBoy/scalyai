import { APP_ROUTES } from "@/features/layout/logic/app-routes"

export const PROFILE_SECTIONS = [
  { id: "account", label: "Account", to: `${APP_ROUTES.profile}/account` },
  {
    id: "my-business",
    label: "My Business",
    to: `${APP_ROUTES.profile}/my-business`,
  },
  {
    id: "invitations",
    label: "Invitations",
    to: `${APP_ROUTES.profile}/invitations`,
    showPendingBadge: true,
  },
  // {
  //   id: "preferences",
  //   label: "Preferences",
  //   to: `${APP_ROUTES.profile}/preferences`,
  // },
] as const