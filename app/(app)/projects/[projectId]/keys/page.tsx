import type { Metadata } from "next"

import { KeysView } from "@/components/app/keys-view"

export const metadata: Metadata = { title: "API keys" }

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  return <KeysView projectId={projectId} />
}
