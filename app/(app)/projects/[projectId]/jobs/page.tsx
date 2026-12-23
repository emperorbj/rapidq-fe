import type { Metadata } from "next"
import { Suspense } from "react"

import { JobsView } from "@/components/jobs/jobs-view"

export const metadata: Metadata = { title: "Jobs" }

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  return (
    <Suspense>
      <JobsView projectId={projectId} />
    </Suspense>
  )
}
