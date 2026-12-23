import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { TableOfContents } from "@/components/docs/table-of-contents"
import { DOCS_PAGES, type DocsPage } from "@/lib/docs/nav"
import { cn } from "@/lib/utils"

function PreviousNext({ href }: { href: string }) {
  const index = DOCS_PAGES.findIndex((page) => page.href === href)
  if (index < 0) return null
  const previous = DOCS_PAGES[index - 1]
  const next = DOCS_PAGES[index + 1]
  const card =
    "panel flex flex-1 items-center gap-3 p-4 font-medium outline-none transition-colors hover:border-active/50 focus-visible:border-ring"
  return (
    <nav
      aria-label="More pages"
      className="mt-16 flex flex-col gap-4 sm:flex-row"
    >
      {previous && (
        <Link href={previous.href} className={card}>
          <ArrowLeftIcon className="size-4 text-muted-foreground" />
          {previous.title}
        </Link>
      )}
      {next && (
        <Link href={next.href} className={cn(card, "justify-end")}>
          {next.title}
          <ArrowRightIcon className="size-4 text-muted-foreground" />
        </Link>
      )}
    </nav>
  )
}

export function DocsArticle({
  page,
  children,
}: {
  page: Pick<DocsPage, "href" | "title" | "description" | "sections">
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_12rem]">
      <article className="mx-auto w-full max-w-3xl min-w-0">
        <h1 className="font-display text-3xl leading-tight break-words sm:text-4xl">
          {page.title}
        </h1>
        <p className="mt-4 text-lg text-pretty text-muted-foreground">
          {page.description}
        </p>
        {children}
        <PreviousNext href={page.href} />
      </article>
      <TableOfContents key={page.href} sections={page.sections} />
    </div>
  )
}

/** A heading people can link to. Its title comes from the page's own section list. */
export function Section({
  page,
  id,
  children,
}: {
  page: Pick<DocsPage, "sections">
  id: string
  children: React.ReactNode
}) {
  const title = page.sections.find((section) => section.id === id)?.title
  if (!title) throw new Error(`No section "${id}" on this docs page`)
  return (
    <section id={id} className="scroll-mt-24 pt-14">
      <h2 className="font-display text-xl leading-7">
        <a
          href={`#${id}`}
          className="underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          {title}
        </a>
      </h2>
      {children}
    </section>
  )
}

export function P({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("mt-4 leading-7 text-pretty text-foreground/85", className)}
      {...props}
    />
  )
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-foreground/85 marker:text-muted-foreground">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  )
}

export function C({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-md border bg-surface-2 px-1.5 py-0.5 font-data break-words text-foreground">
      {children}
    </code>
  )
}

export function DocsLink({
  className,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "font-medium text-active underline underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

/** For the few things that cost someone data or time if they miss them. */
export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-xl border border-retrying/30 bg-retrying/8 p-4 leading-7 text-pretty">
      {children}
    </div>
  )
}

export function DocsTable({
  head,
  rows,
}: {
  head: string[]
  rows: React.ReactNode[][]
}) {
  return (
    <div tabIndex={0} className="my-6 overflow-x-auto panel">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-muted-foreground">
          <tr>
            {head.map((cell) => (
              <th
                key={cell}
                className="px-4 py-3 font-medium whitespace-nowrap"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, index) => (
            <tr key={index} className="align-top">
              {row.map((cell, column) => (
                <td
                  key={column}
                  className={cn(
                    "px-4 py-3 leading-6",
                    column === 0 ? "whitespace-nowrap" : "min-w-40"
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
