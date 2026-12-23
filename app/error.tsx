"use client"

import * as React from "react"

import { ErrorState } from "@/components/app/states"

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <ErrorState
      error={new Error("Something broke while drawing this page.")}
      onRetry={retry}
      className="min-h-svh"
    />
  )
}
