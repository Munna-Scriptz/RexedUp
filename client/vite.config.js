import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { seoPrerenderPlugin } from './scripts/seoBuild.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seoPrerenderPlugin()],
})
