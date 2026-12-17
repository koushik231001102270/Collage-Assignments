import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        ass_02: fileURLToPath(new URL('./src/ass_02/index.html', import.meta.url)),
        ass_03: fileURLToPath(new URL('./src/ass_03/index.html', import.meta.url)),
        ass_04: fileURLToPath(new URL('./src/ass_04/index.html', import.meta.url)),
        ass_05: fileURLToPath(new URL('./src/ass_05/index.html', import.meta.url)),
        ass_06: fileURLToPath(new URL('./src/ass_06/index.html', import.meta.url)),
        ass_07: fileURLToPath(new URL('./src/ass_07/index.html', import.meta.url)),
        ass_08: fileURLToPath(new URL('./src/ass_08/index.html', import.meta.url)),
        ass_09: fileURLToPath(new URL('./src/ass_09/index.html', import.meta.url)),
        ass_10: fileURLToPath(new URL('./src/ass_10/index.html', import.meta.url)),
        ass_11: fileURLToPath(new URL('./src/ass_11/index.html', import.meta.url)),
        ass_12: fileURLToPath(new URL('./src/ass_12/index.html', import.meta.url)),
        ass_13: fileURLToPath(new URL('./src/ass_13/index.html', import.meta.url)),
      },
    },
  },
})
