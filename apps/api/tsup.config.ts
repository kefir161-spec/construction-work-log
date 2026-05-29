import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  target: 'node20',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // Бандлим workspace-пакет @journal/shared в выходной файл,
  // оставляя внешними рантайм-зависимости из node_modules.
  noExternal: ['@journal/shared'],
});
