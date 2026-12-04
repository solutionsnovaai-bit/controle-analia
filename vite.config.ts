import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' deixa o build funcionar no GitHub Pages (subpasta) e em qualquer host
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
