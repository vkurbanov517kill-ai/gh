import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/gh/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Preact вместо React: алиасы перенаправляют все импорты react* на preact.
      // Порядок важен: более специфичные ключи — раньше (react/jsx-runtime иначе
      // попадёт под префиксный алиас 'react').
      'react/jsx-runtime': 'preact/jsx-runtime',
      react: 'preact/compat',
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('preact') || id.includes('lucide')) console.log('[chunk]', id);
          // Preact (в т.ч. через алиасы react→preact/compat) — отдельный vendor-чанк
          if (id.includes('preact')) return 'react-vendor';
          if (id.includes('lucide-react')) return 'icons';
          if (!id.includes('node_modules')) return;
        },
      },
    },
  },
});
