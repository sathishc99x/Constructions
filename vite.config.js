import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/Constructions/',
  server: {
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 4173,
  },
});