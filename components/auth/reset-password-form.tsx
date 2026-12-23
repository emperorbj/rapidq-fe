"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Field, FormError, SubmitButton } from "@/components/form"
import { Button } from "@/components/ui/button"
import { errorMessage } from "@/lib/api"
import { useRequestPasswordReset, useResetPassword } from "@/lib/queries"

// The API allows 5 emails an hour per address, so don't let people burn them by clicking
const RESEND_SECONDS = 60

export function ResetPasswordForm() {
  const [step, setStep] = React.useState<"email" | "code">("email")
  const [email, setEmail] = React.useState("")

  return (
    <>
      {step === "email" ? (
        <EmailStep
          onSent={(address) => {
            setEmail(address)
            setStep("code")
          }}
          onHaveCode={() => {
            setEmail("")
            setStep("code")
          }}
        />
      ) : (
        <CodeStep email={email} onBack={() => setStep("email")} />
      )}
      <p className="mt-6 text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </>
  )
}

function EmailStep({
  onSent,
  onHaveCode,
}: {
  onSent: (email: string) => void
  onHaveCode: () => void
}) {
  const request = useRequestPasswordReset()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email")).trim()
    request.mutate(email, { onSuccess: () => onSent(email) })
  }

  return (
    <>
      <h1 className="font-display text-3xl">Reset your password</h1>
      <p className="mt-3 text-muted-foreground">
        Enter your account&apos;s email and we&apos;ll send you a reset code.
      </p>
      <form onSubmit={onSubmit} className="mt-8 grid gap-5">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          autoFocus
        />
        <FormError error={request.error} />
        <SubmitButton pending={request.isPending} className="h-10">
          Send reset code
        </SubmitButton>
        <Button type="button" variant="ghost" onClick={onHaveCode}>
          I already have a code
        </Button>
      </form>
    </>
  )
}

function CodeStep({ email, onBack }: { email: string; onBack: () => void }) {
  const router = useRouter()
  const reset = useResetPassword()
  const resend = useRequestPasswordReset()
  const [wait, setWait] = React.useState(RESEND_SECONDS)

  React.useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    reset.mutate(
      {
        // Copying from an email often picks up a space or line break
        token: String(form.get("code")).trim(),
        new_password: String(form.get("password")),
      },
      {
        onSuccess: () => {
          toast.success("Password changed. Log in with your new password.")
          router.replace("/login")
        },
      }
    )
  }

  return (
    <>
      <h1 className="font-display text-3xl">Choose a new password</h1>
      <p className="mt-3 text-muted-foreground">
        {email ? (
          <>
            If{" "}
            <span className="font-medium break-all text-foreground">
              {email}
            </span>{" "}
            has an account, a reset code is on its way. It works for 30 minutes.
          </>
        ) : (
          "Paste the code from your latest reset email. It works for 30 minutes."
        )}
      </p>
      <form onSubmit={onSubmit} className="mt-8 grid gap-5">
        <Field
          label="Reset code"
          name="code"
          autoComplete="one-time-code"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="h-10 font-data"
          required
          autoFocus
        />
        <Field
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          hint="At least 8 characters. This signs you out everywhere else."
          required
        />
        <FormError error={reset.error} />
        <SubmitButton
          pending={reset.isPending || reset.isSuccess}
          className="h-10"
        >
          Change password
        </SubmitButton>
      </form>
      <div className="mt-4 flex items-center justify-between">
        {email && (
          <Button
            variant="outline"
            disabled={wait > 0 || resend.isPending}
            onClick={() =>
              resend.mutate(email, {
                onSuccess: () => {
                  setWait(RESEND_SECONDS)
                  toast.success("New code requested. Use the newest email.")
                },
                onError: (error) => toast.error(errorMessage(error)),
              })
            }
          >
            {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
          </Button>
        )}
        <Button variant="ghost" onClick={onBack}>
          {email ? "Use another email" : "Get a code"}
        </Button>
      </div>
    </>
  )
}
