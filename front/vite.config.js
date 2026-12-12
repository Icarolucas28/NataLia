import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' permite abrir o build em qualquer pasta (prévia, Vercel, GitHub Pages)
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: true },
});
