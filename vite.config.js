import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { checkBackendUrl } from './config/backendUrl.js'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [checkBackendUrl(), react()],
  // Fixed addresses, because the backend accepts requests only from the origins it knows.
  server: { host: 'localhost', port: 5173, strictPort: true },
  preview: { host: 'localhost', port: 4173, strictPort: true },
})
