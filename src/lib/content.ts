import { getCollection, type CollectionEntry } from 'astro:content';
import { markdownToMdast } from 'satteri';
import { authors, type AuthorId } from './authors';
import { sections } from './site';
import { resolveOwnLink } from './sources';

export type Post = CollectionEntry<'blog'>;
type Page = CollectionEntry<'docs'> | Post;

/** Drafts only show up in `astro dev`. */
const isPublished = ({ data }: Page) => import.meta.env.DEV || !data.draft;

export const pageUrl = (page: Page) => (page.collection === 'blog' ? `/blog/${page.id}/` : `/${page.id}/`);
export const markdownUrl = (page: Page) => pageUrl(page).replace(/\/$/, '.md');

/** Newest first. */
export async function getPosts() {
	return (await getCollection('blog', isPublished)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPages(section: string) {
	const order = (page: CollectionEntry<'docs'>) => page.data.sidebar.order ?? 50;
	return (await getCollection('docs', isPublished))
		.filter(({ id }) => id === section || id.startsWith(`${section}/`))
		.sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));
}

export async function pagesBySection() {
	return Promise.all(
		sections.map(async (section) => ({
			...section,
			pages: (section.id === 'blog' ? await getPosts() : await getPages(section.id)) as Page[],
		}))
	);
}

export const authorsOf = (post: Post) => post.data.authors.map((id) => ({ id, ...authors[id as AuthorId] }));

/** Tags with their number of posts, most used first. */
export function countTags(posts: Post[]) {
	const counts = new Map<string, number>();
	for (const tag of posts.flatMap(({ data }) => data.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

export const readingMinutes = ({ body = '' }: Post) => Math.max(1, Math.round(body.split(/\s+/).length / 220));

/** The page as plain Markdown: title added, MDX imports removed, file links turned into URLs. */
export function toMarkdown(page: Page, site: URL) {
	const { body = '', data, filePath } = page;
	const edits: [number, number, string][] = [];
	const visit = (node: any) => {
		if (node.type === 'link') {
			const url = resolveOwnLink(filePath!, node.url) ?? node.url;
			if (url.startsWith('/')) {
				const from = node.children.at(-1)?.position.end.offset ?? node.position.start.offset;
				const to = node.position.end.offset;
				edits.push([from, to, body.slice(from, to).replace(node.url, () => new URL(url, site).href)]);
			}
		}
		node.children?.forEach(visit);
	};
	visit(markdownToMdast(body, { features: { gfm: true } }));
	const linked = edits.reduceRight((text, [from, to, link]) => text.slice(0, from) + link + text.slice(to), body);
	return `# ${data.title}\n\n${linked.replace(/^import .*\n/gm, '').trim()}\n`;
}
