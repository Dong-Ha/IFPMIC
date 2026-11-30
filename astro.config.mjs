import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

import { codebookChapters, readingPaths } from './src/data/reading-paths.mjs';

export default defineConfig({
  site: 'https://dong-ha.github.io',
  base: '/IFPMIC',
  trailingSlash: 'always',
  integrations: [starlight({
    title: 'IFPMIC 핸드북',
    defaultLocale: 'root',
    locales: { root: { label: '한국어', lang: 'ko' } },
    components: { SiteTitle: './src/components/BookTabs.astro' },
    routeMiddleware: './src/book-navigation.ts',
    sidebar: [
      { label: 'IFPMIC 입문', items: [{ autogenerate: { directory: 'guide' } }] },
      { label: 'IP별 하드웨어 심화', items: readingPaths },
      { label: '시스템 전력 경로', items: [{ autogenerate: { directory: 'system' } }] },
      { label: 'S2MF301 코드북', items: codebookChapters },
    ],
    customCss: ['./src/styles/handbook.css'],
  })],
});
