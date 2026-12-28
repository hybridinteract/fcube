import type { APIRoute } from 'astro';
import { markdownUrl, pagesBySection } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
	const sections = (await pagesBySection()).map(({ label, pages }) => {
		const links = pages.map((page) => {
			const link = `- [${page.data.title}](${new URL(markdownUrl(page), site)})`;
			return page.data.description ? `${link}: ${page.data.description}` : link;
		});
		return `## ${label}\n\n${links.join('\n')}`;
	});
	const intro = [
		'# Hybrid Interactive Engineering',
		'> The developer reference for Hybrid Interactive: the practices and rules for our FastAPI backends and Next.js frontends. Before you write code, open the pages that match the task. Every link below is plain Markdown.',
		`Everything in one file: ${new URL('/llms-full.txt', site)}`,
	];
	return new Response(`${[...intro, ...sections].join('\n\n')}\n`);
};
