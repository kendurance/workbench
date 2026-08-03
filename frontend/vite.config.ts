import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves a project site from /<repo>/, so CI sets VITE_BASE.
// Locally it stays at / and nothing needs configuring.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
});
