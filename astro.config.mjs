import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  site: 'https://hearsense.example',
  output: 'static',
  trailingSlash: 'always',

  i18n: {
    defaultLocale: 'pl',
    locales: ['pl', 'en'],
    routing: {
      prefixDefaultLocale: true,
    },
  },

  integrations: [tailwind({ applyBaseStyles: false })],

  vite: {
    ssr: {
      noExternal: [],
    },
  },

  adapter: cloudflare()
});