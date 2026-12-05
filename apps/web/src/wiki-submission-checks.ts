import { relative, sep } from 'node:path';
import type { RspressPlugin } from '@rspress/core';

const articleRoute = /^\/wiki\/(?!browse(?:\.html)?$).+/;
const articleFile = /^(?:en\/)?wiki\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+index\.mdx?$/;
const requiredFields = ['title', 'description', 'lang', 'topic'] as const;

export function wikiSubmissionChecks(contentRoot: string): RspressPlugin {
  return {
    name: 'roboxhub-wiki-submission-checks',
    routeGenerated(routes) {
      const invalid = routes
        .filter(({ routePath }) => articleRoute.test(routePath))
        .map(({ absolutePath }) => relative(contentRoot, absolutePath).split(sep).join('/'))
        .filter((filename) => !articleFile.test(filename));

      if (invalid.length) {
        throw new Error('Wiki articles use wiki/<lowercase-slug>/index.md or index.mdx:\n' + invalid.join('\n'));
      }
    },
    extendPageData({ routePath, frontmatter }) {
      if (!articleRoute.test(routePath)) return;

      const missing = requiredFields.filter((field) => {
        const value = frontmatter?.[field];
        return typeof value !== 'string' || !value.trim();
      });
      if (missing.length) {
        throw new Error('Wiki article ' + routePath + ' is missing frontmatter fields: ' + missing.join(', '));
      }
    },
  };
}
