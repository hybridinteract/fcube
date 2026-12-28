import type { APIRoute, GetStaticPaths } from 'astro';
import { markdownUrl, pagesBySection, toMarkdown } from '../lib/content';

export const getStaticPaths = (async () =>
	(await pagesBySection())
		.flatMap(({ pages }) => pages)
		.map((page) => ({ params: { slug: markdownUrl(page).slice(1, -3) }, props: { page } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props, site }) => new Response(toMarkdown(props.page, site!));
