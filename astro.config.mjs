import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://dong-ha.github.io',
  base: '/IFPMIC',
  trailingSlash: 'always',
  integrations: [starlight({
    title: 'IFPMIC 핸드북',
    defaultLocale: 'root',
    locales: { root: { label: '한국어', lang: 'ko' } },
    sidebar: [
      { label: 'IFPMIC 입문', items: [{ autogenerate: { directory: 'guide' } }] },
      { label: '파형 읽기', items: [{ autogenerate: { directory: 'waves' } }] },
      { label: '핵심 IP 심화', items: [{ autogenerate: { directory: 'deep' } }] },
      { label: '시스템 전력 경로', items: [{ autogenerate: { directory: 'system' } }] },
    ],
    customCss: ['./src/styles/handbook.css'],
  })],
});
