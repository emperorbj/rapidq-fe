import {
  FileUpIcon,
  LayersIcon,
  RotateCwIcon,
  TriangleAlertIcon,
  ZapIcon,
} from "lucide-react"

export interface DocsPage {
  href: string
  title: string
  description: string
  icon: typeof ZapIcon
  sections: { id: string; title: string }[]
}

// The sidebar, search, page headings and "On this page" all read from here
export const QUICKSTART: DocsPage = {
  href: "/docs",
  title: "Quickstart",
  description: "Get a key, send your first job and read its result.",
  icon: ZapIcon,
  sections: [
    { id: "get-a-key", title: "Get an API key" },
    { id: "submit", title: "Submit a job" },
    { id: "result", title: "Get the result" },
    { id: "options", title: "Job options" },
    { id: "production", title: "Before you go live" },
  ],
}

export const JOB_TYPES_PAGE: DocsPage = {
  href: "/docs/job-types",
  title: "Job types",
  description:
    "Every kind of work rapidq can do, with its fields, an example and what comes back.",
  icon: LayersIcon,
  sections: [],
}

export const FILES: DocsPage = {
  href: "/docs/files",
  title: "Files",
  description:
    "Upload a file for a job to read, and download the files that jobs make.",
  icon: FileUpIcon,
  sections: [
    { id: "upload", title: "Upload a file" },
    { id: "use", title: "Use it in a job" },
    { id: "download", title: "Download a result" },
    { id: "rules", title: "Limits and expiry" },
  ],
}

export const STATUSES: DocsPage = {
  href: "/docs/statuses",
  title: "Statuses and retries",
  description:
    "What each status means, when a job is tried again, and how to stop or rerun one.",
  icon: RotateCwIcon,
  sections: [
    { id: "statuses", title: "Statuses" },
    { id: "retries", title: "Automatic retries" },
    { id: "failed-or-dead", title: "Failed or dead" },
    { id: "retry", title: "Retry a job yourself" },
    { id: "cancel", title: "Cancel a job" },
    { id: "duplicates", title: "Avoiding duplicates" },
  ],
}

export const ERRORS: DocsPage = {
  href: "/docs/errors",
  title: "Errors and limits",
  description:
    "What each error response means, what to do about it, and the limits to plan for.",
  icon: TriangleAlertIcon,
  sections: [
    { id: "format", title: "Error format" },
    { id: "codes", title: "Status codes" },
    { id: "rate-limit", title: "Handling the rate limit" },
    { id: "limits", title: "Limits" },
  ],
}

export const DOCS_PAGES = [QUICKSTART, JOB_TYPES_PAGE, FILES, STATUSES, ERRORS]

export const jobTypeHref = (name: string) => `/docs/job-types/${name}`
