"use client"

import * as React from "react"
import { motion } from "motion/react"

import { StatusIcon, STATUS_META } from "@/components/jobs/status"
import { Segmented } from "@/components/segmented"
import type { JobStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const STORIES = {
  works: {
    label: "It works",
    steps: [
      ["queued", "Saved to Postgres, then sent to its worker's queue"],
      ["active", "Attempt 1 starts on a free worker"],
      ["completed", "The result is stored on the job"],
    ],
  },
  recovers: {
    label: "It recovers",
    steps: [
      ["queued", "Saved to Postgres, then sent to its worker's queue"],
      ["active", "Attempt 1 hits a timeout"],
      ["retrying", "Waits a random delay of up to 10 seconds"],
      ["active", "Attempt 2 picks the job up and finishes"],
      ["completed", "The result is stored on the job"],
    ],
  },
  dies: {
    label: "It keeps failing",
    steps: [
      ["queued", "Saved to Postgres, then sent to its worker's queue"],
      ["active", "Attempts 1 and 2 raise the same error"],
      ["retrying", "The longest possible wait doubles each time"],
      ["active", "Attempt 3 fails too"],
      ["dead", "Kept with every stack trace, ready for a manual retry"],
    ],
  },
  cancelled: {
    label: "You cancel it",
    steps: [
      ["queued", "Saved to Postgres, then sent to its worker's queue"],
      ["active", "A cancel request arrives mid-run"],
      ["cancelled", "The worker stops at its next safe point"],
    ],
  },
} satisfies Record<string, { label: string; steps: [JobStatus, string][] }>

type Story = keyof typeof STORIES
const OPTIONS = (Object.keys(STORIES) as Story[]).map((value) => ({
  value,
  label: STORIES[value].label,
}))

export function Lifecycle() {
  const [story, setStory] = React.useState<Story>("recovers")
  const steps: [JobStatus, string][] = STORIES[story].steps

  return (
    <div>
      <div className="-mx-6 overflow-x-auto px-6 pb-1">
        <Segmented
          label="Choose what happens to the job"
          options={OPTIONS}
          value={story}
          onChange={setStory}
        />
      </div>
      <ol
        key={story}
        className="mt-10 grid gap-0 lg:min-h-36 lg:auto-cols-fr lg:grid-flow-col"
      >
        {steps.map(([status, text], index) => {
          const last = index === steps.length - 1
          return (
            <motion.li
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.28, duration: 0.3 }}
              className="relative flex gap-4 pb-8 last:pb-0 lg:block lg:pr-6 lg:pb-0"
            >
              {!last && (
                <motion.span
                  aria-hidden
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.28 + 0.15, duration: 0.3 }}
                  className={cn(
                    "absolute top-9 bottom-0 left-[1.09rem] w-px origin-top opacity-50 lg:top-[1.09rem] lg:right-0 lg:bottom-auto lg:left-9 lg:h-px lg:w-auto lg:origin-left",
                    STATUS_META[steps[index + 1][0]].bg
                  )}
                />
              )}
              <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border bg-surface-2">
                <StatusIcon status={status} />
              </span>
              <span className="block lg:mt-4">
                <span className="block text-lg font-semibold">
                  {STATUS_META[status].label}
                </span>
                <span className="mt-1 block max-w-56 text-sm text-pretty text-muted-foreground">
                  {text}
                </span>
              </span>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
