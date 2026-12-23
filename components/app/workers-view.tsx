"use client"

import * as React from "react"
import { motion } from "motion/react"
import { CpuIcon } from "lucide-react"

import { PageHeader } from "@/components/app/project-shell"
import { EmptyState, ErrorState } from "@/components/app/states"
import { TimeAgo } from "@/components/jobs/job-row"
import { Skeleton } from "@/components/ui/skeleton"
import { CATALOG, WORKER_LABELS, type WorkerType } from "@/lib/catalog"
import { formatNumber, plural } from "@/lib/format"
import { useWorkers } from "@/lib/queries"
import type { LaneDepth, WorkerStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

// The minimum height fits four run outcomes, so rows don't grow as they load
const ROW =
  "panel grid lg:min-h-45 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)_15rem]"
const LANE_ROW =
  "grid h-8 grid-cols-[6rem_1fr_9.5rem] items-center gap-3 text-sm"
const LANES = [
  { id: "high", label: "High" },
  { id: "standard", label: "Standard" },
  { id: "dlq", label: "Undeliverable" },
] as const
// One block per waiting message up to this many; the number carries the rest
const MAX_BLOCKS = 24

const total = (lane: LaneDepth) => lane.waiting + lane.in_flight + lane.delayed

function LaneMeter({
  lane,
  isDlq,
}: {
  lane: LaneDepth | null
  isDlq: boolean
}) {
  if (!lane)
    return (
      <span className="text-muted-foreground">
        Couldn&apos;t read this queue
      </span>
    )
  const filled = Math.min(total(lane), MAX_BLOCKS)
  const running = Math.min(lane.in_flight, filled)
  return (
    <span aria-hidden className="flex h-3 gap-0.5 overflow-hidden">
      {Array.from({ length: MAX_BLOCKS }, (_, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.012 }}
          className={cn(
            "h-full max-w-3 flex-1 rounded-[3px]",
            index >= filled
              ? "bg-muted"
              : isDlq
                ? "bg-failed"
                : index < running
                  ? "bg-active"
                  : "bg-queued"
          )}
        />
      ))}
    </span>
  )
}

function laneText(lane: LaneDepth, isDlq: boolean) {
  if (isDlq) return total(lane) ? formatNumber(total(lane)) : "None"
  const parts = [
    lane.waiting && `${formatNumber(lane.waiting)} waiting`,
    lane.in_flight && `${formatNumber(lane.in_flight)} in flight`,
    lane.delayed && `${formatNumber(lane.delayed)} delayed`,
  ].filter(Boolean)
  return parts.join(", ") || "Empty"
}

function WorkerRow({ worker }: { worker: WorkerStatus }) {
  const types = CATALOG.filter(
    (type) => type.worker === worker.worker_type
  ).length
  const outcomes = Object.entries(worker.outcomes_last_hour).toSorted(
    (a, b) => b[1] - a[1]
  )

  return (
    <div className={ROW}>
      <div>
        <h2 className="font-display text-xl leading-8">
          {WORKER_LABELS[worker.worker_type as WorkerType] ??
            worker.worker_type}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {worker.running_jobs
            ? `${plural(worker.running_jobs, "job")} running`
            : worker.last_seen_at
              ? "Idle"
              : "Hasn't run yet"}
        </p>
        <p className="text-sm text-muted-foreground">
          {worker.last_seen_at ? (
            <>
              Last seen <TimeAgo iso={worker.last_seen_at} />
            </>
          ) : (
            `Handles ${plural(types, "job type")}`
          )}
        </p>
      </div>
      <div>
        {worker.queues ? (
          LANES.map(({ id, label }) => {
            const lane = worker.queues![id]
            return (
              <div key={id} className={LANE_ROW}>
                <span className="text-muted-foreground">{label}</span>
                <LaneMeter lane={lane} isDlq={id === "dlq"} />
                <span className="text-right">
                  {lane && laneText(lane, id === "dlq")}
                </span>
              </div>
            )
          })
        ) : (
          <p className="flex h-24 items-center text-sm text-muted-foreground">
            Queue depth is unavailable: this API has no SQS queues configured.
          </p>
        )}
      </div>
      <div className="text-sm">
        <p className="flex h-8 items-center justify-between">
          <span className="text-muted-foreground">Runs in the last hour</span>
          <span className="font-medium">
            {formatNumber(worker.invocations_last_hour)}
          </span>
        </p>
        <ul>
          {outcomes.map(([outcome, count]) => (
            <li
              key={outcome}
              className="flex h-6 items-center justify-between text-muted-foreground"
            >
              <span className="first-letter:uppercase">
                {outcome.replaceAll("_", " ")}
              </span>
              <span className="tabular-nums">{formatNumber(count)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function WorkerRowSkeleton() {
  return (
    <div className={ROW}>
      <div>
        <Skeleton className="my-1 h-6 w-28" />
        <Skeleton className="mt-3 h-3.5 w-20" />
        <Skeleton className="mt-2 h-3.5 w-32" />
      </div>
      <div>
        {LANES.map(({ id }) => (
          <div key={id} className={LANE_ROW}>
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3 w-full max-w-83" />
            <Skeleton className="ml-auto h-3.5 w-18" />
          </div>
        ))}
      </div>
      <div>
        <div className="flex h-8 items-center justify-between">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3.5 w-6" />
        </div>
        <div className="flex h-6 items-center justify-between">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-6" />
        </div>
      </div>
    </div>
  )
}

export function WorkersView() {
  const { data: workers, isError, error, refetch } = useWorkers()
  return (
    <>
      <PageHeader title="Workers" />
      <p className="border-b px-4 py-3 text-sm text-muted-foreground sm:px-6">
        Workers are shared by every project on this server. Queue counts come
        from SQS and can be a minute behind.
      </p>
      {isError && !workers ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : !workers ? (
        <div
          className="grid gap-4 p-3 sm:p-4"
          aria-busy
          aria-label="Loading workers"
        >
          {[0, 1, 2, 3].map((row) => (
            <WorkerRowSkeleton key={row} />
          ))}
        </div>
      ) : workers.length === 0 ? (
        <EmptyState icon={<CpuIcon />} title="No workers">
          Workers appear here once the API is set up with at least one worker
          type.
        </EmptyState>
      ) : (
        <div className="grid gap-4 p-3 sm:p-4">
          {workers.map((worker) => (
            <WorkerRow key={worker.worker_type} worker={worker} />
          ))}
        </div>
      )}
    </>
  )
}
