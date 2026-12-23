import Image from "next/image"

// Captured from the real overview page; retake both when that page changes.
// Imported, not linked by path, so a new picture gets a new URL and skips old caches
import dashboardDark from "@/public/dashboard-dark.png"
import dashboardLight from "@/public/dashboard-light.png"

const ALT =
  "The rapidq overview page: jobs submitted and completed, failure rate, a chart of finished jobs and what is running now"

export function DashboardShot() {
  return (
    <div className="relative mt-10">
      <div
        aria-hidden
        className="absolute inset-x-[8%] -top-10 bottom-1/3 rounded-full bg-active/25 blur-[100px]"
      />
      <div className="relative rounded-2xl border bg-surface/60 p-2 shadow-panel">
        <Image
          src={dashboardLight}
          alt={ALT}
          sizes="(min-width: 80rem) 76rem, 100vw"
          className="rounded-xl dark:hidden"
        />
        <Image
          src={dashboardDark}
          alt={ALT}
          sizes="(min-width: 80rem) 76rem, 100vw"
          className="hidden rounded-xl dark:block"
        />
      </div>
    </div>
  )
}
