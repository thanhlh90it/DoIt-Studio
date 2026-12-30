// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Tự động tạo bản sao sitemap.xml từ sitemap-0.xml để tương thích tuyệt đối
 * với các công cụ SEO Checker chỉ tìm kiếm file sitemap.xml mặc định.
 */
function sitemapXmlAlias() {
  return {
    name: 'sitemap-xml-alias',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const source = path.join(outDir, 'sitemap-0.xml');
        const dest = path.join(outDir, 'sitemap.xml');
        if (fs.existsSync(source)) {
          fs.copyFileSync(source, dest);
          console.log('[sitemap-xml-alias] Successfully generated sitemap.xml');
        }
      }
    }
  };
}

// Danh sách các route chuyển hướng (redirect) hoặc nháp/mẫu không đưa vào sitemap
const EXCLUDED_SITEMAP_ROUTES = [
  '/sample-mdx',
  '/apps/nhata',
  '/apps/pledgo',
  '/apps/recall3',
  '/apps/tevy',
  '/apps/thyromate',
  '/apps/yopolo',
  '/nhata/data-deletion',
  '/nhata/delete-account',
  '/nhata/privacy',
  '/nhata/terms',
  '/pledgo/join',
  '/pledgo/privacy',
  '/pledgo/terms',
  '/securevault/privacy',
  '/tevy/child-safety',
  '/tevy/privacy',
  '/tevy/terms',
  '/thorymate',
  '/thyromate/privacy',
  '/thyromate/terms',
  '/yopolo/privacy',
  '/yopolo/terms'
];

// Trang chuyển hướng mà các trang con vẫn phải nằm trong sitemap, nên chỉ so khớp chính xác
const EXCLUDED_SITEMAP_EXACT = ['/philosophy', '/about'];

/** Ngày ghi trong từng bài viết, theo URL. Trang khác không có ngày đáng tin nên sitemap để trống. */
function articleDates() {
  const dates = new Map();
  for (const [dir, base] of [['src/content/articles', '/bai-viet/'], ['src/content/philosophy', '/philosophy/']]) {
    for (const file of fs.readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
      if (!/\.mdx?$/.test(file)) continue;
      const date = fs.readFileSync(path.join(dir, file), 'utf8').match(/^date:\s*"(\d{4}-\d{2}-\d{2})"/m)?.[1];
      if (date) dates.set(`${base}${file.replace(/\.mdx?$/, '')}/`, date);
    }
  }
  return dates;
}
const ARTICLE_DATES = articleDates();

// https://astro.build/config
export default defineConfig({
  site: 'https://doitstudio.tech',
  base: '/',
  output: 'static',
  outDir: process.env.DOIT_OUT_DIR ?? './dist',
  fonts: [
    {
      name: 'Lexend',
      cssVariable: '--font-lexend',
      provider: fontProviders.google(),
      weights: [600],
      styles: ['normal'],
      subsets: ['latin', 'vietnamese'],
    },
    {
      name: 'Be Vietnam Pro',
      cssVariable: '--font-be-vietnam-pro',
      provider: fontProviders.google(),
      weights: [400, 600],
      styles: ['normal'],
      subsets: ['latin', 'vietnamese'],
    },
  ],
  vite: {
    plugins: [tailwindcss()]
  },
  integrations: [
    sitemap({
      filter: (page) => {
        try {
          const url = new URL(page);
          const cleanPath = url.pathname.replace(/\/$/, '');
          return !EXCLUDED_SITEMAP_EXACT.includes(cleanPath) && !EXCLUDED_SITEMAP_ROUTES.some(
            (excluded) => cleanPath === excluded || cleanPath.startsWith(`${excluded}/`)
          );
        } catch {
          return !EXCLUDED_SITEMAP_ROUTES.some((excluded) => page.includes(excluded));
        }
      },
      serialize: (item) => {
        const date = ARTICLE_DATES.get(new URL(item.url).pathname);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
    sitemapXmlAlias(),
    mdx()
  ]
});