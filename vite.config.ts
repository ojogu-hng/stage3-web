import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'https://4mlncfwr-8000.uks1.devtunnels.ms',
        changeOrigin: true
      },
      '/auth': {
        target: 'https://4mlncfwr-8000.uks1.devtunnels.ms',
        changeOrigin: true
      }
    }
  }
})