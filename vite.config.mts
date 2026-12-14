import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    // The dev server injects CSS as <style> elements, which the CSP in index.html blocks. Allow them in
    // dev only; the build links its CSS files.
    {
      name: 'dev-inline-styles',
      apply: 'serve',
      transformIndexHtml: (html) => html.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';"),
    },
  ],
  build: {
    outDir: 'build',
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'maplibre', test: /node_modules[\\/]maplibre-gl[\\/]/ }] } },
    },
    // Above the maplibre chunk (1,108 kB), with room for patch releases: third-party code, cached apart
    // from the app.
    chunkSizeWarningLimit: 1200,
  },
  test: { environment: 'node' },
});
