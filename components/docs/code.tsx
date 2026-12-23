"use client"

import * as React from "react"

import { CopyButton } from "@/components/copy-button"
import { highlight } from "@/components/docs/highlight"
import { Segmented } from "@/components/segmented"
import { LANGUAGES, type Language, type Samples } from "@/lib/docs/samples"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "rapidq.docs-language"
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}
const getLanguage = (): Language =>
  LANGUAGES.find((l) => l.value === localStorage.getItem(STORAGE_KEY))?.value ??
  "curl"

function setLanguage(language: Language) {
  localStorage.setItem(STORAGE_KEY, language)
  listeners.forEach((listener) => listener())
}

function Pre({ children, className }: React.ComponentProps<"pre">) {
  return (
    <pre
      tabIndex={0}
      className={cn(
        "overflow-auto p-4 font-data leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        className
      )}
    >
      <code>{children}</code>
    </pre>
  )
}

/** One request in every language. Picking a language changes every sample in the docs. */
export function CodeTabs({ samples }: { samples: Samples }) {
  const language = React.useSyncExternalStore(
    subscribe,
    getLanguage,
    () => "curl" as const
  )
  return (
    <div className="my-6 min-w-0 overflow-hidden panel">
      <div className="flex items-center justify-between border-b p-2">
        <Segmented
          label="Language"
          options={LANGUAGES}
          value={language}
          onChange={setLanguage}
          className="border-transparent bg-transparent p-0"
        />
        <CopyButton value={samples[language]} label="Copy code" />
      </div>
      <Pre className="max-h-[36rem]">
        {highlight(samples[language], language)}
      </Pre>
    </div>
  )
}

export function CodeBlock({
  title,
  code,
  language = "json",
}: {
  title: string
  code: string
  language?: Language | "json"
}) {
  return (
    <div className="my-6 min-w-0 overflow-hidden panel">
      <div className="flex h-11 items-center justify-between border-b pr-2 pl-4 text-sm font-medium">
        {title}
        <CopyButton value={code} label={`Copy ${title}`} />
      </div>
      <Pre className="max-h-[32rem]">{highlight(code, language)}</Pre>
    </div>
  )
}
