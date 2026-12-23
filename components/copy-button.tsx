"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

export function CopyButton({
  value,
  label = "Copy",
  showLabel = false,
  ...props
}: {
  value: string
  label?: string
  showLabel?: boolean
} & Omit<React.ComponentProps<typeof Button>, "value" | "children">) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      toast.error(
        "Your browser blocked the clipboard. Select the text and copy it."
      )
    }
  }

  const Icon = copied ? CheckIcon : CopyIcon
  return (
    <Button
      type="button"
      variant="ghost"
      size={showLabel ? "sm" : "icon-sm"}
      aria-label={showLabel ? undefined : label}
      onClick={copy}
      {...props}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={String(copied)}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.1 }}
        >
          <Icon />
        </motion.span>
      </AnimatePresence>
      {showLabel && (copied ? "Copied" : label)}
    </Button>
  )
}
