import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' para o site funcionar em qualquer pasta (GitHub Pages, artefacto, etc.)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: { output: { manualChunks: { three: ['three', '@react-three/fiber', '@react-three/drei'] } } },
  },
})
