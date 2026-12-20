import { SectionShell } from "@/features/profile/components/section-shell"
import { MY_BUSINESS_SECTIONS } from "@/features/profile/logic/my-business-sections"

/** Page shell for `/my-business` nested routes (business list and invitations). */
export default function MyBusiness() {
  return (
    <div className="flex h-[calc(100dvh-7.5rem)] w-full max-w-7xl flex-col gap-4 overflow-hidden">
      <header className="shrink-0">
        <h1 className="text-xl font-semibold tracking-tight">My business</h1>
        <p className="text-sm text-muted-foreground">
          Businesses you belong to and invitations
        </p>
      </header>
      {/* Section shell  */}
      <SectionShell
        sections={MY_BUSINESS_SECTIONS}
        navAriaLabel="My Business sections"
      />
    </div>
  )
}