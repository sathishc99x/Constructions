import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base:"/Constructions",
  server: {
    port: 3000,
    strictPort: true, // optional: fail instead of auto-picking another port if 3000 is busy
  },
  preview: {
    port: 4173, // optional: port for `npm run preview`
  },
});