// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Adresse publique du site. À changer pour https://titxuancdx.github.io le jour du transfert.
  site: 'https://spoof1052.github.io',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    routing: { prefixDefaultLocale: false },
  },
});
