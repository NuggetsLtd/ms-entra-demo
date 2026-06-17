import { defineConfig } from 'vitest/config'

// Explicit root + project config so Vitest never walks up the directory tree
// to pick up a parent config (matters when the repo lives inside another
// workspace, and keeps CI deterministic).
export default defineConfig({
  test: {
    root: import.meta.dirname,
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
