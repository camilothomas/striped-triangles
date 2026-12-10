import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The old Create React App `homepage` was
// http://camilothomas.github.io/striped-triangles
export default defineConfig({
  plugins: [react()],
  base: '/striped-triangles/',
});
