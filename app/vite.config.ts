import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const CLI_PROXY_TARGET = 'http://localhost:4173';

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_MIN_VIEWPORT__: JSON.stringify(1280),
    __CLI_ENDPOINT__: JSON.stringify('/cli'),
  },
  server: {
    port: 5173,
    proxy: {
      '/cli': {
        target: CLI_PROXY_TARGET,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
  },
});
