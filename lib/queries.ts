"use client"

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import axios from "axios"

import { api, ApiError } from "@/lib/api"
import { clearSession, setApiKey, setToken, useToken } from "@/lib/session"
import type {
  ApiKey,
  ApiResponse,
  CreatedApiKey,
  FileUpload,
  Job,
  JobCreate,
  JobPage,
  JobStatus,
  MetricsWindow,
  Project,
  ProjectMetrics,
  ProjectWithKeys,
  Token,
  User,
  WorkerStatus,
} from "@/lib/types"

const OPEN_STATUSES: JobStatus[] = ["queued", "active", "retrying"]
export const isOpen = (status: JobStatus) => OPEN_STATUSES.includes(status)

const keys = {
  me: ["me"] as const,
  projects: ["projects"] as const,
  jobs: (projectId: string) => ["project", projectId, "jobs"] as const,
  job: (projectId: string, jobId: string) =>
    ["project", projectId, "job", jobId] as const,
  metrics: (projectId: string) => ["project", projectId, "metrics"] as const,
  workers: ["workers"] as const,
}

const get = async <T>(url: string, params?: object) =>
  (await api.get<T>(url, { params })).data
const post = async <T>(url: string, body?: unknown, apiKey?: string) =>
  (
    await api.post<T>(
      url,
      body,
      apiKey ? { headers: { "X-API-Key": apiKey } } : undefined
    )
  ).data

// --- account -----------------------------------------------------------------

export interface Credentials {
  email: string
  password: string
}

async function login(credentials: Credentials) {
  const { data } = await post<ApiResponse<Token>>("/auth/login", credentials)
  setToken(data.access_token, data.expires_in)
}

export const useLogin = () => useMutation({ mutationFn: login })

export const useRegister = () =>
  useMutation({
    mutationFn: async (credentials: Credentials) => {
      await post<ApiResponse<User>>("/auth/register", credentials)
      await login(credentials)
    },
  })

export function useMe() {
  const token = useToken()
  return useQuery({
    queryKey: keys.me,
    queryFn: () => get<User>("/auth/me"),
    enabled: Boolean(token),
    staleTime: 5 * 60_000,
  })
}

export function useVerifyEmail() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { email: string; code: string }) =>
      post<ApiResponse<User>>("/auth/verify-email", body),
    onSuccess: ({ data }) => queryClient.setQueryData(keys.me, data),
  })
}

export const useResendCode = () =>
  useMutation({
    mutationFn: (email: string) =>
      post<{ message: string }>("/auth/resend-verification", { email }),
  })

export const useRequestPasswordReset = () =>
  useMutation({
    mutationFn: (email: string) =>
      post<{ message: string }>("/auth/forgot-password", { email }),
  })

export const useResetPassword = () =>
  useMutation({
    mutationFn: (body: { token: string; new_password: string }) =>
      post<{ message: string }>("/auth/reset-password", body),
    // The API rejects every login made before the change, including this browser's
    onSuccess: clearSession,
  })

// --- projects and API keys ---------------------------------------------------

export const useProjects = () =>
  useQuery({
    queryKey: keys.projects,
    queryFn: () => get<ProjectWithKeys[]>("/projects"),
  })

export function useProject(projectId: string) {
  const query = useProjects()
  return {
    ...query,
    project: query.data?.find((project) => project.id === projectId),
  }
}

export function useCreateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) =>
      (await post<ApiResponse<Project>>("/projects", { name })).data,
    onSuccess: (project) => {
      queryClient.setQueryData<ProjectWithKeys[]>(keys.projects, (old) =>
        old ? [...old, { ...project, api_keys: [] }] : old
      )
      return queryClient.invalidateQueries({ queryKey: keys.projects })
    },
  })
}

export function useCreateApiKey(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) =>
      (
        await post<ApiResponse<CreatedApiKey>>(
          `/projects/${projectId}/api-keys`,
          { name }
        )
      ).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.projects }),
  })
}

export function useRotateApiKey(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (keyId: string) =>
      (
        await post<ApiResponse<CreatedApiKey>>(
          `/projects/${projectId}/api-keys/${keyId}/rotate`
        )
      ).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.projects }),
  })
}

export function useRevokeApiKey(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (keyId: string) =>
      (
        await api.delete<ApiResponse<ApiKey>>(
          `/projects/${projectId}/api-keys/${keyId}`
        )
      ).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.projects }),
  })
}

// --- jobs --------------------------------------------------------------------

export interface JobFilters {
  status?: JobStatus
  type?: string
}

export const useJobs = (
  projectId: string,
  filters: JobFilters = {},
  limit = 25
) =>
  useInfiniteQuery({
    queryKey: [...keys.jobs(projectId), filters, limit],
    queryFn: ({ pageParam }) =>
      get<JobPage>(`/projects/${projectId}/jobs`, {
        ...filters,
        limit,
        cursor: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    // Poll quickly only while something on screen can still change
    refetchInterval: (query) =>
      query.state.data?.pages.some((page) =>
        page.items.some((job) => isOpen(job.status))
      )
        ? 4_000
        : 20_000,
  })

export const useJob = (projectId: string, jobId: string) =>
  useQuery({
    queryKey: keys.job(projectId, jobId),
    queryFn: () => get<Job>(`/projects/${projectId}/jobs/${jobId}`),
    refetchInterval: (query) =>
      query.state.data && isOpen(query.state.data.status) ? 2_000 : false,
  })

export function useJobAction(projectId: string, jobId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: "cancel" | "retry") =>
      post<ApiResponse<Job>>(`/projects/${projectId}/jobs/${jobId}/${action}`),
    onSuccess: ({ data }) =>
      queryClient.setQueryData(keys.job(projectId, jobId), data),
    // Also after a conflict: the job moved on, so show its real state
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
  })
}

function forgetRejectedKey(projectId: string) {
  return (error: unknown) => {
    if (error instanceof ApiError && error.status === 401) {
      setApiKey(projectId, null)
    }
  }
}

export function useSubmitJob(projectId: string, apiKey: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (job: JobCreate) =>
      (await post<ApiResponse<Job>>("/jobs", job, apiKey ?? undefined)).data,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
    onError: forgetRejectedKey(projectId),
  })
}

export const useMetrics = (projectId: string, window: MetricsWindow) =>
  useQuery({
    queryKey: [...keys.metrics(projectId), window],
    queryFn: () =>
      get<ProjectMetrics>(`/projects/${projectId}/metrics`, { window }),
    refetchInterval: 15_000,
    placeholderData: keepPreviousData,
  })

export const useWorkers = () =>
  useQuery({
    queryKey: keys.workers,
    queryFn: () => get<WorkerStatus[]>("/workers"),
    // The API caches queue depths for 30 seconds, so faster polling shows nothing new
    refetchInterval: 30_000,
  })

// --- files -------------------------------------------------------------------

export function useUploadFile(projectId: string, apiKey: string | null) {
  return useMutation({
    mutationFn: async (file: File) => {
      const { data: upload } = await post<ApiResponse<FileUpload>>(
        "/files",
        {
          filename: file.name,
          content_type: file.type || "application/octet-stream",
        },
        apiKey ?? undefined
      )
      if (file.size > upload.max_size_bytes) {
        throw new Error(
          `${file.name} is larger than the ${upload.max_size_bytes / 1024 / 1024} MB limit.`
        )
      }
      const form = new FormData()
      for (const [name, value] of Object.entries(upload.upload_fields)) {
        form.append(name, value)
      }
      form.append("file", file) // S3 ignores any field that comes after the file
      try {
        // Plain axios: S3 must not receive our Authorization header
        await axios.post(upload.upload_url, form)
      } catch {
        throw new Error(
          "The file didn't reach storage. The S3 bucket needs a CORS rule that allows POST from this site."
        )
      }
      return { key: upload.key, name: file.name }
    },
    onError: forgetRejectedKey(projectId),
  })
}

export const useDownloadUrl = (projectId: string, apiKey: string | null) =>
  useMutation({
    mutationFn: async (key: string) =>
      (
        await api.get<{ url: string }>("/files/download", {
          params: { key },
          headers: { "X-API-Key": apiKey },
        })
      ).data.url,
    onError: forgetRejectedKey(projectId),
  })
