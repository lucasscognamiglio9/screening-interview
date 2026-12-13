import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const raiz = fileURLToPath(new URL("../", import.meta.url))

// The evals call the real model, so they need the project's credentials from `vercel env pull`.
process.loadEnvFile(`${raiz}.env.local`)

export default defineConfig({
  resolve: { alias: { "@": raiz } },
  test: {
    root: raiz,
    include: ["evals/**/*.eval.ts"],
    testTimeout: 120_000,
  },
})
