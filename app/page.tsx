import Link from "next/link"

import { JobStream } from "@/components/brand/job-stream"
import { Logo } from "@/components/brand/logo"
import { CatalogBrowser } from "@/components/landing/catalog-browser"
import { CodeSample } from "@/components/landing/code-sample"
import { DashboardShot } from "@/components/landing/dashboard-shot"
import { Guarantees } from "@/components/landing/guarantees"
import { Hero } from "@/components/landing/hero"
import { Lifecycle } from "@/components/landing/lifecycle"
import { QueueSimulation } from "@/components/landing/queue-simulation"
import { SiteHeader } from "@/components/landing/site-header"
import { buttonVariants } from "@/components/ui/button"
import { CATALOG } from "@/lib/catalog"

function SectionHeading({ lead, rest }: { lead: string; rest: string }) {
  return (
    <div className="max-w-3xl">
      <h2 className="font-display text-3xl leading-[1.08] text-balance sm:text-[2.75rem]">
        {lead}
      </h2>
      <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
        {rest}
      </p>
    </div>
  )
}

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <div className="mx-auto max-w-7xl px-6">
          <DashboardShot />

          <section className="py-28">
            <SectionHeading
              lead="Built for the day something breaks"
              rest="Queues go down, mailings pile up and runs time out. rapidq has a plan for each."
            />
            <div className="mt-12">
              <Guarantees />
            </div>
          </section>

          <section id="lifecycle" className="scroll-mt-16 pb-28">
            <SectionHeading
              lead="Every job ends somewhere you can see"
              rest="Pick an outcome and follow the job through it."
            />
            <div className="mt-12 panel p-6 sm:p-9">
              <Lifecycle />
            </div>
          </section>

          <section className="pb-28">
            <SectionHeading
              lead="Four kinds of worker, side by side"
              rest="Slow documents never block email. This is a simulation where about one run in four fails, so you can watch the retries."
            />
            <div className="mt-12 overflow-hidden panel">
              <QueueSimulation />
            </div>
          </section>

          <section id="catalog" className="scroll-mt-16 pb-28">
            <SectionHeading
              lead={`${CATALOG.length} job types, ready to call`}
              rest="Send a payload. There's no worker code to write or deploy."
            />
            <div className="mt-12">
              <CatalogBrowser />
            </div>
          </section>

          <section
            id="api"
            className="grid scroll-mt-16 items-start gap-12 pb-28 lg:grid-cols-[1fr_1.2fr]"
          >
            <div>
              <SectionHeading
                lead="One request in"
                rest="The response has a job ID you can poll."
              />
              <dl className="mt-10 divide-y border-y text-sm">
                {[
                  ["POST", "/v1/jobs", "Submit a job"],
                  ["GET", "/v1/jobs/{id}", "Status, result and attempts"],
                  ["POST", "/v1/jobs/{id}/cancel", "Stop a job"],
                  [
                    "POST",
                    "/v1/jobs/{id}/retry",
                    "Run a dead or failed job again",
                  ],
                  ["POST", "/v1/files", "Get an upload URL"],
                ].map(([method, path, text]) => (
                  <div
                    key={path + method}
                    className="grid gap-1 py-3 sm:grid-cols-[14rem_1fr]"
                  >
                    <dt className="flex gap-3 font-data leading-5">
                      <span className="w-8 text-muted-foreground">
                        {method}
                      </span>
                      {path}
                    </dt>
                    <dd className="text-muted-foreground">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <CodeSample />
          </section>
        </div>

        <section className="relative overflow-hidden">
          <div className="absolute inset-0 mask-t-from-60%">
            <JobStream failing={0} lift={-0.6} strength={0.6} />
          </div>
          <div className="relative mx-auto flex min-h-[46rem] max-w-7xl flex-col items-start px-6 pt-16">
            <h2 className="max-w-3xl font-display text-4xl leading-[1.02] text-balance sm:text-6xl">
              Your next request doesn&apos;t have to wait
            </h2>
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", className: "mt-8" })}
            >
              Create a project
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8 text-sm text-muted-foreground">
          <Logo className="text-foreground" />
          <Link href="/docs" className="hover:text-foreground">
            Docs
          </Link>
          <span className="hidden sm:block">
            Press{" "}
            <kbd className="rounded border px-1.5 py-0.5 font-data">D</kbd> to
            switch theme
          </span>
        </div>
      </footer>
    </>
  )
}
