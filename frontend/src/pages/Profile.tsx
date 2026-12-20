import { SectionShell } from "@/features/profile/components/section-shell"
import { PROFILE_SECTIONS } from "@/features/profile/logic/profile-sections"

/** Page shell for `/profile` nested routes. */
export default function Profile() {
  return (
    <div className="flex h-[calc(100dvh-7.5rem)] w-full max-w-7xl flex-col gap-4 overflow-hidden">
      <header className="shrink-0">
        <h1 className="text-xl font-semibold tracking-tight">User profile</h1>
        <p className="text-sm text-muted-foreground">Account details</p>
      </header>
      <SectionShell sections={PROFILE_SECTIONS} navAriaLabel="Profile sections" />
    </div>
  )
}