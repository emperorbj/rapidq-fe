"use client"

import * as React from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import {
  BanIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileSearchIcon,
  Loader2Icon,
  RotateCwIcon,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/app/project-shell"
import { EmptyState, ErrorState } from "@/components/app/states"
import { CopyButton } from "@/components/copy-button"
import { ApiKeyGate } from "@/components/jobs/api-key-gate"
import { RunTime } from "@/components/jobs/job-row"
import { STATUS_META, StatusBadge, StatusIcon } from "@/components/jobs/status"
import { JsonView } from "@/components/json-view"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, errorMessage } from "@/lib/api"
import {
  formatAgo,
  formatDateTime,
  formatDuration,
  plural,
  secondsBetween,
  useNow,
} from "@/lib/format"
import { isOpen, useDownloadUrl, useJob, useJobAction } from "@/lib/queries"
import { useApiKey } from "@/lib/session"
import type { Job, JobAttempt, JobStatus, Json } from "@/lib/types"
import { cn } from "@/lib/utils"

const LAYOUT =
  "grid lg:min-h-[calc(100%-3.5rem)] lg:grid-cols-[minmax(0,1fr)_19rem]"
const MAIN = "min-w-0 space-y-10 px-4 py-6 sm:px-6"
const ASIDE = "border-t px-4 py-6 sm:px-6 lg:border-t-0 lg:border-l"

function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section>
      <div className="mb-3 flex h-7 items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Files a job wrote: output_key at the top of the result, or one per thumbnail. */
function outputKeys(value: Json): string[] {
  if (Array.isArray(value)) return value.flatMap(outputKeys)
  if (value === null || typeof value !== "object") return []
  return Object.entries(value).flatMap(([name, child]) =>
    name === "output_key" && typeof child === "string"
      ? [child]
      : outputKeys(child)
  )
}

function OutputFiles({
  projectId,
  files,
}: {
  projectId: string
  files: string[]
}) {
  const apiKey = useApiKey(projectId)
  const download = useDownloadUrl(projectId, apiKey)
  const [askForKey, setAskForKey] = React.useState(false)

  function open(key: string) {
    if (!apiKey) {
      setAskForKey(true)
      return
    }
    // Opened during the click: browsers block a window opened after an await
    const tab = window.open("", "_blank")
    if (tab) tab.opener = null
    download.mutate(key, {
      onSuccess: (url) => {
        if (tab) tab.location.href = url
        else window.location.assign(url)
      },
      onError: (error) => {
        tab?.close()
        toast.error(errorMessage(error))
      },
    })
  }

  return (
    <Section title={files.length === 1 ? "Output file" : "Output files"}>
      <ul className="divide-y panel">
        {files.map((key) => (
          <li key={key} className="flex items-center gap-3 py-2 pr-2 pl-4">
            <span className="min-w-0 flex-1 truncate font-data">
              {key.split("/").pop()}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={download.isPending}
              onClick={() => open(key)}
            >
              {download.isPending && download.variables === key ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <DownloadIcon />
              )}
              Open
            </Button>
          </li>
        ))}
      </ul>
      <Dialog open={askForKey && !apiKey} onOpenChange={setAskForKey}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Open output files</DialogTitle>
            <DialogDescription className="sr-only">
              Add an API key to open this file.
            </DialogDescription>
          </DialogHeader>
          <ApiKeyGate projectId={projectId} />
        </DialogContent>
      </Dialog>
    </Section>
  )
}

function attemptStatus(attempt: JobAttempt): JobStatus {
  if (!attempt.finished_at) return "active"
  return attempt.error ? "failed" : "completed"
}

/** The last line of a Python traceback is the exception itself. */
function splitError(error: string) {
  const lines = error.trimEnd().split("\n")
  return { summary: lines[lines.length - 1], hasTrace: lines.length > 1 }
}

function Attempt({
  attempt,
  isLast,
}: {
  attempt: JobAttempt
  isLast: boolean
}) {
  const [expanded, setExpanded] = React.useState(false)
  const status = attemptStatus(attempt)
  const error = attempt.error ? splitError(attempt.error) : null

  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!isLast && (
        <span
          aria-hidden
          className="absolute top-9 bottom-0 left-[1.09rem] w-px bg-border"
        />
      )}
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-surface-2">
        <StatusIcon status={status} />
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p className="text-sm font-medium">
            Attempt {attempt.attempt_no}{" "}
            <span className="font-normal text-muted-foreground">
              {status === "active"
                ? "is running"
                : `${error ? "failed" : "finished"} after ${formatDuration(
                    secondsBetween(attempt.started_at, attempt.finished_at)
                  )}`}
            </span>
          </p>
          <span className="text-xs text-muted-foreground">
            {formatDateTime(attempt.started_at)}
          </span>
        </div>
        {error && (
          <div className="mt-2 overflow-hidden rounded-lg border bg-surface-2/60">
            <p className="px-3 py-2.5 font-data leading-5 break-words">
              {error.summary}
            </p>
            {error.hasTrace && (
              <>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                  className="flex h-8 w-full items-center gap-1.5 border-t px-3 text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:bg-accent"
                >
                  <ChevronRightIcon
                    className={cn(
                      "size-3.5 transition-transform",
                      expanded && "rotate-90"
                    )}
                  />
                  Stack trace
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <pre
                        tabIndex={0}
                        className="max-h-80 overflow-auto border-t p-3 font-data leading-5 text-muted-foreground"
                      >
                        {attempt.error}
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

function Fact({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-4 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}

const FACT_LABELS = [
  "Priority",
  "Attempts",
  "Run time",
  "Time limit",
  "Created",
  "Started",
  "Finished",
]

function Facts({ job }: { job: Job }) {
  const values: React.ReactNode[] = [
    <span key="priority" className="capitalize">
      {job.priority}
    </span>,
    `${job.attempts} of ${job.max_attempts}`,
    <RunTime key="run" job={job} />,
    formatDuration(job.timeout_seconds),
    formatDateTime(job.created_at),
    job.started_at ? formatDateTime(job.started_at) : "–",
    job.completed_at ? formatDateTime(job.completed_at) : "–",
  ]
  return (
    <dl>
      {FACT_LABELS.map((label, index) => (
        <Fact key={label} label={label}>
          {values[index]}
        </Fact>
      ))}
    </dl>
  )
}

function DueIn({ iso }: { iso: string }) {
  const now = useNow()
  // Workers pick jobs up a moment after they fall due
  return (
    <>{Date.parse(iso) - now > 1500 ? formatAgo(iso, now) : "any moment"}</>
  )
}

/** One sentence on where the job stands and what happens next. */
function Situation({ job }: { job: Job }) {
  let text: React.ReactNode = `${STATUS_META[job.status].meaning}.`
  if (job.status === "active" && job.cancel_requested_at) {
    text = "Cancel requested. It will stop at its next safe point."
  } else if (job.status === "retrying" && job.run_at) {
    text = (
      <>
        Attempt {job.attempts} failed. The next one is due{" "}
        <DueIn iso={job.run_at} />.
      </>
    )
  } else if (job.status === "queued" && job.run_at) {
    text = (
      <>
        Due to run <DueIn iso={job.run_at} />.
      </>
    )
  } else if (job.status === "queued" && job.checkpoint) {
    text = "Progress is saved. It will continue in a fresh run."
  } else if (job.status === "dead") {
    text = `Used all ${plural(job.max_attempts, "attempt")}. Retry it once the cause is fixed.`
  }
  return (
    <p className="mt-3 text-sm text-pretty text-muted-foreground">{text}</p>
  )
}

function Actions({ projectId, job }: { projectId: string; job: Job }) {
  const action = useJobAction(projectId, job.id)
  const run = (name: "cancel" | "retry") =>
    action.mutate(name, {
      onSuccess: ({ message }) => toast.success(message),
      onError: (error) => toast.error(errorMessage(error)),
    })

  if (isOpen(job.status)) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled={action.isPending || Boolean(job.cancel_requested_at)}
        onClick={() => run("cancel")}
      >
        {action.isPending ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <BanIcon />
        )}
        Cancel job
      </Button>
    )
  }
  if (job.status === "dead" || job.status === "failed") {
    return (
      <Button
        size="sm"
        disabled={action.isPending}
        onClick={() => run("retry")}
      >
        {action.isPending ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <RotateCwIcon />
        )}
        Retry job
      </Button>
    )
  }
  return null
}

function JobDetailSkeleton() {
  return (
    <div className={LAYOUT} aria-busy aria-label="Loading job">
      <div className={MAIN}>
        <div>
          <Skeleton className="mb-3 h-7 w-20" />
          <div className="flex gap-4">
            <Skeleton className="size-9 rounded-lg" />
            <div className="flex flex-1 justify-between pt-2.5">
              <Skeleton className="h-3.5 w-52" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        </div>
        {[0, 1].map((block) => (
          <div key={block}>
            <Skeleton className="mb-3 h-7 w-16" />
            <div className="space-y-2.5 panel p-4">
              <Skeleton className="h-3.5 w-3" />
              <Skeleton className="ml-4 h-3.5 w-56" />
              <Skeleton className="ml-4 h-3.5 w-40" />
              <Skeleton className="h-3.5 w-3" />
            </div>
          </div>
        ))}
      </div>
      <aside className={ASIDE}>
        <Skeleton className="h-6 w-24" />
        <Skeleton className="mt-4 h-3.5 w-40" />
        <div className="mt-6 border-t pt-4">
          {FACT_LABELS.map((label) => (
            <div key={label} className="flex h-9 items-center justify-between">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

export function JobDetailView({
  projectId,
  jobId,
}: {
  projectId: string
  jobId: string
}) {
  const { data: job, error, isError, refetch } = useJob(projectId, jobId)
  const jobsHref = `/projects/${projectId}/jobs`
  const files = job?.result ? outputKeys(job.result) : []
  // 422: the ID in the URL isn't a UUID
  const missing = error instanceof ApiError && [404, 422].includes(error.status)

  return (
    <>
      <PageHeader
        title={
          <>
            <Link
              href={jobsHref}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Jobs
            </Link>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            {job ? (
              <span className="truncate font-data">{job.type}</span>
            ) : missing ? (
              "Not found"
            ) : (
              <Skeleton className="h-4 w-32" />
            )}
          </>
        }
      >
        {job && <Actions projectId={projectId} job={job} />}
      </PageHeader>

      {!job && isError ? (
        missing ? (
          <EmptyState
            icon={<FileSearchIcon />}
            title="We can't find that job"
            action={
              <Link href={jobsHref} className={buttonVariants()}>
                See all jobs
              </Link>
            }
          >
            Check the ID in the link. It may belong to a different project.
          </EmptyState>
        ) : (
          <ErrorState error={error} onRetry={() => refetch()} />
        )
      ) : !job ? (
        <JobDetailSkeleton />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={LAYOUT}
        >
          <div className={MAIN}>
            <Section title="Attempts">
              {job.attempt_history.length ? (
                <ol>
                  {job.attempt_history.map((attempt, index) => (
                    <Attempt
                      key={attempt.attempt_no}
                      attempt={attempt}
                      isLast={index === job.attempt_history.length - 1}
                    />
                  ))}
                </ol>
              ) : (
                <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                  {job.status === "cancelled"
                    ? "Cancelled before a worker picked it up."
                    : "No worker has picked this up yet."}
                </p>
              )}
            </Section>
            {files.length > 0 && (
              <OutputFiles projectId={projectId} files={files} />
            )}
            {job.result && (
              <Section
                title="Result"
                action={
                  <CopyButton
                    value={JSON.stringify(job.result, null, 2)}
                    label="Copy result"
                  />
                }
              >
                <div className="overflow-hidden panel">
                  <JsonView value={job.result} className="max-h-96" />
                </div>
              </Section>
            )}
            <Section
              title="Payload"
              action={
                <CopyButton
                  value={JSON.stringify(job.payload, null, 2)}
                  label="Copy payload"
                />
              }
            >
              <div className="overflow-hidden panel">
                <JsonView value={job.payload} className="max-h-96" />
              </div>
            </Section>
          </div>
          <aside className={ASIDE}>
            <StatusBadge status={job.status} />
            <Situation job={job} />
            <div className="mt-5 border-t pt-4">
              <Facts job={job} />
            </div>
            <div className="mt-4 border-t pt-4">
              <p className="text-sm text-muted-foreground">Job ID</p>
              <div className="mt-1 flex items-center gap-1">
                <code className="min-w-0 flex-1 font-data break-all">
                  {job.id}
                </code>
                <CopyButton value={job.id} label="Copy job ID" />
              </div>
            </div>
          </aside>
        </motion.div>
      )}
    </>
  )
}
