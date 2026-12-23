"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { Field, FormError, SubmitButton } from "@/components/form"
import { useLogin, useRegister } from "@/lib/queries"

const COPY = {
  login: {
    title: "Welcome back",
    submit: "Log in",
    switchText: "New to rapidq?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    title: "Create your account",
    submit: "Create account",
    switchText: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
}

/** Only follow ?next= to a path on this site, never to another origin. */
function safeNext(next: string | null) {
  return next?.startsWith("/projects") ? next : "/projects"
}

export function CredentialsForm({ mode }: { mode: keyof typeof COPY }) {
  const copy = COPY[mode]
  const router = useRouter()
  const next = safeNext(useSearchParams().get("next"))
  const login = useLogin()
  const register = useRegister()
  const mutation = mode === "login" ? login : register

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    mutation.mutate(
      {
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      },
      // An unverified account is sent on to /verify by the dashboard's own check
      { onSuccess: () => router.replace(mode === "login" ? next : "/verify") }
    )
  }

  return (
    <>
      <h1 className="font-display text-3xl">{copy.title}</h1>
      <form onSubmit={onSubmit} className="mt-8 grid gap-5">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          autoFocus
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "register" ? 8 : undefined}
          maxLength={128}
          hint={mode === "register" ? "At least 8 characters" : undefined}
          required
        />
        {mode === "login" && (
          <Link
            href="/reset-password"
            className="-mt-2 w-fit text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Forgot your password?
          </Link>
        )}
        <FormError error={mutation.error} />
        <SubmitButton
          pending={mutation.isPending || mutation.isSuccess}
          className="h-10"
        >
          {copy.submit}
        </SubmitButton>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        {copy.switchText}{" "}
        <Link
          href={copy.switchHref}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {copy.switchLabel}
        </Link>
      </p>
    </>
  )
}
