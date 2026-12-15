// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import netlify from '@astrojs/netlify';
import keystatic from '@keystatic/astro';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// Site pages are prerendered (static). Only the Keystatic admin UI (/keystatic)
// and its API (/api/keystatic) run on demand as Netlify Functions.
export default defineConfig({
  integrations: [react(), markdoc(), keystatic()],
  adapter: netlify(),
  vite: {
    plugins: [tailwindcss()],
  },
});
