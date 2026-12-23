"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRightIcon, FolderPlusIcon, PlusIcon } from "lucide-react"

import { CreateProjectDialog } from "@/components/app/create-project-dialog"
import { EmptyState, ErrorState } from "@/components/app/states"
import { UserMenu } from "@/components/app/user-menu"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDay, plural } from "@/lib/format"
import { useProjects } from "@/lib/queries"
import type { ProjectWithKeys } from "@/lib/types"

// Used by the cards and their skeletons, so the page keeps its shape as it loads
const CARD = "panel flex h-44 flex-col p-5"
const GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"

/** A small stream drawn from the project's ID, so each one is recognisable. */
function ProjectMark({ id }: { id: string }) {
  const seed = (index: number) => parseInt(id.replaceAll("-", "")[index], 16)
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
      className="size-11 rounded-xl border bg-surface-2"
    >
      {[0, 1, 2, 3, 4].map((lane) => {
        const from = 9 + lane * 6.5
        const to = 9 + (seed(lane) / 15) * 26
        return (
          <g key={lane}>
            <path
              d={`M7 ${from}C16 ${from} 17 22 23 22`}
              className="stroke-active"
              opacity={0.45 + seed(lane + 5) / 28}
            />
            <path
              d={`M23 22C29 22 29 ${to} 37 ${to}`}
              className={
                lane === seed(12) % 5 ? "stroke-retrying" : "stroke-completed"
              }
            />
          </g>
        )
      })}
    </svg>
  )
}

function ProjectCard({ project }: { project: ProjectWithKeys }) {
  const activeKeys = project.api_keys.filter((key) => !key.revoked_at).length
  return (
    <Link
      href={`/projects/${project.id}`}
      className={`${CARD} group transition-[border-color,translate] outline-none hover:-translate-y-0.5 hover:border-active/50 focus-visible:border-ring`}
    >
      <span className="flex items-start justify-between">
        <ProjectMark id={project.id} />
        <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      </span>
      <span className="mt-auto block truncate text-lg leading-6 font-semibold">
        {project.name}
      </span>
      <span className="mt-1 block truncate text-sm leading-5 text-muted-foreground">
        {activeKeys ? plural(activeKeys, "API key") : "No API key"}, created{" "}
        {formatDay(project.created_at)}
      </span>
    </Link>
  )
}

function ProjectCardSkeleton() {
  return (
    <div className={CARD}>
      <Skeleton className="size-11 rounded-xl" />
      <Skeleton className="mt-auto mb-1 h-5 w-36" />
      <Skeleton className="mt-1.5 mb-0.5 h-3.5 w-48" />
    </div>
  )
}

export function ProjectsView() {
  const projects = useProjects()
  const [creating, setCreating] = React.useState(false)
  const isEmpty = projects.data?.length === 0

  return (
    <div className="min-h-svh bg-[radial-gradient(60rem_30rem_at_20%_-5%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent)]">
      <header>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" aria-label="rapidq home">
            <Logo />
          </Link>
          <UserMenu compact />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-14">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="font-display text-3xl">Projects</h1>
          {!isEmpty && !projects.isError && (
            <Button onClick={() => setCreating(true)} disabled={!projects.data}>
              <PlusIcon /> New project
            </Button>
          )}
        </div>
        {projects.isError ? (
          <div className="panel">
            <ErrorState
              error={projects.error}
              onRetry={() => projects.refetch()}
            />
          </div>
        ) : !projects.data ? (
          <div className={GRID} aria-busy aria-label="Loading projects">
            {[0, 1, 2].map((card) => (
              <ProjectCardSkeleton key={card} />
            ))}
          </div>
        ) : isEmpty ? (
          <div className="panel">
            <EmptyState
              icon={<FolderPlusIcon />}
              title="Start with a project"
              action={
                <Button onClick={() => setCreating(true)}>
                  <PlusIcon /> New project
                </Button>
              }
            >
              A project keeps one app&apos;s jobs, API keys and limits together.
              Most people make one per service or environment.
            </EmptyState>
          </div>
        ) : (
          <ul className={GRID}>
            {projects.data.map((project, index) => (
              <motion.li
                key={project.id}
                className="min-w-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(index, 8) * 0.04 }}
              >
                <ProjectCard project={project} />
              </motion.li>
            ))}
          </ul>
        )}
      </main>
      <CreateProjectDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}
