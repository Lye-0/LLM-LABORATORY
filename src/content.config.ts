import { domains, experimentLabels } from './data/article-types';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    stage: z.enum([
      'orientation',
      'input',
      'representation',
      'generation',
      'training',
      'modification',
    ]),
    order: z.number(),
    minutes: z.number(),
    eyebrow: z.string(),
    prerequisites: z.array(z.string()).default([]),
    labs: z.array(z.string()).default([]),
    sources: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    question: z.string(),
    answer: z.string(),
  }),
});
const common = z.object({
  uid: z.string().regex(/^[a-z]+:[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  domains: z
    .array(z.enum(Object.keys(domains) as [keyof typeof domains, ...(keyof typeof domains)[]]))
    .min(1),
  status: z.enum(['draft', 'reviewed', 'published']),
  year: z.number().int(),
  prerequisites: z.array(z.string()).default([]),
  related: z.array(z.object({ id: z.string(), reason: z.string().min(1) })).default([]),
  sources: z
    .array(z.object({ title: z.string(), url: z.url(), locator: z.string().min(1) }))
    .min(1),
});
const articles = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/articles' }),
  schema: z
    .discriminatedUnion('kind', [
      common.extend({ kind: z.literal('technology'), year: z.number().int().optional() }),
      common.extend({ kind: z.literal('comparison'), year: z.number().int().optional() }),
      common.extend({
        kind: z.literal('paper'),
        originalTitle: z.string().min(1),
        authors: z.string().min(1),
        version: z.string(),
        publication: z.object({
          type: z.enum(['会議論文','学術誌論文','プレプリント','技術報告']),
          review: z.enum(['査読掲載を確認','査読状況未確認']),
          evidence: z.url(),
        }).optional(),
        identifiers: z.array(z.string().min(1)).min(1),
        experiment: z.enum(
          Object.keys(experimentLabels) as [
            keyof typeof experimentLabels,
            ...(keyof typeof experimentLabels)[],
          ],
        ),
      }),
      common.extend({
        kind: z.literal('research'),
        method: z.string(),
        conditions: z.string(),
        limitations: z.string(),
      }),
    ])
    .refine((a) => a.uid.startsWith(a.kind + ':'), 'uid prefix must match kind'),
});
export const collections = { lessons, articles };
