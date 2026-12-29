import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // The SSR build only feeds scripts/prerender.mjs
  build: { copyPublicDir: !isSsrBuild },
  ssr: { noExternal: ['gsap'] },
}))
