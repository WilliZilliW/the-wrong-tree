import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the build works in any folder (itch.io, GitHub Pages).
  base: './',
  // The engine is a repository of its own. It must never bring a second Phaser with it.
  resolve: { dedupe: ['phaser'] },
  build: {
    target: 'es2022',
    // Phaser alone is larger than the default warning limit.
    chunkSizeWarningLimit: 1800,
  },
});
