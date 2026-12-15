import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Multi-page app: each resume HTML is its own entry point
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: false },
      workbox: {
        // Each résumé is an independent page, including after a service worker takes control.
        navigateFallback: null,
        globPatterns: ['**/*.{html,css,js,jpeg,webp,svg}'],
        globIgnores: ['redesign-preview/**']
      },
      manifest: {
        name: 'Shivansh Mishra Portfolio',
        short_name: 'Shivansh',
        theme_color: '#04040f',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      }
    })
  ],
  build: {
    rollupOptions: {
      input: {
        resume: resolve(__dirname, 'resume.html'),
        main: resolve(__dirname, 'index.html'),
        'resume-python-backend': resolve(__dirname, 'resume-python-backend.html'),
        'resume-master': resolve(__dirname, 'resume-master.html'),
        'resume-ml-engineer': resolve(__dirname, 'resume-ml-engineer.html'),
        'resume-data-scientist': resolve(__dirname, 'resume-data-scientist.html'),
        'resume-data-analyst': resolve(__dirname, 'resume-data-analyst.html'),
        'resume-ai-engineer': resolve(__dirname, 'resume-ai-engineer.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('node_modules/@react-three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/gsap')) {
            return 'vendor-gsap';
          }
        }
      }
    }
  }
})
