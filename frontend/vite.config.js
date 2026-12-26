import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ command, mode }) => {
  const envDir = fileURLToPath(new URL('.', import.meta.url))
  const env = loadEnv(mode, envDir, '')
  const fallbackApiUrl = env.VITE_API_URL || env.API_URL || ''

  return {
    plugins: [react(), tailwindcss()],
    ...(command === 'build' && !env.VITE_API_URL && fallbackApiUrl
      ? {
          define: {
            'import.meta.env.VITE_API_URL': JSON.stringify(fallbackApiUrl)
          }
        }
      : {}),
    server: {
      proxy: {
        '/api': env.VITE_API_PROXY_TARGET || env.API_PROXY_TARGET || 'http://127.0.0.1:5000'
      }
    }
  }
})
