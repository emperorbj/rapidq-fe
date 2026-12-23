"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "motion/react"
import {
  BookOpenIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  FolderSearchIcon,
  LayersIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"

import { projectNav } from "@/components/app/nav"
import { CommandMenu } from "@/components/app/command-menu"
import { CreateProjectDialog } from "@/components/app/create-project-dialog"
import { EmptyState } from "@/components/app/states"
import { UserMenu } from "@/components/app/user-menu"
import { LogoMark } from "@/components/brand/logo"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useProject } from "@/lib/queries"
import { cn } from "@/lib/utils"

function ProjectSwitcher({
  projectId,
  onCreate,
}: {
  projectId: string
  onCreate: () => void
}) {
  const router = useRouter()
  const { data: projects, project } = useProject(projectId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Switch project"
        className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-accent"
      >
        <LogoMark />
        {projects ? (
          <span className="flex-1 truncate">{project?.name ?? "Projects"}</span>
        ) : (
          <span className="flex-1">
            <Skeleton className="h-3.5 w-24" />
          </span>
        )}
        <ChevronsUpDownIcon className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        {projects?.map((item) => (
          <DropdownMenuItem
            key={item.id}
            onClick={() => router.push(`/projects/${item.id}`)}
          >
            <span className="flex-1 truncate">{item.name}</span>
            {item.id === projectId && <CheckIcon />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/projects")}>
          <LayersIcon /> All projects
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onCreate}>
          <PlusIcon /> New project
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Sidebar({
  projectId,
  layoutId,
  onSearch,
  onCreateProject,
}: {
  projectId: string
  layoutId: string
  onSearch: () => void
  onCreateProject: () => void
}) {
  const pathname = usePathname()
  const base = `/projects/${projectId}`

  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <ProjectSwitcher projectId={projectId} onCreate={onCreateProject} />
      <div className="flex gap-2">
        <Link
          href={`${base}/jobs/new`}
          className={cn(buttonVariants(), "flex-1")}
        >
          <PlusIcon /> New job
        </Link>
        <Button
          variant="outline"
          size="icon"
          aria-label="Search (Command K)"
          title="Search (⌘K)"
          onClick={onSearch}
        >
          <SearchIcon />
        </Button>
      </div>
      <nav className="grid gap-0.5">
        {projectNav(projectId).map(({ label, href, icon: Icon }) => {
          const active =
            href === base ? pathname === base : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-9 items-center rounded-lg px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                active && "font-medium text-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  className="absolute inset-0 rounded-lg border border-primary/20 bg-primary/10"
                  transition={{ type: "spring", stiffness: 500, damping: 42 }}
                />
              )}
              <span className="relative flex items-center gap-2.5">
                <Icon className={cn("size-4", active && "text-active")} />
                {label}
              </span>
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto grid gap-1">
        <Link
          href="/docs"
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BookOpenIcon className="size-4" />
          Docs
        </Link>
        <UserMenu />
      </div>
    </div>
  )
}

export function ProjectShell({
  projectId,
  children,
}: {
  projectId: string
  children: React.ReactNode
}) {
  const { data: projects, project } = useProject(projectId)
  const pathname = usePathname()
  const [searching, setSearching] = React.useState(false)
  const [creating, setCreating] = React.useState(false)
  // Remembering the path it was opened on closes the menu after navigating
  const [menuPath, setMenuPath] = React.useState<string | null>(null)

  const openSearch = () => {
    setMenuPath(null)
    setSearching(true)
  }
  const openCreate = () => {
    setMenuPath(null)
    setCreating(true)
  }
  const sidebar = (layoutId: string) => (
    <Sidebar
      projectId={projectId}
      layoutId={layoutId}
      onSearch={openSearch}
      onCreateProject={openCreate}
    />
  )

  return (
    <div className="flex h-svh flex-col bg-[radial-gradient(40rem_28rem_at_0%_0%,color-mix(in_oklab,var(--primary)_16%,transparent),transparent)] md:flex-row">
      <aside className="hidden w-60 shrink-0 md:block">
        {sidebar("nav-desktop")}
      </aside>
      <div className="flex h-14 shrink-0 items-center gap-2 px-3 md:hidden">
        <Sheet
          open={menuPath === pathname}
          onOpenChange={(open) => setMenuPath(open ? pathname : null)}
        >
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="Open menu" />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-64 p-0"
            showCloseButton={false}
          >
            <SheetTitle className="sr-only">Project menu</SheetTitle>
            {sidebar("nav-mobile")}
          </SheetContent>
        </Sheet>
        <span className="truncate text-sm font-medium">{project?.name}</span>
      </div>
      <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto border-t bg-surface md:my-2 md:mr-2 md:rounded-2xl md:border md:shadow-panel">
        {projects && !project ? (
          <EmptyState
            icon={<FolderSearchIcon />}
            title="We can't find that project"
            className="min-h-full"
            action={
              <Link href="/projects" className={buttonVariants()}>
                See your projects
              </Link>
            }
          >
            The link may be wrong, or the project may belong to another account.
          </EmptyState>
        ) : (
          children
        )}
      </main>
      <CommandMenu
        projectId={projectId}
        open={searching}
        onOpenChange={setSearching}
      />
      <CreateProjectDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}

export function PageHeader({
  title,
  children,
}: {
  title: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-surface/90 px-4 py-2 backdrop-blur-md sm:px-6">
      <h1 className="flex min-w-0 items-center gap-2 text-base font-semibold">
        {title}
      </h1>
      <div className="flex items-center gap-2">{children}</div>
    </header>
  )
}
