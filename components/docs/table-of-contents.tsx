"use client"

import * as React from "react"

import type { DocsPage } from "@/lib/docs/nav"
import { cn } from "@/lib/utils"

export function TableOfContents({
  sections,
}: {
  sections: DocsPage["sections"]
}) {
  const [current, setCurrent] = React.useState(sections[0]?.id)

  React.useEffect(() => {
    function onScroll() {
      const atEnd =
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 4
      const passed = sections.filter(
        ({ id }) =>
          (document.getElementById(id)?.getBoundingClientRect().top ?? 1) < 140
      )
      setCurrent((atEnd ? sections : passed).at(-1)?.id ?? sections[0]?.id)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [sections])

  // Kept while empty, so the text column has the same width on every page
  if (sections.length === 0) return <div className="hidden xl:block" />
  return (
    <nav
      aria-labelledby="on-this-page"
      className="sticky top-24 hidden self-start text-sm xl:block"
    >
      <h2 id="on-this-page" className="font-medium">
        On this page
      </h2>
      <ul className="mt-3 border-l">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              className={cn(
                "-ml-px block border-l border-transparent py-1.5 pl-4 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:underline",
                id === current && "border-active text-foreground"
              )}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
