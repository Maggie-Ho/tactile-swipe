import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const skinsDir = resolve(__dirname, 'src/skins');
const skinEntries: Record<string, string> = {};

for (const file of readdirSync(skinsDir)) {
  if (file.endsWith('.ts') && file !== 'index.ts') {
    const id = file.slice(0, -3);
    skinEntries[`skins/${id}`] = resolve(skinsDir, file);
  }
}

export default defineConfig({
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        core: resolve(__dirname, 'src/core.ts'),
        react: resolve(__dirname, 'src/react.ts'),
        vue: resolve(__dirname, 'src/vue.ts'),
        ...skinEntries,
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ['react', 'vue'],
      output: {
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
});
