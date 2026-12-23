"use client"

import * as React from "react"
import { motion } from "motion/react"
import { ChartColumnIcon, TableIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber } from "@/lib/format"
import type { MetricsBucket, MetricsWindow } from "@/lib/types"
import { cn } from "@/lib/utils"

const PLOT = "relative ml-9 flex h-52 items-end"
// Buckets per window as the API returns them, so the skeleton has the same bars
const BUCKETS: Record<MetricsWindow, number> = { "1h": 13, "24h": 25, "7d": 8 }
// Hatching marks failures for anyone who can't tell the two colours apart
const FAILED_FILL = {
  backgroundImage:
    "repeating-linear-gradient(45deg, transparent 0 3px, color-mix(in oklab, var(--surface) 45%, transparent) 3px 5px)",
}

/** The smallest round number that covers max and splits into two whole halves. */
function niceMax(max: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(max, 1)))
  return Math.max(
    2,
    [1, 2, 4, 6, 8, 10].map((n) => n * power).find((n) => n >= max)!
  )
}

function bucketLabel(iso: string, window: MetricsWindow) {
  const date = new Date(iso)
  // Daily buckets start at midnight UTC, so name them by their UTC day
  return window === "7d"
    ? date.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        timeZone: "UTC",
      })
    : date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
}

function Legend() {
  return (
    <div className="flex gap-4 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-[3px] bg-completed" /> Completed
      </span>
      <span className="flex items-center gap-1.5">
        <span
          className="size-2.5 rounded-[3px] bg-failed"
          style={FAILED_FILL}
        />{" "}
        Failed
      </span>
    </div>
  )
}

function Bars({
  timeline,
  window,
}: {
  timeline: MetricsBucket[]
  window: MetricsWindow
}) {
  const [hovered, setHovered] = React.useState<number | null>(null)
  const max = niceMax(Math.max(...timeline.map((b) => b.completed + b.failed)))
  const labelEvery = Math.ceil(timeline.length / 7)

  return (
    <div className={cn(PLOT, "mb-7")} onPointerLeave={() => setHovered(null)}>
      {[0, 0.5, 1].map((fraction) => (
        <div
          key={fraction}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 border-t"
          style={{ bottom: `${fraction * 100}%` }}
        >
          <span className="absolute right-full -translate-y-1/2 pr-2.5 text-xs text-muted-foreground">
            {formatNumber(max * fraction)}
          </span>
        </div>
      ))}
      {timeline.map((bucket, index) => {
        const label = bucketLabel(bucket.start, window)
        const nearEnd = index > timeline.length / 2
        return (
          <div
            key={bucket.start}
            tabIndex={0}
            role="img"
            aria-label={`${label}: ${bucket.completed} completed, ${bucket.failed} failed`}
            onPointerEnter={() => setHovered(index)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            className="relative flex h-full flex-1 flex-col items-center justify-end px-px outline-none"
          >
            {hovered === index && (
              <span
                aria-hidden
                className="absolute inset-0 rounded-sm bg-foreground/5"
              />
            )}
            {bucket.failed > 0 && (
              <motion.span
                className={cn(
                  "relative w-full max-w-6 rounded-t-[4px] bg-failed",
                  bucket.completed > 0 && "mb-0.5"
                )}
                style={FAILED_FILL}
                initial={{ height: 0 }}
                animate={{ height: `${(bucket.failed / max) * 100}%` }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.01,
                  ease: "easeOut",
                }}
              />
            )}
            {bucket.completed > 0 && (
              <motion.span
                className={cn(
                  "relative w-full max-w-6 bg-completed",
                  bucket.failed === 0 && "rounded-t-[4px]"
                )}
                initial={{ height: 0 }}
                animate={{ height: `${(bucket.completed / max) * 100}%` }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.01,
                  ease: "easeOut",
                }}
              />
            )}
            {index % labelEvery === 0 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-full mt-2 text-xs whitespace-nowrap text-muted-foreground",
                  // Half as many labels where there isn't room for all of them
                  (index / labelEvery) % 2 === 1 && "hidden sm:block",
                  index === timeline.length - 1 && "right-0"
                )}
              >
                {label}
              </span>
            )}
            {hovered === index && (
              <div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute top-0 z-10 w-36 rounded-lg border bg-popover p-3 text-xs shadow-lg",
                  nearEnd ? "right-full mr-1" : "left-full ml-1"
                )}
              >
                <p className="mb-1.5 text-muted-foreground">{label}</p>
                <p className="flex justify-between">
                  Completed{" "}
                  <b className="font-semibold">
                    {formatNumber(bucket.completed)}
                  </b>
                </p>
                <p className="flex justify-between">
                  Failed{" "}
                  <b className="font-semibold">{formatNumber(bucket.failed)}</b>
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Table({
  timeline,
  window,
}: {
  timeline: MetricsBucket[]
  window: MetricsWindow
}) {
  return (
    <div tabIndex={0} className="h-59 overflow-y-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-surface text-left text-xs text-muted-foreground">
          <tr>
            <th className="py-1.5 font-normal">Starting</th>
            <th className="py-1.5 text-right font-normal">Completed</th>
            <th className="py-1.5 text-right font-normal">Failed</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {timeline.map((bucket) => (
            <tr key={bucket.start}>
              <td className="py-1.5">{bucketLabel(bucket.start, window)}</td>
              <td className="py-1.5 text-right">
                {formatNumber(bucket.completed)}
              </td>
              <td className="py-1.5 text-right">
                {formatNumber(bucket.failed)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ActivityChart({
  timeline,
  window,
}: {
  /** Undefined while loading */
  timeline: MetricsBucket[] | undefined
  window: MetricsWindow
}) {
  const [asTable, setAsTable] = React.useState(false)
  const isEmpty = timeline?.every((b) => b.completed + b.failed === 0)

  return (
    <div>
      <div className="mb-5 flex h-7 items-center gap-6">
        <h2 className="text-sm font-semibold">Finished jobs</h2>
        <Legend />
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto"
          aria-label={asTable ? "Show as chart" : "Show as table"}
          title={asTable ? "Show as chart" : "Show as table"}
          disabled={!timeline || isEmpty}
          onClick={() => setAsTable(!asTable)}
        >
          {asTable ? <ChartColumnIcon /> : <TableIcon />}
        </Button>
      </div>
      {!timeline ? (
        <div className={cn(PLOT, "mb-7")} aria-busy aria-label="Loading chart">
          {Array.from({ length: BUCKETS[window] }, (_, index) => (
            <span
              key={index}
              className="flex h-full flex-1 items-end justify-center px-px"
            >
              <Skeleton
                className="w-full max-w-6 rounded-t-[4px] rounded-b-none"
                style={{ height: `${22 + ((index * 37) % 60)}%` }}
              />
            </span>
          ))}
        </div>
      ) : isEmpty ? (
        <div className="flex h-59 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
          No jobs finished in this period.
        </div>
      ) : asTable ? (
        <Table timeline={timeline} window={window} />
      ) : (
        <Bars key={window} timeline={timeline} window={window} />
      )}
    </div>
  )
}
