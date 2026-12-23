import type { NextConfig } from "next"

const API_URL = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(
  /\/$/,
  ""
)

const nextConfig: NextConfig = {
  // Same-origin proxy to the FastAPI backend: no CORS setup, no preflight requests
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/:path*` }]
  },
}

export default nextConfig
