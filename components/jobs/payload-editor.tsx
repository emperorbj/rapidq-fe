"use client"

import * as React from "react"

import { highlightJson } from "@/components/json-view"
import { cn } from "@/lib/utils"

const TEXT = "font-data leading-6 whitespace-pre"

/** A textarea laid over highlighted text, so typing, undo and screen readers work natively. */
export function PayloadEditor({
  value,
  onChange,
  invalid,
  describedBy,
}: {
  value: string
  onChange: (value: string) => void
  invalid: boolean
  describedBy: string
}) {
  const lines = value.split("\n")
  const width = Math.max(...lines.map((line) => line.length))

  return (
    <div
      className={cn(
        "max-h-[32rem] min-h-64 overflow-auto rounded-xl border bg-background transition-colors focus-within:border-ring",
        invalid && "border-destructive focus-within:border-destructive"
      )}
    >
      <div className="flex min-h-64 w-fit min-w-full py-3">
        <div
          aria-hidden
          className="sticky left-0 z-10 w-11 shrink-0 bg-background pr-3 text-right font-data leading-6 text-muted-foreground/50 select-none"
        >
          {lines.map((_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <div
          className="relative flex-1 pr-4"
          style={{ minWidth: `${width + 4}ch` }}
        >
          <pre aria-hidden className={cn(TEXT, "text-muted-foreground")}>
            {highlightJson(value)}{" "}
          </pre>
          <textarea
            aria-label="Payload"
            aria-invalid={invalid}
            aria-describedby={describedBy}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className={cn(
              TEXT,
              "absolute inset-0 size-full resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none"
            )}
          />
        </div>
      </div>
    </div>
  )
}
