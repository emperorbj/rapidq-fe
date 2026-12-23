import type { Metadata } from "next"
import Link from "next/link"

import { C, DocsArticle, P } from "@/components/docs/page"
import { WorkerIcon } from "@/components/jobs/worker-icon"
import { CATALOG, WORKER_LABELS, WORKER_TYPES } from "@/lib/catalog"
import { WORKER_INTRO } from "@/lib/docs/job-types"
import { JOB_TYPES_PAGE as page, jobTypeHref } from "@/lib/docs/nav"

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
}

export default function Page() {
  return (
    <DocsArticle page={page}>
      <P className="mt-8">
        Put the name in <C>type</C> and its fields in <C>payload</C>. Payloads
        are checked when you submit, so a wrong or misspelled field is rejected
        before the job is created. Dates are written as <C>2026-12-23</C>.
      </P>
      {WORKER_TYPES.map((worker) => (
        <section key={worker} className="pt-12">
          <h2 className="font-display text-xl leading-7">
            {WORKER_LABELS[worker]}
          </h2>
          <p className="mt-1 text-muted-foreground">{WORKER_INTRO[worker]}</p>
          <ul className="mt-5 divide-y overflow-hidden panel">
            {CATALOG.filter((job) => job.worker === worker).map((job) => (
              <li key={job.name}>
                <Link
                  href={jobTypeHref(job.name)}
                  className="flex items-center gap-4 px-4 py-3.5 transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent"
                >
                  <WorkerIcon worker={worker} />
                  <span className="min-w-0">
                    <span className="block font-data leading-5 break-words">
                      {job.name}
                    </span>
                    <span className="mt-0.5 block text-sm text-pretty text-muted-foreground">
                      {job.summary}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </DocsArticle>
  )
}
