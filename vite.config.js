import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' para o site funcionar em qualquer pasta (GitHub Pages, artefacto, etc.)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // o React fica num pacote próprio: se ficasse junto do three.js (como na forma
        // { three: [...] }), o pacote 3D de 1 MB passava a ser obrigatório para mostrar o texto
        manualChunks(id) {
          // o ajudante de carregamento do Vite também fica fora do pacote 3D
          if (id.includes('vite/preload-helper') || id.includes('vite/modulepreload-polyfill')) return 'react'
          if (!id.includes('node_modules')) return
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react'
          if (/[\\/]node_modules[\\/](three|@react-three|three-stdlib|react-reconciler|zustand|its-fine|suspend-react)[\\/]/.test(id)) return 'three'
        },
      },
    },
  },
})
