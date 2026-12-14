import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' makes the build work on GitHub Pages (any repo name) and when opened from a folder.
export default defineConfig({
  plugins: [react()],
  base: './',
})
