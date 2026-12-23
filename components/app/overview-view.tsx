"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRightIcon, CheckIcon } from "lucide-react"

import { ActivityChart } from "@/components/app/activity-chart"
import { PageHeader } from "@/components/app/project-shell"
import { ErrorState } from "@/components/app/states"
import { JobStream } from "@/components/brand/job-stream"
import { JobRow, JobRowsSkeleton } from "@/components/jobs/job-row"
import { STATUS_META, StatusIcon } from "@/components/jobs/status"
import { Segmented } from "@/components/segmented"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDuration, formatNumber } from "@/lib/format"
import { useJobs, useMetrics, useProject } from "@/lib/queries"
import type { MetricsWindow, ProjectMetrics } from "@/lib/types"
import { cn } from "@/lib/utils"

const WINDOWS: { value: MetricsWindow; label: string }[] = [
  { value: "1h", label: "1 hour" },
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
]
const RECENT_JOBS = 6
const OPEN = ["active", "queued", "retrying"] as const

function figures(metrics: ProjectMetrics) {
  return [
    formatNumber(metrics.submitted),
    formatNumber(metrics.finished.completed),
    metrics.failure_rate === null
      ? "–"
      : `${+(metrics.failure_rate * 100).toFixed(1)}%`,
    formatDuration(metrics.p95_run_seconds),
  ]
}
const FIGURES = [
  { label: "Submitted" },
  { label: "Completed" },
  { label: "Failure rate" },
  { label: "95% finish within" },
]

/** The project's own stream: its real failure rate decides how much loops back. */
function Pulse({ metrics }: { metrics: ProjectMetrics | undefined }) {
  const values = metrics && figures(metrics)
  const isBusy = Boolean(metrics?.current.active)
  return (
    <section className="relative overflow-hidden panel">
      <div className="h-40 mask-b-from-60% sm:h-48">
        <JobStream
          zoom={1.5}
          lift={-0.08}
          strength={0.5}
          failing={metrics?.failure_rate ?? 0}
          speed={isBusy ? 1.6 : 0.5}
        />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 px-5 pb-6 sm:px-6 lg:grid-cols-4">
        {FIGURES.map(({ label }, index) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 h-10 font-display text-3xl leading-10">
              {values ? (
                <motion.span
                  key={values[index]}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="block"
                >
                  {values[index]}
                </motion.span>
              ) : (
                <Skeleton className="top-1.5 h-7 w-24" />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function RightNow({
  projectId,
  metrics,
  limit,
}: {
  projectId: string
  metrics: ProjectMetrics | undefined
  limit: number | undefined
}) {
  return (
    <div className="panel p-5">
      <h2 className="mb-3 flex h-7 items-center text-sm font-semibold">
        Right now
      </h2>
      <ul className="divide-y border-y">
        {OPEN.map((status) => (
          <li key={status}>
            <Link
              href={`/projects/${projectId}/jobs?status=${status}`}
              className="flex h-15 items-center gap-3 text-sm outline-none hover:underline hover:underline-offset-4 focus-visible:underline"
            >
              <StatusIcon
                status={status}
                className={
                  status === "active" && !metrics?.current.active
                    ? "opacity-40"
                    : ""
                }
              />
              <span className="flex-1">{STATUS_META[status].label}</span>
              {metrics ? (
                <span className="text-xl font-semibold">
                  {formatNumber(metrics.current[status])}
                </span>
              ) : (
                <Skeleton className="h-5 w-6" />
              )}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-3 text-sm text-muted-foreground">
        {limit === undefined ? (
          <Skeleton className="my-1 h-3.5 w-44" />
        ) : (
          `Up to ${limit} jobs run at the same time.`
        )}
      </div>
    </div>
  )
}

const TYPE_GRID =
  "grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem] items-center gap-4 px-4 sm:grid-cols-[minmax(0,1fr)_6rem_6rem_7rem] sm:px-6"

function ByType({ metrics }: { metrics: ProjectMetrics | undefined }) {
  if (metrics && metrics.by_type.length === 0) return null
  const rows = metrics?.by_type.toSorted(
    (a, b) => b.completed + b.failed - (a.completed + a.failed)
  )
  const busiest = rows ? rows[0].completed + rows[0].failed : 1
  return (
    <section className="overflow-hidden panel">
      <h2 className="px-4 pt-5 pb-2 text-sm font-semibold sm:px-6">
        By job type
      </h2>
      <div
        className={cn(TYPE_GRID, "h-9 border-b text-xs text-muted-foreground")}
      >
        <span>Type</span>
        <span className="text-right">Completed</span>
        <span className="text-right">Failed</span>
        <span className="hidden text-right sm:block">Average run</span>
      </div>
      <div className="divide-y text-sm">
        {rows
          ? rows.map((row) => (
              <div key={row.type} className={cn(TYPE_GRID, "h-14")}>
                <span className="min-w-0">
                  <span className="block truncate font-data leading-4">
                    {row.type}
                  </span>
                  <span
                    aria-hidden
                    className="mt-1.5 flex h-1.5 max-w-md gap-0.5"
                  >
                    <span
                      className="rounded-full bg-completed"
                      style={{ width: `${(row.completed / busiest) * 100}%` }}
                    />
                    <span
                      className="rounded-full bg-failed"
                      style={{ width: `${(row.failed / busiest) * 100}%` }}
                    />
                  </span>
                </span>
                <span className="text-right">
                  {formatNumber(row.completed)}
                </span>
                <span
                  className={cn(
                    "text-right",
                    !row.failed && "text-muted-foreground"
                  )}
                >
                  {formatNumber(row.failed)}
                </span>
                <span className="hidden text-right text-muted-foreground sm:block">
                  {formatDuration(row.avg_run_seconds)}
                </span>
              </div>
            ))
          : [0, 1, 2].map((row) => (
              <div key={row} className={cn(TYPE_GRID, "h-14")}>
                <span>
                  <Skeleton className="my-px h-3.5 w-36" />
                  <Skeleton className="mt-1.5 h-1.5 w-full max-w-md" />
                </span>
                <Skeleton className="ml-auto h-3.5 w-8" />
                <Skeleton className="ml-auto h-3.5 w-6" />
                <Skeleton className="ml-auto hidden h-3.5 w-12 sm:block" />
              </div>
            ))}
      </div>
    </section>
  )
}

function GetStarted({
  projectId,
  hasKey,
}: {
  projectId: string
  hasKey: boolean
}) {
  const base = `/projects/${projectId}`
  const steps = [
    {
      done: hasKey,
      title: "Create an API key",
      text: "Your app sends it with every job, in the X-API-Key header.",
      href: `${base}/keys`,
      action: "Create key",
    },
    {
      done: false,
      title: "Submit a job",
      text: "Try an echo job from here, or post one from your own code.",
      href: `${base}/jobs/new?type=echo`,
      action: "Submit an echo job",
    },
  ]
  const current = steps.findIndex((step) => !step.done)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
    >
      <h2 className="font-display text-3xl text-balance">
        Two steps to your first job
      </h2>
      <p className="mt-3 text-muted-foreground">
        Once a job runs, this page shows throughput, failures and run times. The{" "}
        <Link href="/docs" className="text-active underline underline-offset-4">
          quickstart
        </Link>{" "}
        has code to copy.
      </p>
      <ol className="mt-10 overflow-hidden panel">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={cn(
              "flex flex-wrap items-center gap-4 border-b p-5 last:border-b-0",
              index === current && "bg-surface-2"
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg border text-sm font-medium",
                step.done && "border-transparent bg-completed text-background"
              )}
            >
              {step.done ? <CheckIcon className="size-4" /> : index + 1}
            </span>
            <span className="min-w-48 flex-1">
              <span className="block font-medium">{step.title}</span>
              <span className="block text-sm text-muted-foreground">
                {step.text}
              </span>
            </span>
            {!step.done && (
              <Link
                href={step.href}
                className={buttonVariants({
                  variant: index === current ? "default" : "outline",
                })}
              >
                {step.action}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </motion.div>
  )
}

export function OverviewView({ projectId }: { projectId: string }) {
  const [window, setWindow] = React.useState<MetricsWindow>("24h")
  const { project } = useProject(projectId)
  const metrics = useMetrics(projectId, window)
  const recent = useJobs(projectId, {}, RECENT_JOBS)
  const jobs = recent.data?.pages[0].items

  const isNew = jobs?.length === 0
  const error = metrics.error ?? recent.error
  const failedToLoad = Boolean(error && !(metrics.data && jobs))
  // The previous window's numbers stay up, dimmed, until the new ones arrive
  const isSwitching = metrics.isPlaceholderData
  const shown = metrics.data

  return (
    <>
      <PageHeader title="Overview">
        {!isNew && !failedToLoad && (
          <Segmented
            label="Time range"
            options={WINDOWS}
            value={window}
            onChange={setWindow}
          />
        )}
      </PageHeader>
      {failedToLoad ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void metrics.refetch()
            void recent.refetch()
          }}
        />
      ) : isNew ? (
        <GetStarted
          projectId={projectId}
          hasKey={Boolean(project?.api_keys.some((key) => !key.revoked_at))}
        />
      ) : (
        <div className="grid gap-4 p-3 sm:p-4">
          <div
            className={cn(
              "grid gap-4 transition-opacity",
              isSwitching && "opacity-50"
            )}
          >
            <Pulse metrics={shown} />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
              <div className="min-w-0 panel p-5">
                <ActivityChart
                  timeline={shown?.timeline}
                  window={shown?.window ?? window}
                />
              </div>
              <RightNow
                projectId={projectId}
                metrics={shown}
                limit={project?.max_concurrent_jobs}
              />
            </div>
            <ByType metrics={shown} />
          </div>
          <section className="overflow-hidden panel">
            <div className="flex h-14 items-center justify-between border-b px-4 sm:px-6">
              <h2 className="text-sm font-semibold">Latest jobs</h2>
              <Link
                href={`/projects/${projectId}/jobs`}
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                All jobs <ArrowRightIcon />
              </Link>
            </div>
            {jobs ? (
              <div className="divide-y">
                {jobs.map((job) => (
                  <div key={job.id}>
                    <JobRow projectId={projectId} job={job} />
                  </div>
                ))}
              </div>
            ) : (
              <JobRowsSkeleton rows={RECENT_JOBS} />
            )}
          </section>
        </div>
      )}
    </>
  )
}
