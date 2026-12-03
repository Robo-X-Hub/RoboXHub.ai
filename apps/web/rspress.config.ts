import { fileURLToPath } from 'node:url';
import { defineConfig } from '@rspress/core';

export default defineConfig({
  root: fileURLToPath(new URL('../../content/', import.meta.url)),
  title: 'RoboXHub',
  description: 'Technical documentation, reproducible robotics projects, and hardware profiles.',
  lang: 'zh',
  route: {
    extensions: ['.md', '.mdx'],
    exclude: [
      'templates/**/*',
      'schemas/**/*',
      'taxonomy/**/*',
      'sources/**/*',
      '**/assets/**/*',
      '**/_drafts/**/*',
      // Directory example from the repository design. Remove when the product is ready.
      'products/seeed-studio/recomputer-j4012/**/*',
    ],
  },
  themeConfig: {
    nav: [
      { text: 'Wiki', link: '/wiki/' },
      { text: 'Projects', link: '/projects/' },
      { text: 'Products', link: '/products/' },
    ],
  },
});
