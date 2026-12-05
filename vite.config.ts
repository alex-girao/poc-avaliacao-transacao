import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // iPad 8ª geração com iPadOS 17/18 roda Safari 17+, mas mantemos Safari 15 como piso.
    target: ['es2020', 'safari15'],
    // O SDK do Firestore sozinho passa de 500 kB; aceitável para a POC.
    chunkSizeWarningLimit: 900,
  },
});
