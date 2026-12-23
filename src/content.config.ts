import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/index.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      modified: z.coerce.date().nullable().optional(),
      tags: z.array(z.string()).default([]),
      description: z.string().nullable().optional(),
      image: image().optional(),
      published: z.boolean().default(true),
      include_toc: z.boolean().default(true),
      comments: z.boolean().default(true),
      reactions: z.boolean().default(true),
      show_ads: z.boolean().default(false),
      full_width: z.boolean().default(false),
      force_theme: z.enum(['dark', 'light']).optional(),
      exclude_from_homepage: z.boolean().default(false),
      gallery_folder: z.string().optional(),
      custom_layout: z.enum(['post', 'default']).default('post'),
      tweet: z.string().optional(),
    }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/index.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().nullable().optional(),
    date: z.coerce.date(),
    modified: z.coerce.date().nullable().optional(),
    tags: z.array(z.string()).default([]),
    description: z.string().nullable().optional(),
    image: z.string().nullable().optional(),
    published: z.boolean().default(true),
    exclude_from_homepage: z.boolean().default(false),
    comments: z.boolean().default(false),
    reactions: z.boolean().default(true),
  }),
});

export const collections = { posts, projects };
