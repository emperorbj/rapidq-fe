"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { useMe } from "@/lib/queries"
import { useToken } from "@/lib/session"

/**
 * Sends signed-out visitors to /login and unverified accounts to /verify.
 * This is navigation, not security: the API checks the token on every request.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const token = useToken()
  const me = useMe()
  const unverified = Boolean(me.data && !me.data.email_verified_at)

  React.useEffect(() => {
    if (token === null) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    } else if (unverified) {
      router.replace("/verify")
    }
  }, [token, unverified, pathname, router])

  // While the server renders, token is undefined and pages show their skeletons
  if (token === null || unverified) return null
  return children
}
