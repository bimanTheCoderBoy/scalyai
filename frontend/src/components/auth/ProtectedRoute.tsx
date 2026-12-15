import { useEffect } from "react"
import { useAuth } from "@clerk/react"
import { Navigate, Outlet } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { setTokenGetter } from "@/api/client"
import { WorkspaceProvider } from "@/features/workspace/logic"
import { NotificationProvider } from "@/features/notifications/logic"

export function ProtectedRoute() {
  const { isLoaded, isSignedIn, getToken } = useAuth()

  useEffect(() => {
    setTokenGetter(() => getToken({ template: "dev" }))

  }, [getToken])

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!isSignedIn && location.pathname !== "/sso-callback") {
    return <Navigate to="/login" />
  }

  /**
   * Why here: SSE and REST only run when the user is signed in; 
   * same place setTokenGetter runs.
   */
  return (
    <WorkspaceProvider>
      <NotificationProvider>
        <Outlet />
      </NotificationProvider>
    </WorkspaceProvider>
  )
}
