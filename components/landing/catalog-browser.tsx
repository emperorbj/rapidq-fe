"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { JsonView } from "@/components/json-view"
import {
  CATALOG,
  findJobType,
  WORKER_LABELS,
  WORKER_TYPES,
} from "@/lib/catalog"
import { cn } from "@/lib/utils"

export function CatalogBrowser() {
  const [selected, setSelected] = React.useState("generate_invoice")
  const job = findJobType(selected)!

  return (
    <div className="grid overflow-hidden panel lg:grid-cols-[1fr_26rem]">
      <div className="grid gap-x-6 gap-y-8 p-6 sm:grid-cols-2">
        {WORKER_TYPES.map((worker) => (
          <div key={worker}>
            <h3 className="mb-2 px-2 text-sm text-muted-foreground">
              {WORKER_LABELS[worker]}
            </h3>
            <ul>
              {CATALOG.filter((type) => type.worker === worker).map((type) => (
                <li key={type.name}>
                  <button
                    type="button"
                    aria-pressed={type.name === selected}
                    onClick={() => setSelected(type.name)}
                    className={cn(
                      "relative flex h-8 w-full items-center rounded-md px-2 text-left font-data text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                      type.name === selected && "text-foreground"
                    )}
                  >
                    {type.name === selected && (
                      <motion.span
                        layoutId="catalog-selected"
                        className="absolute inset-0 rounded-md bg-accent"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 42,
                        }}
                      />
                    )}
                    <span className="relative">{type.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="order-first flex min-h-0 flex-col border-b bg-background/60 lg:order-none lg:min-h-[30rem] lg:border-b-0 lg:border-l">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={job.name}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="border-b p-5">
              <p className="font-data">{job.name}</p>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                {job.summary}
              </p>
            </div>
            <JsonView
              value={job.sample}
              className="h-60 flex-1 lg:h-auto lg:max-h-[26rem]"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
