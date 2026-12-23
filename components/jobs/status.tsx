import type { JobStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

export const STATUS_META: Record<
  JobStatus,
  { label: string; text: string; bg: string; tint: string; meaning: string }
> = {
  queued: {
    label: "Queued",
    text: "text-queued",
    bg: "bg-queued",
    tint: "border-queued/25 bg-queued/10",
    meaning: "Waiting for a worker",
  },
  active: {
    label: "Active",
    text: "text-active",
    bg: "bg-active",
    tint: "border-active/25 bg-active/10",
    meaning: "Running now",
  },
  retrying: {
    label: "Retrying",
    text: "text-retrying",
    bg: "bg-retrying",
    tint: "border-retrying/25 bg-retrying/10",
    meaning: "Failed, waiting for its next attempt",
  },
  completed: {
    label: "Completed",
    text: "text-completed",
    bg: "bg-completed",
    tint: "border-completed/25 bg-completed/10",
    meaning: "Finished with a result",
  },
  failed: {
    label: "Failed",
    text: "text-failed",
    bg: "bg-failed",
    tint: "border-failed/25 bg-failed/10",
    meaning: "Stopped by an error that retrying can't fix",
  },
  dead: {
    label: "Dead",
    text: "text-failed",
    bg: "bg-failed",
    tint: "border-failed/25 bg-failed/10",
    meaning: "Used up every attempt",
  },
  cancelled: {
    label: "Cancelled",
    text: "text-cancelled",
    bg: "bg-cancelled",
    tint: "border-cancelled/25 bg-cancelled/10",
    meaning: "Stopped on request",
  },
}

/** Each state has its own shape, so it reads without relying on colour. */
export function StatusIcon({
  status,
  className,
}: {
  status: JobStatus
  className?: string
}) {
  const ring = <circle cx="8" cy="8" r="6" />
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-4 shrink-0", STATUS_META[status].text, className)}
    >
      {status === "queued" && (
        <circle cx="8" cy="8" r="6" strokeDasharray="2 2.7" />
      )}
      {status === "active" && (
        <>
          <circle cx="8" cy="8" r="6" opacity="0.3" />
          <path
            d="M8 2a6 6 0 0 1 6 6"
            className="origin-center animate-spin [transform-box:view-box]"
          />
        </>
      )}
      {status === "retrying" && (
        <>
          <path d="M13.6 6A6 6 0 1 0 14 8.6" />
          <path d="M14 2.6V6h-3.4" />
        </>
      )}
      {status === "completed" && (
        <>
          <circle cx="8" cy="8" r="6.9" fill="currentColor" stroke="none" />
          <path d="m5.2 8.2 2 2 3.6-4.1" stroke="var(--background)" />
        </>
      )}
      {status === "failed" && (
        <>
          {ring}
          <path d="m6 6 4 4m0-4-4 4" />
        </>
      )}
      {status === "dead" && (
        <>
          <circle cx="8" cy="8" r="6.9" fill="currentColor" stroke="none" />
          <path d="m6 6 4 4m0-4-4 4" stroke="var(--background)" />
        </>
      )}
      {status === "cancelled" && (
        <>
          {ring}
          <path d="m4 12 8-8" />
        </>
      )}
    </svg>
  )
}

export function StatusBadge({
  status,
  className,
}: {
  status: JobStatus
  className?: string
}) {
  const meta = STATUS_META[status]
  return (
    <span
      title={meta.meaning}
      className={cn(
        "inline-flex h-6 w-fit items-center gap-1.5 rounded-full border pr-2.5 pl-1.5 text-xs font-medium",
        meta.tint,
        className
      )}
    >
      <StatusIcon status={status} className="size-3.5" />
      {meta.label}
    </span>
  )
}
