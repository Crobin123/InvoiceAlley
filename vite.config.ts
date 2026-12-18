import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Served from the root of invoicealley.com
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
})
