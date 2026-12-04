import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://lye-0.github.io',
  base: process.env.SITE_BASE || '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [react(), mdx()],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      transformers: [
        {
          name: 'readable-code-comments',
          tokens(lines) {
            for (const line of lines)
              for (const token of line)
                if (token.color?.toLowerCase() === '#6a737d') token.color = '#a5b0bb';
          },
        },
      ],
    },
  },
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
