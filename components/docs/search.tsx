"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { WorkerIcon } from "@/components/jobs/worker-icon"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { CATALOG } from "@/lib/catalog"
import { DOCS_PAGES, jobTypeHref } from "@/lib/docs/nav"

// Words people search for that the headings don't contain
const KEYWORDS: Record<string, string[]> = {
  "get-a-key": ["authentication", "X-API-Key", "token"],
  submit: ["POST /v1/jobs", "create"],
  result: ["poll", "webhook", "GET /v1/jobs"],
  options: ["priority", "schedule", "run_at", "max_attempts", "timeout"],
  upload: ["S3", "input_key", "POST /v1/files"],
  download: ["output_key", "PDF"],
  rules: ["25 MB", "7 days", "size", "delete"],
  retries: ["backoff", "attempts"],
  duplicates: ["idempotent", "twice"],
  codes: ["401", "404", "409", "422", "429", "500"],
  "rate-limit": ["429", "Retry-After", "too many requests"],
  limits: ["rate", "concurrency", "email", "payload size"],
}

export function DocsSearch({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  const go = (href: string) => () => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search the docs"
      description="Find a page, a job type or an error code"
    >
      <Command>
        <CommandInput placeholder="Search pages, job types, error codes" />
        <CommandList>
          <CommandEmpty>Nothing matches that.</CommandEmpty>
          {DOCS_PAGES.map(({ href, title, icon: Icon, sections }) => (
            <CommandGroup key={href} heading={title}>
              <CommandItem value={`${title} page`} onSelect={go(href)}>
                <Icon /> {title}
              </CommandItem>
              {sections.map((section) => (
                <CommandItem
                  key={section.id}
                  value={`${title} ${section.title}`}
                  keywords={KEYWORDS[section.id]}
                  onSelect={go(`${href}#${section.id}`)}
                  className="pl-8.5"
                >
                  {section.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          <CommandGroup heading="All job types">
            {CATALOG.map((job) => (
              <CommandItem
                key={job.name}
                value={job.name}
                keywords={[job.summary, job.name.replaceAll("_", " ")]}
                onSelect={go(jobTypeHref(job.name))}
              >
                <WorkerIcon worker={job.worker} />
                <span className="font-data">{job.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
