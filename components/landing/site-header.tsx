"use client"

import * as React from "react"
import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { buttonVariants } from "@/components/ui/button"
import { useToken } from "@/lib/session"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  const signedIn = Boolean(useToken())
  const [scrolled, setScrolled] = React.useState(false)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors",
        scrolled ? "bg-background/85 backdrop-blur-lg" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" aria-label="rapidq home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <a
            href="#lifecycle"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "hidden text-muted-foreground md:inline-flex"
            )}
          >
            How it works
          </a>
          <a
            href="#catalog"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "hidden text-muted-foreground md:inline-flex"
            )}
          >
            Job types
          </a>
          <a
            href="#api"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "hidden text-muted-foreground md:inline-flex"
            )}
          >
            API
          </a>
          <Link
            href="/docs"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "mr-3 hidden text-muted-foreground md:inline-flex"
            )}
          >
            Docs
          </Link>
          {signedIn ? (
            <Link href="/projects" className={buttonVariants()}>
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost" })}
              >
                Log in
              </Link>
              <Link href="/register" className={buttonVariants()}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
