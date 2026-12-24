import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const BACKEND_URL = 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    // The browser only talks to the Vite server, so the backend needs no CORS setup.
    proxy: { '/api': BACKEND_URL },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
});
