import { defineConfig } from 'vitest/config';

// Root config covers DSA solutions only.
// The gallery has its own config at frontend/vite.config.ts.
export default defineConfig({
  test: {
    include: ['dsa/**/ts/**/*.test.ts'],
    environment: 'node',
  },
});
