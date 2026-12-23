"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react"

import { StatusIcon } from "@/components/jobs/status"
import {
  CATALOG,
  WORKER_LABELS,
  WORKER_TYPES,
  type WorkerType,
} from "@/lib/catalog"
import type { JobStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const TICK_MS = 1100
const MAX_ATTEMPTS = 3
const MAX_WAITING = 5

interface SimJob {
  id: number
  type: string
  worker: WorkerType
  attempt: number
  /** Ticks left in the current run, or in the wait before a retry */
  ticks: number
  state: "queued" | "active" | "retrying"
}

interface LogLine {
  id: number
  type: string
  status: JobStatus
  text: string
}

interface Sim {
  nextId: number
  jobs: SimJob[]
  log: LogLine[]
}

const typesFor = (worker: WorkerType) =>
  CATALOG.filter((type) => type.worker === worker).map((type) => type.name)

// Fixed, so the server and the browser render the same first frame
const INITIAL: Sim = {
  nextId: 100,
  jobs: [
    {
      id: 1,
      type: "process_csv",
      worker: "data",
      attempt: 1,
      ticks: 2,
      state: "active",
    },
    {
      id: 2,
      type: "detect_missing_values",
      worker: "data",
      attempt: 0,
      ticks: 0,
      state: "queued",
    },
    {
      id: 3,
      type: "echo",
      worker: "data",
      attempt: 0,
      ticks: 0,
      state: "queued",
    },
    {
      id: 4,
      type: "generate_invoice",
      worker: "documents",
      attempt: 1,
      ticks: 1,
      state: "active",
    },
    {
      id: 5,
      type: "extract_document_text",
      worker: "documents",
      attempt: 0,
      ticks: 0,
      state: "queued",
    },
    {
      id: 6,
      type: "resize_image",
      worker: "images",
      attempt: 2,
      ticks: 2,
      state: "active",
    },
    {
      id: 7,
      type: "generate_thumbnail",
      worker: "images",
      attempt: 0,
      ticks: 0,
      state: "queued",
    },
    {
      id: 8,
      type: "convert_image",
      worker: "images",
      attempt: 1,
      ticks: 2,
      state: "retrying",
    },
    {
      id: 9,
      type: "send_bulk_email",
      worker: "email",
      attempt: 1,
      ticks: 3,
      state: "active",
    },
    {
      id: 10,
      type: "send_email",
      worker: "email",
      attempt: 0,
      ticks: 0,
      state: "queued",
    },
  ],
  log: [
    {
      id: 1,
      type: "convert_image",
      status: "retrying",
      text: "attempt 1 failed, backing off",
    },
    {
      id: 2,
      type: "send_email",
      status: "completed",
      text: "completed on attempt 1",
    },
    {
      id: 3,
      type: "generate_receipt",
      status: "completed",
      text: "completed on attempt 1",
    },
  ],
}

function step(sim: Sim, random: () => number): Sim {
  let nextId = sim.nextId
  const log: LogLine[] = []
  let jobs: SimJob[] = []

  for (const job of sim.jobs) {
    if (job.state === "queued" || job.ticks > 1) {
      jobs.push(job.state === "queued" ? job : { ...job, ticks: job.ticks - 1 })
    } else if (job.state === "retrying") {
      // Its backoff is over: it goes to the front of the lane
      jobs.unshift({ ...job, state: "queued", ticks: 0 })
    } else if (random() < 0.25) {
      const isDead = job.attempt >= MAX_ATTEMPTS
      if (!isDead) {
        jobs.push({ ...job, state: "retrying", ticks: 1 + job.attempt })
      }
      log.push({
        id: nextId++,
        type: job.type,
        status: isDead ? "dead" : "retrying",
        text: isDead
          ? `failed ${MAX_ATTEMPTS} times, moved to dead`
          : `attempt ${job.attempt} failed, backing off`,
      })
    } else {
      log.push({
        id: nextId++,
        type: job.type,
        status: "completed",
        text: `completed on attempt ${job.attempt}`,
      })
    }
  }

  for (const worker of WORKER_TYPES) {
    const lane = jobs.filter((job) => job.worker === worker)
    if (!lane.some((job) => job.state === "active")) {
      const head = lane.find((job) => job.state === "queued")
      if (head) {
        jobs = jobs.map((job) =>
          job === head
            ? {
                ...job,
                state: "active",
                attempt: job.attempt + 1,
                ticks: 1 + Math.floor(random() * 3),
              }
            : job
        )
      }
    }
    if (lane.length < MAX_WAITING && random() < 0.6) {
      const types = typesFor(worker)
      jobs.push({
        id: nextId++,
        type: types[Math.floor(random() * types.length)],
        worker,
        attempt: 0,
        ticks: 0,
        state: "queued",
      })
    }
  }

  return { nextId, jobs, log: [...log.reverse(), ...sim.log].slice(0, 4) }
}

function JobChip({ job, className }: { job: SimJob; className?: string }) {
  return (
    <motion.div
      layout="position"
      layoutId={`sim-${job.id}`}
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className={cn(
        "flex h-8 shrink-0 items-center gap-2 rounded-md border bg-surface-2 px-2.5 font-data whitespace-nowrap",
        job.state === "retrying" &&
          "border-dashed border-retrying/60 bg-retrying/10",
        className
      )}
    >
      <StatusIcon status={job.state} className="size-3.5" />
      {job.type}
    </motion.div>
  )
}

export function QueueSimulation({ showLog = true }: { showLog?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reducedMotion = useReducedMotion()
  const [sim, setSim] = React.useState(INITIAL)

  React.useEffect(() => {
    if (!inView || reducedMotion) return
    const timer = setInterval(() => {
      // Rolled outside the updater, which React may run twice
      const rolls = Array.from({ length: 40 }, Math.random)
      setSim((current) => {
        let i = 0
        return step(current, () => rolls[i++ % rolls.length])
      })
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [inView, reducedMotion])

  return (
    <div ref={ref} aria-hidden className="select-none">
      <div className="hidden grid-cols-[7rem_1fr_17rem] border-b text-xs text-muted-foreground sm:grid">
        <span className="px-4 py-2.5">Lane</span>
        <span className="px-4 py-2.5 text-right">Waiting</span>
        <span className="border-l px-4 py-2.5">Worker</span>
      </div>
      {WORKER_TYPES.map((worker) => {
        const lane = sim.jobs.filter((job) => job.worker === worker)
        const running = lane.find((job) => job.state === "active")
        const waiting = [
          ...lane.filter((job) => job.state === "queued"),
          ...lane.filter((job) => job.state === "retrying"),
        ]
        return (
          <div
            key={worker}
            className="grid grid-cols-[1fr_12.5rem] border-b last:border-b-0 sm:grid-cols-[7rem_1fr_17rem]"
          >
            <span className="hidden items-center px-4 text-sm font-medium sm:flex">
              {WORKER_LABELS[worker]}
            </span>
            <div className="relative flex h-14 flex-row-reverse items-center gap-2 overflow-hidden mask-l-from-80% px-3">
              <AnimatePresence initial={false} mode="popLayout">
                {waiting.map((job) => (
                  <JobChip key={job.id} job={job} />
                ))}
              </AnimatePresence>
            </div>
            <div className="relative flex h-14 items-center overflow-hidden border-l bg-surface-2/50 px-3">
              <AnimatePresence initial={false} mode="popLayout">
                {running && (
                  <JobChip
                    key={running.id}
                    job={running}
                    className="border-active/40 bg-active/10"
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        )
      })}
      {showLog && (
        <div className="relative h-28 overflow-hidden mask-b-from-50% px-4 py-3">
          <AnimatePresence initial={false} mode="popLayout">
            {sim.log.map((line) => (
              <motion.div
                layout
                key={line.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex h-6 items-center gap-2 font-data whitespace-nowrap"
              >
                <StatusIcon status={line.status} className="size-3" />
                <span>{line.type}</span>
                <span className="text-muted-foreground">{line.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
