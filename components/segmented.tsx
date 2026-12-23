"use client"

import * as React from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

/** A row of mutually exclusive choices with a pill that slides to the selected one. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly { value: T; label: React.ReactNode }[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  const id = React.useId()
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex w-fit items-center gap-0.5 rounded-lg border bg-surface p-0.5",
        className
      )}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[0.8rem] font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
              selected && "text-foreground"
            )}
          >
            {selected && (
              <motion.span
                layoutId={id}
                className="absolute inset-0 rounded-md bg-accent shadow-[inset_0_1px_0_rgb(170_185_255/10%)]"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {option.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
