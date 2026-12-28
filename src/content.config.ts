import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsSchema } from '@astrojs/starlight/schema';
import { authors } from './lib/authors';
import { siteLoader } from './lib/template-loader';

const authorIds = Object.keys(authors) as [string, ...string[]];

export const collections = {
	docs: defineCollection({
		loader: siteLoader(),
		schema: docsSchema({
			extend: z.object({
				/** Set by the template loader: which repo file this page is read from. */
				source: z.object({ repo: z.string(), path: z.string(), appliesTo: z.string().array().optional() }).optional(),
			}),
		}),
	}),
	blog: defineCollection({
		loader: glob({ base: './src/content/blog', pattern: '**/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '') }),
		schema: z.object({
			title: z.string(),
			description: z.string().max(200),
			date: z.date(),
			updated: z.date().optional(),
			authors: z.array(z.enum(authorIds, { error: 'Unknown author. Add yourself to src/lib/authors.ts first.' })).min(1),
			tags: z.array(z.string().regex(/^[a-z0-9-]+$/, 'Tags are lowercase, with dashes')).default([]),
			draft: z.boolean().default(false),
		}),
	}),
};
