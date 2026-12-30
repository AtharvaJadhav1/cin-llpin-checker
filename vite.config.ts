import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative asset paths also support hosting under a GitHub Pages repository URL.
  base: './',
  plugins: [react(), tailwindcss()],
})
