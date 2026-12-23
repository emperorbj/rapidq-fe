"use client"

import { useSyncExternalStore } from "react"

// The login token lives in localStorage (shared by tabs, 60 minute lifetime set by the API).
// Project API keys never expire, so they only ever go in sessionStorage: gone when the tab closes.
const TOKEN_KEY = "rapidq.token"
const API_KEY_PREFIX = "rapidq.api-key."

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

export function getToken(): string | null {
  const raw = localStorage.getItem(TOKEN_KEY)
  if (!raw) return null
  const [expiresAt, token] = raw.split("|")
  return token && Number(expiresAt) > Date.now() ? token : null
}

export function setToken(token: string, expiresInSeconds: number) {
  localStorage.setItem(
    TOKEN_KEY,
    `${Date.now() + expiresInSeconds * 1000}|${token}`
  )
  notify()
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith(API_KEY_PREFIX)) sessionStorage.removeItem(key)
  }
  notify()
}

/** The token, null when signed out, or undefined while rendering on the server. */
export function useToken(): string | null | undefined {
  return useSyncExternalStore(subscribe, getToken, () => undefined)
}

const getApiKey = (projectId: string) =>
  sessionStorage.getItem(API_KEY_PREFIX + projectId)

export function setApiKey(projectId: string, key: string | null) {
  if (key) sessionStorage.setItem(API_KEY_PREFIX + projectId, key)
  else sessionStorage.removeItem(API_KEY_PREFIX + projectId)
  notify()
}

/** The API key this tab uses to submit jobs and open files for a project. */
export function useApiKey(projectId: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => getApiKey(projectId),
    () => null
  )
}
