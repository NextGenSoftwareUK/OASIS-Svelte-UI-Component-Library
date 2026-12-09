import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [svelte()],
  // Mount the client build of Svelte in jsdom, not its server build.
  resolve: { conditions: ['browser'] },
  test: { include: ['test/**/*.test.ts'] }
});
