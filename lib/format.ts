"use client"

import { useSyncExternalStore } from "react"

let now = Date.now()
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

// Defined once: a new function on each render would make React resubscribe every
// time, and each fresh start moves the clock, which renders again without end
function subscribe(listener: () => void) {
  if (listeners.size === 0) now = Date.now()
  listeners.add(listener)
  timer ??= setInterval(() => {
    now = Date.now()
    listeners.forEach((l) => l())
  }, 1000)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = undefined
    }
  }
}
const getNow = () => now

/** The current time, re-rendering once a second. One shared timer for the whole page. */
export function useNow() {
  return useSyncExternalStore(subscribe, getNow, () => 0)
}

export function formatDuration(seconds: number | null | undefined) {
  if (seconds == null) return "–"
  if (seconds < 0.001) return "<1ms"
  if (seconds < 1) return `${Math.round(seconds * 1000)}ms`
  if (seconds < 60)
    return `${seconds < 10 ? seconds.toFixed(1) : Math.round(seconds)}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ${Math.round(seconds % 60)}s`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

export function formatAgo(iso: string, nowMs: number) {
  const seconds = Math.round((nowMs - Date.parse(iso)) / 1000)
  const future = seconds < -1
  const s = Math.abs(seconds)
  const text =
    s < 2
      ? "now"
      : s < 60
        ? `${s}s`
        : s < 3600
          ? `${Math.floor(s / 60)}m`
          : s < 86400
            ? `${Math.floor(s / 3600)}h`
            : `${Math.floor(s / 86400)}d`
  if (text === "now") return "just now"
  return future ? `in ${text}` : `${text} ago`
}

const dateTime = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
})
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))

const day = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
})
export const formatDay = (iso: string) => day.format(new Date(iso))

export const secondsBetween = (from: string | null, to: string | null) =>
  from && to ? Math.max(0, (Date.parse(to) - Date.parse(from)) / 1000) : null

export const formatNumber = (value: number) => value.toLocaleString("en-US")

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`
