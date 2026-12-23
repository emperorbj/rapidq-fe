"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { toast } from "sonner"

import { ErrorState } from "@/components/app/states"
import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Skeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import { useMe, useResendCode, useVerifyEmail } from "@/lib/queries"
import { clearSession, useToken } from "@/lib/session"

// Matches OTP_RESEND_COOLDOWN in the API, which ignores earlier requests
const RESEND_SECONDS = 60
const SLOTS = [0, 1, 2, 3, 4, 5]

export function VerifyForm() {
  const router = useRouter()
  const token = useToken()
  const me = useMe()
  const verify = useVerifyEmail()
  const resend = useResendCode()
  const [code, setCode] = React.useState("")
  const [wait, setWait] = React.useState(RESEND_SECONDS)

  const verified = Boolean(me.data?.email_verified_at)
  React.useEffect(() => {
    if (token === null) router.replace("/login")
    else if (verified) router.replace("/projects")
  }, [token, verified, router])

  React.useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  if (me.isError) {
    return <ErrorState error={me.error} onRetry={() => me.refetch()} />
  }
  const email = me.data?.email

  return (
    <>
      <h1 className="font-display text-3xl">Check your email</h1>
      <div className="mt-3 text-muted-foreground">
        We sent a 6-digit code to{" "}
        {email ? (
          <span className="font-medium break-all text-foreground">{email}</span>
        ) : (
          <Skeleton className="inline-block h-4 w-40 align-middle" />
        )}
        . It works for 10 minutes.
      </div>
      <InputOTP
        containerClassName="mt-8"
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={setCode}
        disabled={!email || verify.isPending || verified}
        aria-label="Verification code"
        autoFocus
        onComplete={(value: string) =>
          email &&
          verify.mutate({ email, code: value }, { onError: () => setCode("") })
        }
      >
        <InputOTPGroup className="w-full">
          {SLOTS.map((index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={verify.isError && !code}
              className="h-14 flex-1 text-xl"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <div className="mt-4 min-h-5">
        <FormError error={code ? null : verify.error} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <Button
          variant="outline"
          disabled={!email || wait > 0 || resend.isPending}
          onClick={() =>
            email &&
            resend.mutate(email, {
              onSuccess: () => {
                setWait(RESEND_SECONDS)
                toast.success("New code sent. The old one no longer works.")
              },
              onError: (error) => toast.error(errorMessage(error)),
            })
          }
        >
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </Button>
        <Button variant="ghost" onClick={clearSession}>
          Use another account
        </Button>
      </div>
    </>
  )
}
