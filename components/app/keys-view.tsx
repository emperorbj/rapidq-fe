"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import {
  BanIcon,
  KeyRoundIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/app/project-shell"
import { EmptyState, ErrorState } from "@/components/app/states"
import { CopyButton } from "@/components/copy-button"
import { Field, FormError, SubmitButton } from "@/components/form"
import { TimeAgo } from "@/components/jobs/job-row"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDay } from "@/lib/format"
import {
  useCreateApiKey,
  useProject,
  useRevokeApiKey,
  useRotateApiKey,
} from "@/lib/queries"
import { setApiKey, useApiKey } from "@/lib/session"
import type { ApiKey, CreatedApiKey } from "@/lib/types"
import { cn } from "@/lib/utils"

const GRID =
  "grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-4 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_12rem_7rem_7rem_2rem]"

function KeysHeader() {
  return (
    <div className={cn(GRID, "h-9 border-b text-xs text-muted-foreground")}>
      <span>Name</span>
      <span className="hidden md:block">Key</span>
      <span className="hidden md:block">Last used</span>
      <span className="hidden md:block">Created</span>
    </div>
  )
}

function KeysSkeleton() {
  return (
    <div className="divide-y" aria-busy aria-label="Loading API keys">
      {[0, 1, 2].map((row) => (
        <div key={row} className={cn(GRID, "box-content h-14")}>
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="hidden h-3.5 w-36 md:block" />
          <Skeleton className="hidden h-3.5 w-16 md:block" />
          <Skeleton className="hidden h-3.5 w-20 md:block" />
          <Skeleton className="size-7 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

function KeyRow({
  apiKey,
  inUse,
  onRotate,
  onRevoke,
}: {
  apiKey: ApiKey
  inUse: boolean
  onRotate: () => void
  onRevoke: () => void
}) {
  const revoked = Boolean(apiKey.revoked_at)
  return (
    <div
      className={cn(GRID, "h-14 text-sm", revoked && "text-muted-foreground")}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className={cn("truncate font-medium", revoked && "line-through")}>
          {apiKey.name}
        </span>
        {(revoked || inUse) && (
          <span className="shrink-0 rounded-md border px-1.5 py-0.5 text-xs text-muted-foreground">
            {revoked ? "Revoked" : "Used by this tab"}
          </span>
        )}
      </span>
      <span className="hidden font-data text-muted-foreground md:block">
        {apiKey.masked_key}
      </span>
      <span className="hidden text-muted-foreground md:block">
        {apiKey.last_used_at ? <TimeAgo iso={apiKey.last_used_at} /> : "Never"}
      </span>
      <span className="hidden text-muted-foreground md:block">
        {formatDay(apiKey.created_at)}
      </span>
      {!revoked && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${apiKey.name}`}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={onRotate}>
              <RefreshCwIcon /> Rotate key
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={onRevoke}>
              <BanIcon /> Revoke key
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}

/** The one time a key is visible. Closes only through its button, so it isn't lost to a stray click. */
function RevealKey({
  projectId,
  created,
  onDone,
}: {
  projectId: string
  created: CreatedApiKey
  onDone: () => void
}) {
  const inUse = useApiKey(projectId) === created.key
  return (
    <div className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Copy your new key</DialogTitle>
        <DialogDescription>
          This is the only time {created.name} is shown. Store it with your
          app&apos;s other secrets.
        </DialogDescription>
      </DialogHeader>
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 rounded-lg border bg-background p-2 pl-3"
      >
        <code className="min-w-0 flex-1 font-data leading-5 break-all">
          {created.key}
        </code>
        <CopyButton
          value={created.key}
          label="Copy"
          showLabel
          variant="default"
        />
      </motion.div>
      <DialogFooter>
        <Button
          variant="ghost"
          disabled={inUse}
          onClick={() => setApiKey(projectId, created.key)}
        >
          {inUse ? "This tab is using it" : "Use it in this tab"}
        </Button>
        <Button variant="outline" onClick={onDone}>
          I&apos;ve saved it
        </Button>
      </DialogFooter>
    </div>
  )
}

type Step =
  | { name: "create" }
  | { name: "rotate" | "revoke"; apiKey: ApiKey }
  | { name: "reveal"; created: CreatedApiKey }

function KeyDialog({
  projectId,
  step,
  setStep,
}: {
  projectId: string
  step: Step
  setStep: (step: Step | null) => void
}) {
  const create = useCreateApiKey(projectId)
  const rotate = useRotateApiKey(projectId)
  const revoke = useRevokeApiKey(projectId)
  const reveal = (created: CreatedApiKey) =>
    setStep({ name: "reveal", created })

  if (step.name === "reveal") {
    return (
      <RevealKey
        projectId={projectId}
        created={step.created}
        onDone={() => setStep(null)}
      />
    )
  }

  if (step.name === "create") {
    return (
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          const name = String(
            new FormData(event.currentTarget).get("name")
          ).trim()
          if (name) create.mutate(name, { onSuccess: reveal })
        }}
      >
        <DialogHeader>
          <DialogTitle>New API key</DialogTitle>
          <DialogDescription>
            Name it after the app that will use it, so you know what breaks if
            you revoke it.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Field
            label="Name"
            name="name"
            placeholder="web-production"
            maxLength={100}
            autoComplete="off"
            required
            autoFocus
          />
          <FormError error={create.error} />
        </div>
        <DialogFooter>
          <SubmitButton pending={create.isPending}>Create key</SubmitButton>
        </DialogFooter>
      </form>
    )
  }

  const rotating = step.name === "rotate"
  const mutation = rotating ? rotate : revoke
  return (
    <div className="grid gap-5">
      <DialogHeader>
        <DialogTitle>
          {rotating ? "Rotate" : "Revoke"} {step.apiKey.name}?
        </DialogTitle>
        <DialogDescription>
          {rotating
            ? "You get a new key and the current one stops working immediately. Update your app right after."
            : "Requests with this key are rejected from now on. This can't be undone."}
        </DialogDescription>
      </DialogHeader>
      <FormError error={mutation.error} />
      <DialogFooter>
        <Button variant="outline" onClick={() => setStep(null)}>
          Keep it
        </Button>
        <SubmitButton
          type="button"
          variant={rotating ? "default" : "destructive"}
          pending={mutation.isPending}
          onClick={() => {
            if (rotating) {
              rotate.mutate(step.apiKey.id, { onSuccess: reveal })
            } else {
              revoke.mutate(step.apiKey.id, {
                onSuccess: () => {
                  setStep(null)
                  toast.success(`${step.apiKey.name} is revoked.`)
                },
              })
            }
          }}
        >
          {rotating ? "Rotate key" : "Revoke key"}
        </SubmitButton>
      </DialogFooter>
    </div>
  )
}

export function KeysView({ projectId }: { projectId: string }) {
  const { project, isError, error, refetch } = useProject(projectId)
  const tabKey = useApiKey(projectId)
  const [step, setStep] = React.useState<Step | null>(null)

  // Working keys first, then revoked ones; newest first in each group
  const apiKeys = project?.api_keys.toSorted(
    (a, b) =>
      Number(Boolean(a.revoked_at)) - Number(Boolean(b.revoked_at)) ||
      Date.parse(b.created_at) - Date.parse(a.created_at)
  )
  const createButton = (
    <Button onClick={() => setStep({ name: "create" })}>
      <PlusIcon /> New API key
    </Button>
  )

  return (
    <>
      <PageHeader title="API keys">
        {!isError && apiKeys?.length !== 0 && (
          <Button
            size="sm"
            disabled={!apiKeys}
            onClick={() => setStep({ name: "create" })}
          >
            <PlusIcon /> New API key
          </Button>
        )}
      </PageHeader>
      {isError && !apiKeys ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : !apiKeys ? (
        <>
          <KeysHeader />
          <KeysSkeleton />
        </>
      ) : apiKeys.length === 0 ? (
        <EmptyState
          icon={<KeyRoundIcon />}
          title="No keys yet"
          action={createButton}
        >
          Your app needs a key to submit jobs to this project. Make one per app,
          so you can revoke one without breaking the rest.{" "}
          <Link
            href="/docs#submit"
            className="text-active underline underline-offset-4"
          >
            See how to use one
          </Link>
          .
        </EmptyState>
      ) : (
        <>
          <KeysHeader />
          <ul className="divide-y border-b">
            {apiKeys.map((apiKey) => (
              <motion.li key={apiKey.id} layout="position">
                <KeyRow
                  apiKey={apiKey}
                  inUse={Boolean(tabKey?.startsWith(apiKey.prefix))}
                  onRotate={() => setStep({ name: "rotate", apiKey })}
                  onRevoke={() => setStep({ name: "revoke", apiKey })}
                />
              </motion.li>
            ))}
          </ul>
        </>
      )}
      <Dialog
        open={step !== null}
        onOpenChange={(open) => {
          if (!open && step?.name !== "reveal") setStep(null)
        }}
      >
        <DialogContent
          className="sm:max-w-md"
          showCloseButton={step?.name !== "reveal"}
        >
          {step && (
            <KeyDialog
              key={step.name}
              projectId={projectId}
              step={step}
              setStep={setStep}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
