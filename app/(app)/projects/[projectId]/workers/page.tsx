import type { Metadata } from "next"

import { WorkersView } from "@/components/app/workers-view"

export const metadata: Metadata = { title: "Workers" }

export default function Page() {
  return <WorkersView />
}
