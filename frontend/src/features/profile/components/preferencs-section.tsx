import { Link } from "react-router-dom"
import { APP_ROUTES } from "@/features/layout/logic/app-routes"
import { ThemePreferenceSection } from "./theme-preference-section"

export function ProfilePreferencesSection() {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Preferences</h2>
      <p className="text-sm text-muted-foreground">
        Notification and display preferences will live here. Workspace-wide options
        are still under{" "}
        <Link to={APP_ROUTES.settings} className="text-primary hover:underline">
          Settings
        </Link>
        .
      </p>
      <ThemePreferenceSection />
    </div>
  )
}