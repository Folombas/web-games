import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://folombas.github.io',
  base: '/web-games',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
});
