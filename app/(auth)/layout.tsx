import Link from "next/link"

import { JobStream } from "@/components/brand/job-stream"
import { Logo } from "@/components/brand/logo"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(28rem,1fr)_1.5fr]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Link href="/" aria-label="rapidq home" className="w-fit">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          {children}
        </main>
      </div>
      <aside className="relative m-3 hidden overflow-hidden panel lg:block">
        <JobStream
          failing={0.45}
          lift={0.2}
          shift={0.1}
          className="absolute inset-0"
        />
        <p className="absolute inset-x-10 bottom-10 max-w-lg font-display text-3xl leading-[1.1] text-balance">
          Jobs that fail come back around for another try
        </p>
      </aside>
    </div>
  )
}
