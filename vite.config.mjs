import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({
  base: './',
  build: { modulePreload: false, rollupOptions: {output:{format:'iife'}} },
  plugins: [vue(), {
    name: 'offline-file-preview', apply: 'build',
    transformIndexHtml(html) {
      return html.replace('type="module" crossorigin', 'defer').replace(' crossorigin', '')
    }
  }]
})
