import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ base: '/demos/bienestar/', plugins: [react()], build: { sourcemap: false } });
