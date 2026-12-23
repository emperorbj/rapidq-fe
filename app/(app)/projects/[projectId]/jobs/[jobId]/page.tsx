import type { Metadata } from "next"

import { JobDetailView } from "@/components/jobs/job-detail-view"

export const metadata: Metadata = { title: "Job" }

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string; jobId: string }>
}) {
  const { projectId, jobId } = await params
  return <JobDetailView projectId={projectId} jobId={jobId} />
}
