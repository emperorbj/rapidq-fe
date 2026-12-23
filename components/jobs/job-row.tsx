"use client"

import Link from "next/link"

import { StatusBadge, StatusIcon } from "@/components/jobs/status"
import { WorkerIcon } from "@/components/jobs/worker-icon"
import { Skeleton } from "@/components/ui/skeleton"
import { findJobType } from "@/lib/catalog"
import {
  formatAgo,
  formatDateTime,
  formatDuration,
  secondsBetween,
  useNow,
} from "@/lib/format"
import type { JobStatus, JobSummary } from "@/lib/types"
import { cn } from "@/lib/utils"

// One column template for the header, the rows and their skeletons
const GRID =
  "grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-4 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_7.5rem_5rem_5rem_5.5rem_5.5rem]"

/** Run time of the latest attempt; counts up while the job is running. */
export function RunTime({
  job,
}: {
  job: {
    status: JobStatus
    started_at: string | null
    completed_at: string | null
  }
}) {
  const now = useNow()
  if (job.status === "active" && job.started_at) {
    return (
      <>
        {formatDuration(
          Math.max(0, Math.round((now - Date.parse(job.started_at)) / 1000))
        )}
      </>
    )
  }
  return <>{formatDuration(secondsBetween(job.started_at, job.completed_at))}</>
}

export function TimeAgo({ iso }: { iso: string }) {
  const now = useNow()
  return (
    <time dateTime={iso} title={formatDateTime(iso)}>
      {formatAgo(iso, now)}
    </time>
  )
}

export function JobListHeader() {
  return (
    <div className={cn(GRID, "h-9 border-b text-xs text-muted-foreground")}>
      <span>Job</span>
      <span className="hidden md:block">Status</span>
      <span className="hidden md:block">Priority</span>
      <span className="hidden text-right md:block">Attempts</span>
      <span className="hidden text-right md:block">Run time</span>
      <span className="text-right">Created</span>
    </div>
  )
}

export function JobRow({
  projectId,
  job,
}: {
  projectId: string
  job: JobSummary
}) {
  return (
    <Link
      href={`/projects/${projectId}/jobs/${job.id}`}
      className={cn(
        GRID,
        "h-14 text-sm transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent"
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <WorkerIcon worker={findJobType(job.type)?.worker} />
        <StatusIcon status={job.status} className="md:hidden" />
        <span className="truncate font-data">{job.type}</span>
        <span className="hidden font-data text-muted-foreground lg:inline">
          {job.id.slice(0, 8)}
        </span>
      </span>
      <span className="hidden md:block">
        <StatusBadge status={job.status} />
      </span>
      <span
        className={cn(
          "hidden capitalize md:block",
          job.priority === "normal" || job.priority === "low"
            ? "text-muted-foreground"
            : "font-medium"
        )}
      >
        {job.priority}
      </span>
      <span className="hidden text-right text-muted-foreground md:block">
        {job.attempts} of {job.max_attempts}
      </span>
      <span className="hidden text-right text-muted-foreground md:block">
        <RunTime job={job} />
      </span>
      <span className="text-right whitespace-nowrap text-muted-foreground">
        <TimeAgo iso={job.created_at} />
      </span>
    </Link>
  )
}

const TYPE_WIDTHS = ["w-32", "w-44", "w-28", "w-36", "w-40"]

export function JobRowsSkeleton({ rows }: { rows: number }) {
  return (
    <div className="divide-y" aria-busy aria-label="Loading jobs">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={cn(GRID, "box-content h-14")}>
          <span className="flex items-center gap-3">
            <Skeleton className="size-8 shrink-0 rounded-lg" />
            <Skeleton className="size-4 shrink-0 rounded-full md:hidden" />
            <Skeleton className={cn("h-3.5", TYPE_WIDTHS[index % 5])} />
            <Skeleton className="hidden h-3.5 w-14 lg:block" />
          </span>
          <Skeleton className="hidden h-6 w-24 rounded-full md:block" />
          <Skeleton className="hidden h-3.5 w-12 md:block" />
          <Skeleton className="ml-auto hidden h-3.5 w-10 md:block" />
          <Skeleton className="ml-auto hidden h-3.5 w-9 md:block" />
          <Skeleton className="ml-auto h-3.5 w-14" />
        </div>
      ))}
    </div>
  )
}
