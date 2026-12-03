import { fileURLToPath } from 'node:url';
import { defineConfig } from '@rspress/core';
import { wikiSubmissionChecks } from './src/wiki-submission-checks.ts';

const contentRoot = fileURLToPath(new URL('../../content/', import.meta.url));

export default defineConfig({
  root: contentRoot,
  plugins: [wikiSubmissionChecks(contentRoot)],
  title: 'RoboXHub',
  description: '具身智能技术文档、可复现项目和硬件资料。',
  lang: 'zh',
  locales: [
    { lang: 'zh', label: '简体中文' },
    { lang: 'en', label: 'English', description: 'Technical documentation, reproducible robotics projects, and hardware profiles.' },
  ],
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
      '{products,en/products}/seeed-studio/recomputer-j4012/**/*',
    ],
  },
  themeConfig: {
    nav: [
      { text: 'Wiki', link: '/wiki/' },
      { text: 'Projects', link: '/projects/' },
      { text: 'Products', link: '/products/' },
    ],
    locales: [
      {
        lang: 'en',
        nav: [
          { text: 'Wiki', link: '/en/wiki/' },
          { text: 'Projects', link: '/en/projects/' },
          { text: 'Products', link: '/en/products/' },
        ],
      },
    ],
  },
});
