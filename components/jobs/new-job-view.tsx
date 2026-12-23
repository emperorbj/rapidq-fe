"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ChevronRightIcon, Loader2Icon, UploadIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/app/project-shell"
import { FormError, SubmitButton } from "@/components/form"
import { ApiKeyGate } from "@/components/jobs/api-key-gate"
import { PayloadEditor } from "@/components/jobs/payload-editor"
import { Segmented } from "@/components/segmented"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CATALOG,
  DEFAULT_MAX_ATTEMPTS,
  findJobType,
  WORKER_LABELS,
  WORKER_TYPES,
  type JobType,
} from "@/lib/catalog"
import { errorMessage } from "@/lib/api"
import { jobTypeHref } from "@/lib/docs/nav"
import { useSubmitJob, useUploadFile } from "@/lib/queries"
import { useApiKey } from "@/lib/session"
import { JOB_PRIORITIES, type JobPriority, type JsonObject } from "@/lib/types"

const PRIORITIES = [...JOB_PRIORITIES].reverse().map((value) => ({
  value,
  label: value[0].toUpperCase() + value.slice(1),
}))
const TYPE_ITEMS = CATALOG.map((type) => ({
  value: type.name,
  label: type.name,
}))

const pretty = (value: unknown) => JSON.stringify(value, null, 2)

function parsePayload(
  source: string
): { value: JsonObject; error: null } | { value: null; error: string } {
  try {
    const value: unknown = JSON.parse(source)
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return {
        value: null,
        error: "The payload has to be a JSON object: { … }",
      }
    }
    return { value: value as JsonObject, error: null }
  } catch (error) {
    return { value: null, error: `Not valid JSON yet. ${errorMessage(error)}` }
  }
}

function FileButton({
  file,
  projectId,
  apiKey,
  onUploaded,
}: {
  file: NonNullable<JobType["file"]>
  projectId: string
  apiKey: string | null
  onUploaded: (key: string) => void
}) {
  const input = React.useRef<HTMLInputElement>(null)
  const upload = useUploadFile(projectId, apiKey)

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={file.accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const chosen = event.target.files?.[0]
          event.target.value = "" // lets the same file be chosen again
          if (!chosen) return
          upload.mutate(chosen, {
            onSuccess: ({ key, name }) => {
              onUploaded(key)
              toast.success(`${name} uploaded. ${file.field} now points to it.`)
            },
            onError: (error) => toast.error(errorMessage(error)),
          })
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!apiKey || upload.isPending}
        title={apiKey ? undefined : "Add an API key first"}
        onClick={() => input.current?.click()}
      >
        {upload.isPending ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <UploadIcon />
        )}
        {upload.isPending ? "Uploading" : "Upload a file"}
      </Button>
    </>
  )
}

function NumberField({
  label,
  hint,
  ...props
}: { label: string; hint: string } & React.ComponentProps<typeof Input>) {
  const id = React.useId()
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min={1} inputMode="numeric" {...props} />
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

function JobForm({ projectId, type }: { projectId: string; type: JobType }) {
  const router = useRouter()
  const apiKey = useApiKey(projectId)
  const submit = useSubmitJob(projectId, apiKey)
  const [source, setSource] = React.useState(() => pretty(type.sample))
  const [priority, setPriority] = React.useState<JobPriority>("normal")
  const payload = parsePayload(source)
  const fileField = type.file?.field
  const needsFile = fileField === "input_key" && payload.value?.input_key === ""

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!payload.value) return
    const form = new FormData(event.currentTarget)
    const maxAttempts = Number(form.get("max_attempts"))
    const timeout = Number(form.get("timeout_seconds"))
    const runAt = String(form.get("run_at") ?? "")
    submit.mutate(
      {
        type: type.name,
        payload: payload.value,
        priority,
        ...(maxAttempts ? { max_attempts: maxAttempts } : {}),
        ...(timeout ? { timeout_seconds: timeout } : {}),
        // The input holds local time; the API requires a timezone
        ...(runAt ? { run_at: new Date(runAt).toISOString() } : {}),
      },
      {
        onSuccess: (job) =>
          router.push(`/projects/${projectId}/jobs/${job.id}`),
      }
    )
  }

  function onUploaded(key: string) {
    if (!type.file) return
    const field = type.file.field
    setSource((current) => {
      const { value } = parsePayload(current)
      const next: JsonObject = { ...(value ?? type.sample), [field]: key }
      // A Word document is built from blocks or from a template, never both
      if (field === "template_key") delete next.blocks
      return pretty(next)
    })
  }

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form onSubmit={onSubmit} className="grid min-w-0 gap-7">
        <div>
          <div className="mb-2 flex h-7 items-center justify-between">
            <span className="text-sm font-medium">Payload</span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={source === pretty(type.sample)}
                onClick={() => setSource(pretty(type.sample))}
              >
                Reset
              </Button>
              {type.file && (
                <FileButton
                  file={type.file}
                  projectId={projectId}
                  apiKey={apiKey}
                  onUploaded={onUploaded}
                />
              )}
            </div>
          </div>
          <PayloadEditor
            value={source}
            onChange={setSource}
            invalid={payload.error !== null}
            describedBy="payload-status"
          />
          <p
            id="payload-status"
            aria-live="polite"
            className="mt-2 min-h-5 text-sm text-muted-foreground"
          >
            {payload.error ??
              (needsFile
                ? "Upload a file, or paste its key as input_key."
                : "")}
          </p>
        </div>

        <div className="grid gap-2">
          <span className="text-sm font-medium">Priority</span>
          <Segmented
            label="Priority"
            options={PRIORITIES}
            value={priority}
            onChange={setPriority}
          />
          <p className="text-xs text-muted-foreground">
            High and critical jobs use a separate, faster lane.
          </p>
        </div>

        <div className="grid items-start gap-5 sm:grid-cols-3">
          <NumberField
            label="Attempts"
            name="max_attempts"
            max={10}
            placeholder={String(DEFAULT_MAX_ATTEMPTS)}
            hint="Up to 10"
          />
          <NumberField
            label="Time limit (seconds)"
            name="timeout_seconds"
            max={type.maxTimeout}
            placeholder={String(type.timeout)}
            hint={`Up to ${type.maxTimeout}`}
          />
          <div className="grid gap-2">
            <Label htmlFor="run-at">Run at</Label>
            <Input id="run-at" name="run_at" type="datetime-local" />
            <p className="text-xs text-muted-foreground">
              Runs now if empty, up to 30 days ahead
            </p>
          </div>
        </div>

        <FormError error={submit.error} />
        <div className="flex items-center gap-4 border-t pt-5">
          <SubmitButton
            size="lg"
            className="px-4"
            pending={submit.isPending || submit.isSuccess}
            disabled={!apiKey || !payload.value || needsFile}
          >
            Submit job
          </SubmitButton>
          {!apiKey && (
            <span className="text-sm text-muted-foreground">
              Add an API key first.
            </span>
          )}
        </div>
      </form>

      <aside className="grid gap-8 lg:sticky lg:top-20">
        <div className="panel p-4">
          <ApiKeyGate projectId={projectId} />
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <h2 className="font-medium">Payload fields</h2>
            <Link
              href={jobTypeHref(type.name)}
              target="_blank"
              className="text-active underline-offset-4 hover:underline"
            >
              Read the docs
            </Link>
          </div>
          <dl className="mt-3 divide-y border-y">
            {type.fields.map((field) => (
              <div key={field.name} className="py-2.5">
                <dt className="flex items-baseline justify-between gap-3 font-data">
                  <span>{field.name}</span>
                  <span className="text-right text-muted-foreground">
                    {field.type}
                  </span>
                </dt>
                {(field.required || field.note) && (
                  <dd className="mt-1 text-xs text-muted-foreground">
                    {[field.required && "Required", field.note]
                      .filter(Boolean)
                      .join(". ")}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  )
}

export function NewJobView({ projectId }: { projectId: string }) {
  const router = useRouter()
  const requested = useSearchParams().get("type")
  const type = findJobType(requested ?? "") ?? CATALOG[0]

  return (
    <>
      <PageHeader
        title={
          <>
            <Link
              href={`/projects/${projectId}/jobs`}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Jobs
            </Link>
            <ChevronRightIcon className="size-4 text-muted-foreground" />
            New job
          </>
        }
      />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Select
            items={TYPE_ITEMS}
            value={type.name}
            onValueChange={(value) =>
              router.replace(`/projects/${projectId}/jobs/new?type=${value}`)
            }
          >
            <SelectTrigger
              aria-label="Job type"
              className="w-72 font-data data-[size=default]:h-10"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} align="start">
              {WORKER_TYPES.map((worker) => (
                <SelectGroup key={worker}>
                  <SelectLabel>{WORKER_LABELS[worker]}</SelectLabel>
                  {CATALOG.filter((item) => item.worker === worker).map(
                    (item) => (
                      <SelectItem
                        key={item.name}
                        value={item.name}
                        className="font-data"
                      >
                        {item.name}
                      </SelectItem>
                    )
                  )}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <p className="min-w-60 flex-1 text-sm text-muted-foreground">
            {type.summary}
          </p>
        </div>
        {/* A new key per type starts the form again from that type's sample */}
        <JobForm key={type.name} projectId={projectId} type={type} />
      </div>
    </>
  )
}
