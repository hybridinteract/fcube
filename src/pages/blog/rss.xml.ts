import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPosts, pageUrl } from '../../lib/content';

export const GET: APIRoute = async ({ site }) =>
	rss({
		title: 'Hybrid Interactive Engineering',
		description: 'What broke, what we changed and what we would do again.',
		site: site!,
		items: (await getPosts()).map((post) => ({
			title: post.data.title,
			description: post.data.description,
			link: pageUrl(post),
			pubDate: post.data.date,
			categories: post.data.tags,
		})),
	});
