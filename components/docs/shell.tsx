"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon, SearchIcon } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { DocsSearch } from "@/components/docs/search"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { CATALOG, WORKER_LABELS, WORKER_TYPES } from "@/lib/catalog"
import { DOCS_PAGES, jobTypeHref } from "@/lib/docs/nav"
import { useToken } from "@/lib/session"
import { cn } from "@/lib/utils"

function DocsNav() {
  const pathname = usePathname()
  const link = (href: string) => ({
    href,
    "aria-current": pathname === href ? ("page" as const) : undefined,
  })
  const row =
    "flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary/20 aria-[current=page]:bg-primary/10 aria-[current=page]:text-foreground"
  return (
    <nav aria-label="Documentation" className="text-sm">
      <ul className="grid gap-0.5">
        {DOCS_PAGES.map(({ href, title, icon: Icon }) => (
          <li key={href}>
            <Link {...link(href)} className={cn(row, "h-9 font-medium")}>
              <Icon
                className={cn("size-4", pathname === href && "text-active")}
              />
              {title}
            </Link>
          </li>
        ))}
      </ul>
      {WORKER_TYPES.map((worker) => (
        <div key={worker} className="mt-7">
          <h2 className="px-2.5 font-medium">{WORKER_LABELS[worker]}</h2>
          <ul className="mt-1.5">
            {CATALOG.filter((job) => job.worker === worker).map((job) => (
              <li key={job.name}>
                <Link
                  {...link(jobTypeHref(job.name))}
                  className={cn(row, "h-8 font-data")}
                >
                  {job.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const signedIn = Boolean(useToken())
  const [searching, setSearching] = React.useState(false)
  // Remembering the path it was opened on closes the menu after navigating
  const [menuPath, setMenuPath] = React.useState<string | null>(null)

  return (
    <div className="min-h-svh bg-[radial-gradient(50rem_28rem_at_0%_0%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent)]">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-[88rem] items-center gap-3 px-4 sm:px-6">
          <Sheet
            open={menuPath === pathname}
            onOpenChange={(open) => setMenuPath(open ? pathname : null)}
          >
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open docs menu"
                  className="lg:hidden"
                />
              }
            >
              <MenuIcon />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 overflow-y-auto p-4"
              showCloseButton={false}
            >
              <SheetTitle className="sr-only">Docs menu</SheetTitle>
              <DocsNav />
            </SheetContent>
          </Sheet>
          <Link href="/" aria-label="rapidq home">
            <Logo />
          </Link>
          <Link
            href="/docs"
            className="hidden border-l pl-3 text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            Docs
          </Link>
          <Button
            variant="outline"
            aria-label="Search the docs"
            className="ml-auto text-muted-foreground sm:w-64 sm:justify-start"
            onClick={() => setSearching(true)}
          >
            <SearchIcon />
            <span className="hidden flex-1 text-left font-normal sm:block">
              Search the docs
            </span>
            <kbd className="hidden font-sans text-xs sm:block">⌘K</kbd>
          </Button>
          <Link
            href={signedIn ? "/projects" : "/register"}
            className={buttonVariants()}
          >
            {signedIn ? "Dashboard" : "Sign up"}
          </Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-[88rem] grid-cols-1 px-4 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
        <aside className="sticky top-16 hidden h-[calc(100svh-4rem)] overflow-y-auto py-8 pr-2 lg:block">
          <DocsNav />
        </aside>
        <main className="min-w-0 py-10 lg:py-14">{children}</main>
      </div>
      <DocsSearch open={searching} onOpenChange={setSearching} />
    </div>
  )
}
