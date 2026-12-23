import { ActivityIcon, CpuIcon, KeyRoundIcon, LayersIcon } from "lucide-react"

export function projectNav(projectId: string) {
  const base = `/projects/${projectId}`
  return [
    { label: "Overview", href: base, icon: ActivityIcon },
    { label: "Jobs", href: `${base}/jobs`, icon: LayersIcon },
    { label: "API keys", href: `${base}/keys`, icon: KeyRoundIcon },
    { label: "Workers", href: `${base}/workers`, icon: CpuIcon },
  ]
}
