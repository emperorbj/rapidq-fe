"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Field, FormError, SubmitButton } from "@/components/form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCreateProject } from "@/lib/queries"

export function CreateProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const create = useCreateProject()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name")).trim()
    if (!name) return
    create.mutate(name, {
      onSuccess: (project) => {
        onOpenChange(false)
        router.push(`/projects/${project.id}`)
      },
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) create.reset()
        onOpenChange(next)
      }}
    >
      <DialogContent>
        <form onSubmit={onSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>New project</DialogTitle>
            <DialogDescription>
              Each project has its own jobs, API keys and limits.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Field
              label="Name"
              name="name"
              placeholder="billing-service"
              maxLength={100}
              autoComplete="off"
              required
              autoFocus
            />
            <FormError error={create.error} />
          </div>
          <DialogFooter>
            <SubmitButton pending={create.isPending}>
              Create project
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
