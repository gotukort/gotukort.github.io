import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'build',
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'maplibre', test: /node_modules[\\/]maplibre-gl[\\/]/ }] } },
    },
    // Just above the maplibre chunk (1,108 kB): third-party code, cached apart from the app.
    chunkSizeWarningLimit: 1110,
  },
  test: { environment: 'node' },
});
