import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/synrgy-solutions/' : '/',
  define: { 'import.meta.env.VITE_GITHUB_PAGES': JSON.stringify(mode === 'pages' ? 'true' : 'false') },
  plugins: [react()],
  server: { port: 5174, strictPort: true, proxy: { '/api': 'http://127.0.0.1:8787' } },
}));
