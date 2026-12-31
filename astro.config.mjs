// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

const site = 'https://onenova.in';

// https://astro.build/config
export default defineConfig({
  site,
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
    assets: '_assets',
  },
  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const path = new URL(item.url).pathname;
        if (/^\/blog\/[^/]+$/.test(path) && !path.startsWith('/blog/tags/')) {
          item.changefreq = 'monthly';
          item.priority = 0.9;
        } else if (path === '/blog') {
          item.changefreq = 'weekly';
          item.priority = 1;
        } else {
          item.changefreq = 'weekly';
          item.priority = 0.7;
        }
        return item;
      },
    }),
  ],
  vite: {
    build: {
      cssMinify: true,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
    },
  },
  image: {
    domains: ['avatars.githubusercontent.com', 'opengraph.githubassets.com', 'raw.githubusercontent.com'],
    remotePatterns: [
      { protocol: 'https', hostname: '**.githubusercontent.com' },
      { protocol: 'https', hostname: 'github.com' },
    ],
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
});
