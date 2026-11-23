import { defineConfig } from 'vite';

export default defineConfig({
  base: './',                       // relative paths: works on Vercel and in previews
  build: { chunkSizeWarningLimit: 900 },
});
