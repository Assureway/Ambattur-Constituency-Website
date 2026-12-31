import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// tesseract.js (reads complaint letters) is loaded only when needed, so the dev server has to be told about it
export default defineConfig({ plugins: [react()], optimizeDeps: { include: ['tesseract.js'] } });
