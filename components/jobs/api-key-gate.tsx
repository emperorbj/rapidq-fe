"use client"

import * as React from "react"
import { KeyRoundIcon } from "lucide-react"
import { toast } from "sonner"

import { FormError, SubmitButton } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCreateApiKey } from "@/lib/queries"
import { setApiKey, useApiKey } from "@/lib/session"

/**
 * The API accepts job submissions and file requests only with a project API key,
 * and never shows a key twice, so the user pastes one or creates one here.
 */
export function ApiKeyGate({ projectId }: { projectId: string }) {
  const apiKey = useApiKey(projectId)
  const create = useCreateApiKey(projectId)

  if (apiKey) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <KeyRoundIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">
          Using key <span className="font-data">{apiKey.slice(0, 11)}…</span>
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setApiKey(projectId, null)}
        >
          Forget
        </Button>
      </div>
    )
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const key = String(new FormData(event.currentTarget).get("api-key")).trim()
    if (key) setApiKey(projectId, key)
  }

  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-medium">
        <KeyRoundIcon className="size-4 text-muted-foreground" /> Add an API key
      </p>
      <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
        Submitting jobs and opening files needs one of this project&apos;s keys.
        It stays in this tab and is gone when you close it.
      </p>
      <form onSubmit={onSubmit} className="mt-3 flex gap-2">
        <Input
          name="api-key"
          type="password"
          placeholder="rq_…"
          aria-label="API key"
          autoComplete="off"
          required
        />
        <Button type="submit" variant="outline">
          Use key
        </Button>
      </form>
      <div className="mt-2">
        <SubmitButton
          type="button"
          variant="link"
          className="h-auto px-0"
          pending={create.isPending}
          onClick={() =>
            create.mutate("Dashboard", {
              onSuccess: ({ key }) => {
                setApiKey(projectId, key)
                toast.success(
                  "Created a key named Dashboard. This tab is using it."
                )
              },
            })
          }
        >
          Create a key for me
        </SubmitButton>
      </div>
      <FormError error={create.error} />
    </div>
  )
}
