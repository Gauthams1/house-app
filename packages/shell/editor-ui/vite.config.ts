import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

/*
 * light-dark() must reach the browser unchanged. Lightning CSS rewrites it for older
 * targets, and the rewrite resolves every colour on :root, so a light page could no
 * longer show a dark preview. Tailwind's own optimise pass has fixed old targets, so
 * it stays off and Vite minifies once, for the first browsers with light-dark().
 */
export default defineConfig({
  plugins: [react(), tailwindcss({ optimize: false })],
  base: './',
  build: { cssTarget: ['chrome123', 'safari17.5', 'firefox120'] },
});
