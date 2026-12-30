import { defineConfig } from 'vite';
import { plain } from './src/plain.js';
export default defineConfig({
  plugins: [{ name: 'plain-page', transformIndexHtml: h => h.replace('<!--PLAIN-->', plain) }],
  build: { chunkSizeWarningLimit: 800, rollupOptions: { input: ['index.html', 'resume.html'] } },
});
