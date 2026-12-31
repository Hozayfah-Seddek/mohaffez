import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    lang: z.enum(['ar', 'en']),
    slugKey: z.string(),
    date: z.string(),
    order: z.number(),
    summary: z.string().optional(),
    showExplainGallery: z.boolean().optional(),
  }),
});

export const collections = { articles };
