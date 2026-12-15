import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each collection mirrors its schema in keystatic.config.ts. Keep them in sync.

const pages = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    showInNav: z.boolean().default(true),
    navOrder: z.number().nullable().default(10),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    publishedDate: z.coerce.date(),
    author: reference('team').nullable().optional(),
    excerpt: z.string().optional(),
    coverImage: z.string().nullable().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    location: z.string().optional(),
    systemSizeKw: z.number().nullable().optional(),
    completedDate: z.coerce.date().nullable().optional(),
    summary: z.string().optional(),
    coverImage: z.string().nullable().optional(),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/team' }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    photo: z.string().nullable().optional(),
    bio: z.string().optional(),
    order: z.number().nullable().default(10),
  }),
});

export const collections = { pages, blog, projects, team };
