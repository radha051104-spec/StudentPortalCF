import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// "npm run build" creates the dist folder, which the ASP.NET Core API serves (same origin, no CORS needed)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist' },
  server: { port: 5173, proxy: { '/api': 'http://localhost:5090' } }
});
