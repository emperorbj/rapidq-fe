// Mirrors the Pydantic response schemas in rapidq/src/rapidq/schemas

export const JOB_STATUSES = [
  "queued",
  "active",
  "retrying",
  "completed",
  "failed",
  "dead",
  "cancelled",
] as const
export type JobStatus = (typeof JOB_STATUSES)[number]

export const JOB_PRIORITIES = ["critical", "high", "normal", "low"] as const
export type JobPriority = (typeof JOB_PRIORITIES)[number]

export type MetricsWindow = "1h" | "24h" | "7d"
export type Json =
  string | number | boolean | null | Json[] | { [key: string]: Json }
export type JsonObject = { [key: string]: Json }

export interface ApiResponse<T> {
  message: string
  data: T
}

export interface User {
  id: string
  email: string
  email_verified_at: string | null
  created_at: string
}

export interface Token {
  access_token: string
  token_type: "bearer"
  expires_in: number
}

export interface ApiKey {
  id: string
  name: string
  prefix: string
  masked_key: string
  created_at: string
  last_used_at: string | null
  revoked_at: string | null
}

export type CreatedApiKey = Omit<ApiKey, "masked_key"> & { key: string }

export interface Project {
  id: string
  name: string
  submit_rate_per_minute: number
  max_concurrent_jobs: number
  created_at: string
}

export type ProjectWithKeys = Project & { api_keys: ApiKey[] }

export interface JobSummary {
  id: string
  type: string
  priority: JobPriority
  status: JobStatus
  attempts: number
  max_attempts: number
  created_at: string
  started_at: string | null
  completed_at: string | null
}

export interface JobAttempt {
  attempt_no: number
  worker_id: string | null
  started_at: string
  finished_at: string | null
  error: string | null
}

export interface Job extends JobSummary {
  payload: JsonObject
  result: JsonObject | null
  checkpoint: JsonObject | null
  timeout_seconds: number
  enqueued_at: string | null
  run_at: string | null
  cancel_requested_at: string | null
  attempt_history: JobAttempt[]
}

export interface JobPage {
  items: JobSummary[]
  next_cursor: string | null
}

export interface JobCreate {
  type: string
  payload: JsonObject
  priority: JobPriority
  max_attempts?: number
  timeout_seconds?: number
  run_at?: string
}

export interface MetricsBucket {
  start: string
  completed: number
  failed: number
}

export interface ProjectMetrics {
  window: MetricsWindow
  since: string
  submitted: number
  finished: Record<"completed" | "failed" | "dead" | "cancelled", number>
  failure_rate: number | null
  completed_per_minute: number
  avg_run_seconds: number | null
  p95_run_seconds: number | null
  current: Record<"queued" | "retrying" | "active", number>
  by_type: {
    type: string
    completed: number
    failed: number
    avg_run_seconds: number | null
  }[]
  timeline: MetricsBucket[]
}

export interface LaneDepth {
  waiting: number
  in_flight: number
  delayed: number
}

export interface WorkerStatus {
  worker_type: string
  last_seen_at: string | null
  running_jobs: number
  invocations_last_hour: number
  outcomes_last_hour: Record<string, number>
  queues: Record<"high" | "standard" | "dlq", LaneDepth | null> | null
}

export interface FileUpload {
  key: string
  upload_url: string
  upload_fields: Record<string, string>
  max_size_bytes: number
  expires_in_seconds: number
}
