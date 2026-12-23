"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { PlusIcon } from "lucide-react"

import { projectNav } from "@/components/app/nav"
import { STATUS_META, StatusIcon } from "@/components/jobs/status"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { CATALOG } from "@/lib/catalog"
import { useProjects } from "@/lib/queries"
import { JOB_STATUSES } from "@/lib/types"

export function CommandMenu({
  projectId,
  open,
  onOpenChange,
}: {
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { data: projects } = useProjects()
  const base = `/projects/${projectId}`

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  const go = (href: string) => () => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search"
      description="Jump to a page, start a job or switch project"
    >
      <Command>
        <CommandInput placeholder="Where to?" />
        <CommandList>
          <CommandEmpty>Nothing matches that.</CommandEmpty>
          <CommandGroup heading="Go to">
            {projectNav(projectId).map(({ label, href, icon: Icon }) => (
              <CommandItem key={href} onSelect={go(href)}>
                <Icon /> {label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Jobs by status">
            {JOB_STATUSES.map((status) => (
              <CommandItem
                key={status}
                value={`${STATUS_META[status].label} jobs`}
                onSelect={go(`${base}/jobs?status=${status}`)}
              >
                <StatusIcon status={status} /> {STATUS_META[status].label} jobs
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="New job">
            {CATALOG.map((type) => (
              <CommandItem
                key={type.name}
                value={`new ${type.name}`}
                onSelect={go(`${base}/jobs/new?type=${type.name}`)}
              >
                <PlusIcon />
                <span className="font-data">{type.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          {projects && projects.length > 1 && (
            <CommandGroup heading="Switch project">
              {projects
                .filter((project) => project.id !== projectId)
                .map((project) => (
                  <CommandItem
                    key={project.id}
                    value={`project ${project.name} ${project.id}`}
                    onSelect={go(`/projects/${project.id}`)}
                  >
                    {project.name}
                  </CommandItem>
                ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
