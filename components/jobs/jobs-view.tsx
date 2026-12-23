"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { LayersIcon, Loader2Icon, PlusIcon, SearchXIcon } from "lucide-react"

import { PageHeader } from "@/components/app/project-shell"
import { EmptyState, ErrorState } from "@/components/app/states"
import {
  JobListHeader,
  JobRow,
  JobRowsSkeleton,
} from "@/components/jobs/job-row"
import { STATUS_META, StatusIcon } from "@/components/jobs/status"
import { Segmented } from "@/components/segmented"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATALOG } from "@/lib/catalog"
import { useJobs } from "@/lib/queries"
import { JOB_STATUSES, type JobStatus } from "@/lib/types"

const ALL_TYPES = "all"
const STATUS_OPTIONS = [
  { value: "all" as const, label: "All" },
  ...JOB_STATUSES.map((status) => ({
    value: status,
    label: (
      <>
        <StatusIcon status={status} className="size-3.5 animate-none" />
        {STATUS_META[status].label}
      </>
    ),
  })),
]
const TYPE_ITEMS = [
  { value: ALL_TYPES, label: "All job types" },
  ...CATALOG.map((type) => ({ value: type.name, label: type.name })),
]

export function JobsView({ projectId }: { projectId: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // The URL holds the filters, so a filtered list can be shared or bookmarked
  const status = JOB_STATUSES.find((s) => s === searchParams.get("status"))
  const type = searchParams.get("type") ?? undefined
  const isFiltered = Boolean(status || type)

  function setFilter(name: "status" | "type", value: string) {
    const params = new URLSearchParams(searchParams)
    if (value === "all") params.delete(name)
    else params.set(name, value)
    router.replace(params.size ? `${pathname}?${params}` : pathname, {
      scroll: false,
    })
  }

  const query = useJobs(projectId, { status, type })
  const jobs = query.data?.pages.flatMap((page) => page.items)

  return (
    <>
      <PageHeader title="Jobs">
        <Link
          href={`/projects/${projectId}/jobs/new`}
          className={buttonVariants({ size: "sm" })}
        >
          <PlusIcon /> New job
        </Link>
      </PageHeader>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
        <div className="-mx-4 max-w-[calc(100%+2rem)] [scrollbar-width:none] overflow-x-auto px-4">
          <Segmented<JobStatus | "all">
            label="Filter by status"
            options={STATUS_OPTIONS}
            value={status ?? "all"}
            onChange={(value) => setFilter("status", value)}
          />
        </div>
        <Select
          items={TYPE_ITEMS}
          value={type ?? ALL_TYPES}
          onValueChange={(value) => setFilter("type", String(value))}
        >
          <SelectTrigger aria-label="Filter by job type" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="end">
            {TYPE_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {query.isError && !jobs ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : !jobs ? (
        <>
          <JobListHeader />
          <JobRowsSkeleton rows={12} />
        </>
      ) : jobs.length === 0 ? (
        isFiltered ? (
          <EmptyState
            icon={<SearchXIcon />}
            title="No jobs match"
            action={
              <Button
                variant="outline"
                onClick={() => router.replace(pathname)}
              >
                Clear filters
              </Button>
            }
          >
            Nothing in this project is{" "}
            {status ? STATUS_META[status].label.toLowerCase() : "here"}
            {type ? ` with type ${type}` : ""} right now.
          </EmptyState>
        ) : (
          <EmptyState
            icon={<LayersIcon />}
            title="The queue is empty"
            action={
              <Link
                href={`/projects/${projectId}/jobs/new?type=echo`}
                className={buttonVariants()}
              >
                <PlusIcon /> Submit an echo job
              </Link>
            }
          >
            Jobs show up here the moment they&apos;re submitted. An echo job is
            the quickest way to see one run.
          </EmptyState>
        )
      ) : (
        <>
          <JobListHeader />
          <ul className="divide-y border-b">
            <AnimatePresence initial={false}>
              {jobs.map((job) => (
                <motion.li
                  key={job.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <JobRow projectId={projectId} job={job} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {query.hasNextPage && (
            <div className="flex justify-center py-6">
              <Button
                variant="outline"
                onClick={() => query.fetchNextPage()}
                disabled={query.isFetchingNextPage}
              >
                {query.isFetchingNextPage && (
                  <Loader2Icon className="animate-spin" />
                )}
                Load older jobs
              </Button>
            </div>
          )}
        </>
      )}
    </>
  )
}
