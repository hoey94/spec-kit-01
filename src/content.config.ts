import { defineCollection, z } from 'astro:content';

const capabilities = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    title: z.string(),
    value: z.string(),
    usage: z.string(),
    icon: z.string().optional(),
    order: z.number().default(0),
    relatedScenarios: z.array(z.string()).default([]),
    draft: z.boolean().default(true),
    updatedAt: z.coerce.date().optional(),
  }),
});

const scenarios = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    title: z.string(),
    role: z.string(),
    problem: z.string(),
    solution: z.string(),
    capabilities: z.array(z.string()).min(1),
    outcomes: z.array(z.string()),
    order: z.number().default(0),
    draft: z.boolean().default(true),
    updatedAt: z.coerce.date().optional(),
  }),
});

const cases = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    client: z.string(),
    background: z.string(),
    scenario: z.string().optional(),
    results: z.array(z.string()),
    quote: z.string().optional(),
    order: z.number().default(0),
    draft: z.boolean().default(true),
    updatedAt: z.coerce.date().optional(),
  }),
});

const help = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    title: z.string(),
    category: z.string(),
    draft: z.boolean().default(true),
    relatedCapability: z.string().optional(),
    publishedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
  }),
});

const pages = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    title: z.string(),
    description: z.string().optional(),
    draft: z.boolean().default(true),
    updatedAt: z.coerce.date().optional(),
  }),
});

export const collections = { capabilities, scenarios, cases, help, pages };
