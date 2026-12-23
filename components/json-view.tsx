import * as React from "react"

import { cn } from "@/lib/utils"

const TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g

/** Highlights JSON: keys in the main ink, strings green, other values amber. */
export function highlightJson(source: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let last = 0
  for (const match of source.matchAll(TOKEN)) {
    nodes.push(source.slice(last, match.index))
    const [text, string, colon] = match
    nodes.push(
      <span
        key={match.index}
        className={
          string && !colon
            ? "text-completed"
            : string
              ? "text-foreground"
              : "text-retrying"
        }
      >
        {text}
      </span>
    )
    last = match.index + text.length
  }
  nodes.push(source.slice(last))
  return nodes
}

export function JsonView({
  value,
  className,
}: {
  value: unknown
  className?: string
}) {
  return (
    <pre
      tabIndex={0}
      className={cn(
        "overflow-auto p-4 font-data leading-6 text-muted-foreground",
        className
      )}
    >
      {highlightJson(JSON.stringify(value, null, 2))}
    </pre>
  )
}
