import { withCn } from "cn/next"
import type { NextConfig } from "next"
import { podarCssUiSdk } from "./lib/css-ui-sdk"

const nextConfig: NextConfig = {
  devIndicators: false,
  // One page, first-time visitors: the CSS comes with the HTML instead of blocking on a request.
  experimental: { inlineCss: true },
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value:
              '</llms.txt>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap"',
          },
        ],
      },
    ]
  },
  async rewrites() {
    return [{ source: "/index.md", destination: "/llms.txt" }]
  },
}

podarCssUiSdk({
  fuentes: ["app/**/*.tsx", "components/**/*.tsx"],
  salida: "app/ui-sdk.css",
})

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
