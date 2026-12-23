import type { Metadata } from "next"

import { OverviewView } from "@/components/app/overview-view"

export const metadata: Metadata = { title: "Overview" }

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  return <OverviewView projectId={projectId} />
}
