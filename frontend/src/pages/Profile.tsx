import { ProfileShell } from "@/features/profile/components/profile-shell"

export default function Profile() {
  return (
    <div className="flex h-[calc(100dvh-7.5rem)] w-full max-w-7xl flex-col gap-4 overflow-hidden">      
        <header className="shrink-0">
            <h1 className="text-xl font-semibold">User profile</h1>
            <p className="text-sm text-muted-foreground">
              Account details and businesses you belong to
        </p>
      </header>
      <ProfileShell />
    </div>
  )
}