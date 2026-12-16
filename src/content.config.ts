import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const summary = defineCollection({
  loader: glob({ pattern: 'summary.md', base: './' }),
  schema: z.object({
    pageTitle: z.string().optional(),
    title: z.string().optional(),
    subtitle: z.string().optional(),
  }),
});

export const collections = { summary };
