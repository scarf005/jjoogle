import { EventEmitter } from "node:events"
import { defineConfig } from "vite-plus"
import preact from "@preact/preset-vite"

const usePolling = process.env.VITE_WATCH_POLLING === "true"
const isCanceledProxyRequest = (error: Error) => {
  return (
    error.name === "AbortError" ||
    error.message.includes("request has been cancelled")
  )
}
type ProxyResponse = {
  end: () => void
  headersSent?: boolean
  writeHead: (statusCode: number) => void
}

export default defineConfig({
  plugins: [preact()],
  fmt: {
    semi: false,
    printWidth: 80,
    ignorePatterns: ["dist/**", "playwright-report/**", "test-results/**"],
  },
  lint: {
    ignorePatterns: ["dist/**", "playwright-report/**", "test-results/**"],
    options: { typeAware: true, typeCheck: true },
  },
  test: { globals: true, environment: "jsdom", include: ["src/**/*.test.ts"] },
  staged: { "*": "vp check --no-error-on-unmatched-pattern" },
  base: process.env.GITHUB_ACTIONS ? "/joogle/" : "/",
  server: {
    watch: usePolling
      ? {
          usePolling: true,
          interval: 120,
        }
      : undefined,
    proxy: {
      "/api": {
        target: process.env.API_ORIGIN ?? "http://127.0.0.1:43127",
        changeOrigin: true,
        configure: (proxy) => {
          const proxyEmitter = proxy as unknown as EventEmitter
          const defaultErrorListeners = proxyEmitter.listeners("error")

          proxyEmitter.removeAllListeners("error")
          proxyEmitter.on(
            "error",
            (error: Error, req: unknown, res?: ProxyResponse) => {
              if (isCanceledProxyRequest(error)) {
                if (res && !res.headersSent) {
                  res.writeHead(499)
                }

                if (res) {
                  res.end()
                }

                return
              }

              for (const listener of defaultErrorListeners) {
                listener.call(proxy, error, req, res)
              }
            },
          )
        },
      },
    },
  },
})
