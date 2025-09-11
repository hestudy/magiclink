import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@/shared': resolve(__dirname, '../../packages/shared/src'),
      '@/ui': resolve(__dirname, '../../packages/ui/src'),
      '@/server': resolve(__dirname, '../../server'),
    },
  },
})