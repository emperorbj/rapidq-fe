import {
  DatabaseIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  MailIcon,
} from "lucide-react"

import type { WorkerType } from "@/lib/catalog"

const ICONS = {
  data: DatabaseIcon,
  documents: FileTextIcon,
  images: ImageIcon,
  email: MailIcon,
}

/** Which kind of worker runs a job. Unknown types still get a tile. */
export function WorkerIcon({ worker }: { worker: WorkerType | undefined }) {
  const Icon = worker ? ICONS[worker] : LayersIcon
  return (
    <span
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-surface-2 text-muted-foreground"
    >
      <Icon className="size-4" />
    </span>
  )
}
