"use client"

import * as React from "react"
import Link from "next/link"

import { JobStream } from "@/components/brand/job-stream"
import { buttonVariants } from "@/components/ui/button"

export function Hero() {
  const [failing, setFailing] = React.useState(25)
  const id = React.useId()

  return (
    <section className="relative -mt-16 flex min-h-[max(100svh,44rem)] flex-col overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[26rem] mask-b-from-85% sm:h-full">
        <JobStream
          failing={failing / 100}
          shift={0.3}
          lift={0.16}
          className="motion-safe:animate-in motion-safe:duration-1000 motion-safe:fade-in"
        />
      </div>
      <div className="relative mx-auto mt-auto w-full max-w-7xl px-6 pt-[24rem] pb-14">
        <h1 className="max-w-5xl font-display text-[clamp(2.4rem,6.2vw,5.5rem)] leading-[0.98] text-balance">
          Send the slow work somewhere else
        </h1>
        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
              Post a job over HTTP and get on with the request. rapidq runs it
              on a separate worker, retries it when it fails, and records every
              attempt.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Create a project
              </Link>
              <Link
                href="/docs"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Read the docs
              </Link>
            </div>
          </div>
          <div className="panel bg-surface/70 p-4 backdrop-blur-md">
            <label
              htmlFor={id}
              className="flex justify-between text-sm font-medium"
            >
              Make jobs fail
              <output htmlFor={id} className="text-retrying">
                {failing}%
              </output>
            </label>
            <input
              id={id}
              type="range"
              min={0}
              max={100}
              step={5}
              value={failing}
              onChange={(event) => setFailing(Number(event.target.value))}
              className="mt-3 block w-full cursor-pointer accent-retrying"
            />
            <p className="mt-2 text-sm text-pretty text-muted-foreground">
              {failing === 0
                ? "Every job goes straight through."
                : "Failed jobs loop back and run again."}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
