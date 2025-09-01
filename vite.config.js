import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 4000,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
  build: {
    outDir: 'dist',
  },
});
