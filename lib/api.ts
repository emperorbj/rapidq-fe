import axios, { AxiosError } from "axios"

import { clearSession, getToken } from "@/lib/session"

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status, or 0 when no response came back */
    readonly status: number
  ) {
    super(message)
    this.name = "ApiError"
  }
}

interface ValidationItem {
  loc?: (string | number)[]
  msg: string
}

function describe(error: AxiosError<{ detail?: string | ValidationItem[] }>) {
  const detail = error.response?.data?.detail
  if (typeof detail === "string") return detail
  if (Array.isArray(detail)) {
    // FastAPI's 422 body: one entry per invalid field
    return detail
      .map(({ loc = [], msg }) => {
        const field = loc.slice(1).join(".")
        const text = msg.replace(/^Value error, /, "")
        return field ? `${field}: ${text}` : text
      })
      .join("\n")
  }
  if (!error.response || error.response.status >= 500) {
    return "The rapidq API isn't responding. Check that it is running, then try again."
  }
  return `Request failed with status ${error.response.status}.`
}

// Deployed, the browser calls the API directly so its per-IP login limits see each user's own
// address. Without the variable (local development), Next.js proxies /api to API_URL.
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "/api").replace(/\/$/, "")

export const api = axios.create({
  baseURL: `${API_BASE}/v1`,
  timeout: 30_000,
})

api.interceptors.request.use((config) => {
  // Calls made with a project API key must not also carry the login token
  const token = config.headers.has("X-API-Key") ? null : getToken()
  if (token) config.headers.set("Authorization", `Bearer ${token}`)
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  if (!axios.isAxiosError(error)) return Promise.reject(error)
  // A rejected project key says nothing about the login, so only sign out for login calls
  const usedApiKey = error.config?.headers?.has("X-API-Key")
  if (error.response?.status === 401 && !usedApiKey) clearSession()
  return Promise.reject(
    new ApiError(describe(error), error.response?.status ?? 0)
  )
})

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Try again."
