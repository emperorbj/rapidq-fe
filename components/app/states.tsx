"use client"

import * as React from "react"
import { motion } from "motion/react"
import { RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { errorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

const LANES = [-3, -2, -1, 0, 1, 2, 3].map(
  (lane) => `M0 ${70 + lane * 18}C110 ${70 + lane * 18} 130 70 216 70`
)

/**
 * Empty lanes narrowing into one tile, with an occasional pulse on its way in.
 * Shared by every empty state so "nothing here yet" looks like a queue at rest.
 */
function IdleLane({ icon }: { icon: React.ReactNode }) {
  return (
    <div aria-hidden className="relative h-35 w-72">
      <svg
        viewBox="0 0 216 140"
        fill="none"
        strokeLinecap="round"
        className="absolute inset-y-0 left-0 h-35 w-54 mask-l-from-40%"
      >
        {LANES.map((path, index) => (
          <g key={path}>
            <path d={path} className="stroke-input" />
            <motion.path
              d={path}
              className="stroke-active"
              strokeWidth="2"
              pathLength={1}
              strokeDasharray="0.12 1.2"
              initial={{ strokeDashoffset: 0.12 }}
              animate={{ strokeDashoffset: -1 }}
              transition={{
                duration: 2.4,
                delay: (index * 5) % 7,
                repeat: Infinity,
                repeatDelay: 4.6,
                ease: "easeIn",
              }}
            />
          </g>
        ))}
      </svg>
      <span className="absolute top-1/2 right-4 flex size-14 -translate-y-1/2 items-center justify-center rounded-2xl border border-active/30 bg-surface-2 text-active shadow-[0_0_48px_-6px_color-mix(in_oklab,var(--active)_55%,transparent)] [&_svg]:size-6">
        {icon}
      </span>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  children,
  action,
  className,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center",
        className
      )}
    >
      <IdleLane icon={icon} />
      <h2 className="mt-7 font-display text-xl leading-8">{title}</h2>
      <div className="mt-2 max-w-sm text-sm text-pretty text-muted-foreground">
        {children}
      </div>
      {action && <div className="mt-6 flex gap-2">{action}</div>}
    </motion.div>
  )
}

export function ErrorState({
  error,
  onRetry,
  className,
}: {
  error: unknown
  onRetry: () => void
  className?: string
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center",
        className
      )}
    >
      <h2 className="font-display text-xl leading-8">This didn&apos;t load</h2>
      <p className="mt-2 max-w-sm text-sm text-pretty text-muted-foreground">
        {errorMessage(error)}
      </p>
      <Button variant="outline" className="mt-6" onClick={onRetry}>
        <RotateCwIcon /> Try again
      </Button>
    </div>
  )
}
