import { readFileSync } from 'node:fs';
import { docsLoader } from '@astrojs/starlight/loaders';
import type { Loader, LoaderContext } from 'astro/loaders';
import { parseFrontmatter } from 'astro/markdown';
import { markdownToMdast } from 'satteri';
import { reword } from './private-names';
import { githubUrl, lastCommitDate, listPages, resolveRepoLink, type SourcePage } from './sources';

/** Our own pages plus every published page of the template repos, in one collection. */
export function siteLoader(): Loader {
	const own = docsLoader();
	return {
		name: 'site-loader',
		async load(context) {
			await own.load(context);
			const pages = listPages();
			let reworded = 0;
			for (const page of pages) reworded += await loadPage(page, context);
			context.logger.info(`Imported ${pages.length} pages from the template repos, reworded ${reworded} private names`);

			for (const page of pages) context.watcher?.add(page.file);
			context.watcher?.on('change', async (file) => {
				const page = pages.find((candidate) => candidate.file === file);
				if (page) await loadPage(page, context);
			});
		},
	};
}

async function loadPage(page: SourcePage, { store, parseData, renderMarkdown, generateDigest, config }: LoaderContext) {
	const { frontmatter, content } = parseFrontmatter(readFileSync(page.file, 'utf8'));
	const { text, count } = reword(content);
	const { title, description, body } = prepare(text, page);
	// A path inside src/content/docs makes Starlight treat the page as its own: sidebar, asides, heading links.
	const filePath = `src/content/docs/${page.id}.md`;
	const data = await parseData({
		id: page.id,
		data: {
			title,
			description,
			editUrl: githubUrl(page.repo, 'edit', page.path),
			lastUpdated: lastCommitDate(page),
			sidebar: { order: page.order, label: shortTitle(title) },
			source: { repo: page.repo, path: page.path, appliesTo: frontmatter.paths },
		},
	});
	store.set({
		id: page.id,
		data,
		body,
		filePath,
		digest: generateDigest(body),
		rendered: await renderMarkdown(body, { fileURL: new URL(filePath, config.root) }),
	});
	return count;
}

/** "Layering — the service owns the transaction" is a good title and too long for the sidebar. */
const shortTitle = (title: string) => title.split(/ — | - /)[0]!;

/** Take the title from the first H1 and a description from the first paragraph, drop omitted parts, rewrite links. */
function prepare(source: string, page: SourcePage) {
	const tree = markdownToMdast(source, { features: { gfm: true } });
	const range = (node: { position?: any }) => [node.position.start.offset, node.position.end.offset] as const;
	const edits: { start: number; end: number; text: string }[] = [];

	const h1 = tree.children.find((node) => node.type === 'heading' && node.depth === 1);
	if (!h1) throw new Error(`${page.repo}/${page.path} has no H1 to use as its title`);
	const [h1Start, h1End] = range(h1);
	edits.push({ start: h1Start, end: h1End, text: '' });
	const title = plainText(h1).trim();

	const omitted: (readonly [number, number])[] = [];
	for (const heading of page.omit?.sections ?? []) {
		const from = tree.children.findIndex((node) => node.type === 'heading' && plainText(node) === heading);
		const start = tree.children[from];
		if (start?.type !== 'heading') {
			console.warn(`[omit] ${page.path} has no "${heading}" section any more. Update src/lib/sources.ts.`);
			continue;
		}
		const next = tree.children.slice(from + 1).find((node) => node.type === 'heading' && node.depth <= start.depth);
		omitted.push([range(start)[0], next ? range(next)[0] : source.length]);
	}
	for (const text of page.omit?.text ?? []) {
		const at = source.indexOf(text);
		if (at < 0) console.warn(`[omit] ${page.path} no longer says "${text}". Update src/lib/sources.ts.`);
		else omitted.push([at, at + text.length]);
	}
	for (const [start, end] of omitted) edits.push({ start, end, text: '' });

	const visit = (node: any) => {
		if (node.type === 'link' || node.type === 'definition') {
			const [start, end] = range(node);
			const url = resolveRepoLink(page.repo, page.path, node.url);
			if (url && !omitted.some(([from, to]) => start >= from && end <= to)) {
				const from = node.children?.length ? range(node.children.at(-1))[1] : start;
				edits.push({ start: from, end, text: source.slice(from, end).replace(node.url, () => url) });
			}
		}
		node.children?.forEach(visit);
	};
	visit(tree);

	const body = edits
		.sort((a, b) => b.start - a.start)
		.reduce((text, { start, end, text: replacement }) => text.slice(0, start) + replacement + text.slice(end), source)
		.trim();
	const intro = tree.children.find((node) => node.type === 'paragraph' || node.type === 'blockquote');
	const summary = intro && summarise(plainText(intro));
	// Backend rules open with a pointer or a date stamp, which says nothing about the page.
	const isUseful = summary && !/^(The long version|Last verified)/.test(summary);
	return { title, description: page.about ?? (isUseful ? summary : undefined), body };
}

const plainText = (node: any): string => node.value ?? node.children?.map(plainText).join('') ?? '';

/** The first sentence, or as many words as fit in 160 characters. */
function summarise(text: string) {
	const flat = text.replace(/\s+/g, ' ').trim();
	const sentence = flat.match(/^.*?[.!?](?= |$)/)?.[0] ?? flat;
	return sentence.length <= 160 ? sentence : `${sentence.slice(0, 157).replace(/\s+\S*$/, '')}...`;
}
