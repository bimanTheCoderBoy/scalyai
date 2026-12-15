import { useUser } from "@clerk/react"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"

export function ProfileAccountSection() {
    const { user: clerkUser } = useUser()
    const { user } = useWorkspace()

    const displayName = 
            clerkUser?.fullName ?? user?.name ?? clerkUser?.primaryEmailAddress?.emailAddress ?? "-"

    const email = 
        clerkUser?.primaryEmailAddress?.emailAddress ?? user?.email ?? "-"

        return (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Account</h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
                <dt className="text-muted-foreground">Name</dt>
                <dd>{displayName}</dd>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="break-all">{email}</dd>
                {user ? (
                  <>
                    <dt className="text-muted-foreground">Member since</dt>
                    <dd>{new Date(user.created_at).toLocaleDateString()}</dd>
                  </>
                ) : null}
              </dl>
            </div>
          )
        }