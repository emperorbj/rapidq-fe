import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col px-6 py-6">
      <Logo />
      <div className="flex flex-1 flex-col items-start justify-center">
        <h1 className="font-display text-5xl tracking-tight">
          Nothing in this lane
        </h1>
        <p className="mt-3 text-muted-foreground">
          The page you asked for doesn&apos;t exist.
        </p>
        <Link
          href="/projects"
          className={buttonVariants({ className: "mt-8" })}
        >
          Go to your projects
        </Link>
      </div>
    </main>
  )
}
