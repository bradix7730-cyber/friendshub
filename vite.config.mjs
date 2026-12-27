import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// /api requests go to the friendsHub AI server (npm run server), which listens on port 8787
const apiProxy = { '/api': 'http://localhost:8787' };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
});
