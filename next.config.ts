import { withCn } from "cn/next"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  devIndicators: false,
  // One page, first-time visitors: the CSS comes with the HTML instead of blocking on a request.
  experimental: { inlineCss: true },
  // proxy.ts serves markdown for `Accept: text/markdown`, so caches must key on Accept.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Vary", value: "Accept" }] }]
  },
}

// Compiles the class-merge tables for the classes this project uses, so the browser
// downloads a few KB of tables instead of the compiler.
export default withCn(nextConfig, {
  content: [
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "lib/**/*.{ts,tsx}",
  ],
  css: "app/globals.css",
  out: "lib/cn-tables.ts",
})
