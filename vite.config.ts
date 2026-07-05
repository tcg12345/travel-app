import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { atlasApi } from './server/atlasApi.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load ALL env vars (including non-VITE_ secrets) for the server-side plugin.
  // Only VITE_-prefixed vars are ever exposed to the client bundle.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      atlasApi({
        anthropic: env.ANTHROPIC_API_KEY,
        googlePlaces: env.GOOGLE_PLACES_API_KEY,
      }),
    ],
  }
})
