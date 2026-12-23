import type { Metadata } from "next"
import { Suspense } from "react"

import { CredentialsForm } from "@/components/auth/credentials-form"

export const metadata: Metadata = { title: "Log in" }

export default function Page() {
  return (
    <Suspense>
      <CredentialsForm mode="login" />
    </Suspense>
  )
}
