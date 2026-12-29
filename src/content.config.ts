import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const philosophy = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/philosophy' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.string(),
    category: z.string().default('Kỹ Nghệ & Triết Lý'),
    readTime: z.string().default('8 phút đọc'),
    author: z.string().default('Thành Lê'),
    ogImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

/** Bài theo series: `src/content/articles/<series>/<bai>.mdx`. Bài nháp chỉ hiện ở bản xem thử. */
const articles = defineCollection({
  loader: glob({ pattern: '*/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    readTime: z.string(),
    order: z.number(),
    draft: z.boolean().default(true),
    ogImage: z.string().optional(),
  }),
});

export const collections = { philosophy, articles };
