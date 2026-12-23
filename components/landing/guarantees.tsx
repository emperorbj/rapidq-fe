import { StatusIcon } from "@/components/jobs/status"
import { cn } from "@/lib/utils"

function SavedFirst() {
  return (
    <svg viewBox="0 0 320 150" fill="none" className="w-full max-w-sm">
      <g className="stroke-active" strokeWidth="1.5">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={1 - i * 0.22}>
            <path
              d={`M40 ${42 + i * 22}v14c0 8 22 14 50 14s50-6 50-14v-14`}
              className="fill-active/10"
            />
            <ellipse
              cx="90"
              cy={42 + i * 22}
              rx="50"
              ry="14"
              className="fill-surface"
            />
          </g>
        ))}
        <ellipse cx="90" cy="42" rx="50" ry="14" className="fill-active/30" />
      </g>
      <path
        d="M148 70c40 0 40-26 84-26"
        strokeWidth="2"
        strokeDasharray="1 8"
        strokeLinecap="round"
        className="stroke-muted-foreground"
      />
      <path
        d="M148 88c40 0 40 24 84 24"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-completed"
      />
      <g fontSize="13" className="fill-foreground">
        <text x="240" y="48" className="fill-muted-foreground">
          Queue down
        </text>
        <text x="240" y="116">
          Sent later
        </text>
      </g>
    </svg>
  )
}

function OwnLane() {
  const lane = (y: number, count: number, fill: string, gap: number) =>
    Array.from({ length: count }, (_, i) => (
      <rect
        key={i}
        x={22 + i * gap}
        y={y}
        width={gap - 5}
        height="26"
        rx="6"
        className={fill}
        opacity={0.3 + (0.7 * (i + 1)) / count}
      />
    ))
  return (
    <svg viewBox="0 0 320 150" className="w-full max-w-sm">
      <g fontSize="13" className="fill-muted-foreground">
        <text x="22" y="24">
          High
        </text>
        <text x="22" y="92">
          Standard
        </text>
      </g>
      <rect
        x="248"
        y="34"
        width="50"
        height="26"
        rx="6"
        className="fill-retrying"
      />
      {lane(102, 13, "fill-active", 21.5)}
      <path
        d="M22 47h214"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 8"
        className="stroke-retrying"
      />
    </svg>
  )
}

function Checkpoints() {
  return (
    <div className="w-full space-y-3 text-sm">
      {[
        ["First run", "0%", "46%"],
        ["Second run", "46%", "38%"],
        ["Third run", "84%", "16%"],
      ].map(([label, left, width], i) => (
        <div key={label} className="flex items-center gap-4">
          <span className="w-22 text-muted-foreground">{label}</span>
          <span className="relative h-6 flex-1 rounded-md bg-muted">
            <span
              className={cn(
                "absolute inset-y-0 rounded-md",
                i === 2 ? "bg-completed" : "bg-active"
              )}
              style={{ left, width }}
            />
          </span>
          <StatusIcon status={i === 2 ? "completed" : "queued"} />
        </div>
      ))}
    </div>
  )
}

const ITEMS = [
  {
    title: "Saved before it's sent",
    text: "Every job is written to Postgres first. If the queue is unreachable, a sweep sends it later.",
    art: <SavedFirst />,
    span: "lg:col-span-5",
  },
  {
    title: "Urgent work has its own lane",
    text: "Critical and high priority jobs skip the standard queue, so a mailing to 1,000 people can't hold up a sign-in code.",
    art: <OwnLane />,
    span: "lg:col-span-7",
  },
  {
    title: "Long jobs pick up where they stopped",
    text: "Handlers save a checkpoint before time runs out and continue in a fresh run.",
    art: <Checkpoints />,
    span: "lg:col-span-12 lg:grid lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-16",
  },
]

export function Guarantees() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {ITEMS.map(({ title, text, art, span }, index) => (
        <article
          key={title}
          className={cn("flex flex-col gap-8 panel p-7 sm:p-9", span)}
        >
          <div className={cn("max-w-md", index < 2 && "order-last mt-auto")}>
            <h3 className="font-display text-xl leading-7">{title}</h3>
            <p className="mt-3 text-pretty text-muted-foreground">{text}</p>
          </div>
          <div aria-hidden>{art}</div>
        </article>
      ))}
    </div>
  )
}
