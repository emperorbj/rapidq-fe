"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { errorMessage } from "@/lib/api"

export function Field({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & React.ComponentProps<typeof Input>) {
  const id = React.useId()
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="h-10"
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

export function FormError({ error }: { error: unknown }) {
  return (
    <AnimatePresence initial={false}>
      {error ? (
        <motion.p
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden text-sm whitespace-pre-line text-destructive"
        >
          {errorMessage(error)}
        </motion.p>
      ) : null}
    </AnimatePresence>
  )
}

export function SubmitButton({
  pending,
  children,
  disabled,
  ...props
}: { pending: boolean } & React.ComponentProps<typeof Button>) {
  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      {pending && <Loader2Icon className="animate-spin" />}
      {children}
    </Button>
  )
}
