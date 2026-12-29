import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true,
    port: 5173,
    watch: {
      // Cegah crash EBUSY di Windows saat menyalin file foto/audio ke folder public
      ignored: ['**/public/audio/**', '**/public/photos/**'],
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    },
  },
});
