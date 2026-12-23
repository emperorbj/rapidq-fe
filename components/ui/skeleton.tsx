import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "relative block overflow-hidden rounded-md bg-muted after:absolute after:inset-0 after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-(--shimmer) after:to-transparent",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
