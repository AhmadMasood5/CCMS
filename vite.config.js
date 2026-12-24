import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development (npm run dev) API calls are forwarded to the Express server on port 5000
export default defineConfig({
  base: '/CCMS/',
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } },
});