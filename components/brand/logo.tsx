import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A "q" drawn as one lane: a job loops through the queue, then leaves finished.
 * app/icon.svg is the same drawing on a tile; change both together.
 */
export function LogoMark({ className }: { className?: string }) {
  const id = React.useId()
  return (
    <svg
      viewBox="-2 0 32 32"
      fill="none"
      strokeWidth="5.4"
      aria-hidden
      className={cn("size-6 shrink-0", className)}
    >
      <linearGradient
        id={id}
        x1="0"
        x2="0"
        y1="13"
        y2="28"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="var(--logo-from)" />
        <stop offset="1" stopColor="var(--logo-to)" />
      </linearGradient>
      <path d="M22.5 14A8.5 8.5 0 1 0 14 22.5h2.6" stroke="var(--logo-from)" />
      <path d="M22.5 12.6V29.5" stroke={`url(#${id})`} />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark className="size-7" />
      <span className="font-display text-lg leading-none">rapidq</span>
    </span>
  )
}
