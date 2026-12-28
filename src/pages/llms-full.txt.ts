import type { APIRoute } from 'astro';
import { pagesBySection, toMarkdown } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
	const pages = (await pagesBySection()).flatMap((section) => section.pages);
	return new Response(pages.map((page) => toMarkdown(page, site!)).join('\n---\n\n'));
};
