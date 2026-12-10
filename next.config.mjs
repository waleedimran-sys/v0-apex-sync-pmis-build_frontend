/** @type {import('next').NextConfig} */
const apiProxyTarget = (
  process.env.API_PROXY_TARGET ||
  process.env.BACKEND_URL ||
  ""
).replace(/\/$/, "")

const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // When NEXT_PUBLIC_API_URL is absolute, the browser talks to that host directly.
    // Relative `/api/v1` calls are proxied here when API_PROXY_TARGET / BACKEND_URL is set.
    if (!apiProxyTarget) return []
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiProxyTarget}/api/v1/:path*`,
      },
    ]
  },
}

export default nextConfig
