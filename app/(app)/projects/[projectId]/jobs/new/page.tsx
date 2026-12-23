import type { Metadata } from "next"
import { Suspense } from "react"

import { NewJobView } from "@/components/jobs/new-job-view"

export const metadata: Metadata = { title: "New job" }

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  return (
    <Suspense>
      <NewJobView projectId={projectId} />
    </Suspense>
  )
}
