// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://consultoriaintegral365.com',
  // Todas las direcciones terminan en barra (F2): una sola forma por página,
  // igual a la que declara cada una como oficial (canonical).
  trailingSlash: 'always',
  build: { format: 'directory' },

  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      // El español vive en la raíz (/) y el inglés en /en/.
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    react(),
    sitemap({
      // Fuera del mapa: las direcciones antiguas en portugués (redirigen) y la 404.
      filter: (page) => !page.includes('/pt/') && !page.endsWith('/404/'),
      i18n: { defaultLocale: 'es', locales: { es: 'es-PE', en: 'en-US' } },
    }),
  ],
});
