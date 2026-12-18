import { Link } from "react-router-dom"
import { ThemePreferenceSection } from "@/features/profile/components/theme-preference-section"

export default function Settings() {
  return (
    <>
    <div className="mb-6">
      <h1 className="text-xl font-semibold">Settings</h1>
      <p className="text-sm text-muted-foreground mt-1">
        Configure your workspace and integrations
      </p>
    </div>
    <div className="space-y-6">
      <ThemePreferenceSection />
    </div>

  
    </>
    
  )
}
