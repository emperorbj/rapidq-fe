import type { NextConfig } from "next"

const API_URL = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(
  /\/$/,
  ""
)

const nextConfig: NextConfig = {
  // Local development only: deployed builds set NEXT_PUBLIC_API_URL and call the API directly
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/:path*` }]
  },
}

export default nextConfig
