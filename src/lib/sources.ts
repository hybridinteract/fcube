import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

/** What to leave out of a page: whole sections by heading, or exact pieces of text. */
interface Omit {
	sections?: string[];
	text?: string[];
}

interface Source {
	section: string;
	repo: string;
	/**
	 * What gets published. This is an allow-list on purpose: a new file in a template repo stays off
	 * the site until it is added here. `from` is a file, or a folder whose .md files are all published.
	 * `about` describes the page in lists and search results, for files whose first sentence does not.
	 */
	publish: { from: string; to: string; order: number; about?: string }[];
	/** Files that are not published themselves but have an equivalent page here. */
	aliases: Record<string, string>;
	omit?: Record<string, Omit>;
}

const sources: Source[] = [
	{
		section: 'backend',
		repo: 'hybridinteract/fastapi-template',
		publish: [
			{
				from: 'docs/PROJECT_CONVENTIONS.md',
				to: 'project-conventions',
				order: 10,
				about: 'How backend code is written: layers, dependency injection, naming, models, list endpoints and Docker.',
			},
			{
				from: 'docs/MODULE_CONVENTIONS.md',
				to: 'module-conventions',
				order: 11,
				about: 'Where backend code goes: placement, module shape, and when a new module is justified.',
			},
			{
				from: 'docs/FRONTEND_CONVENTIONS.md',
				to: 'frontend-contract',
				order: 12,
				about: 'The API contract a frontend can rely on. Changing any of it breaks every client.',
			},
			{ from: '.claude/rules', to: 'rules', order: 200 },
			{ from: 'docs/guides', to: 'guides', order: 300 },
		],
		aliases: { 'docs/README.md': 'backend' },
		omit: {
			// Still being worked on in the template. Publish it when that is done.
			'.claude/rules/permissions.md': {
				sections: ['Known gaps'],
				text: ['Today only the phone OTP has one; see Known gaps.'],
			},
		},
	},
	{
		section: 'frontend',
		repo: 'hybridinteract/nextjs-template',
		publish: [
			{
				from: 'docs/FRONTEND_ARCHITECTURE_GUIDE_V3.md',
				to: 'architecture',
				order: 10,
				about: 'How the pieces fit together, and the life of a request from end to end.',
			},
			{
				from: 'docs/OPTIONAL_PARTS.md',
				to: 'optional-parts',
				order: 11,
				about: 'What a new project can delete, what each part costs to keep, and the command that removes it.',
			},
			{ from: 'docs/REBRAND.md', to: 'rebrand', order: 12 },
			{ from: 'docs/rules', to: 'rules', order: 200 },
		],
		aliases: { 'docs/README.md': 'frontend', 'docs/rules/README.md': 'frontend' },
	},
];

export interface SourcePage {
	/** Site path without slashes at the ends, e.g. `frontend/rules/design-system`. */
	id: string;
	repo: string;
	/** Path inside the repo, e.g. `docs/rules/18-design-system.md`. */
	path: string;
	file: string;
	order: number;
	about?: string;
	omit?: Omit;
}

export const templateRepos = sources.map(({ repo }) => repo);
const repoName = (repo: string) => repo.split('/')[1]!;
export const repoDir = (repo: string) => path.resolve('sources', repoName(repo));
export const githubUrl = (repo: string, view: 'blob' | 'tree' | 'edit', file: string) =>
	`https://github.com/${repo}/${view}/main/${file}`;

/** `18-design-system.md` becomes `design-system`, so renumbering a rule keeps its URL. */
const slugify = (name: string) => name.replace(/\.md$/, '').replace(/^\d+-/, '').replaceAll('_', '-').toLowerCase();

export function listPages(): SourcePage[] {
	return sources.flatMap(({ section, repo, publish, omit }) => {
		if (!existsSync(path.join(repoDir(repo), 'README.md'))) {
			throw new Error(`sources/${repoName(repo)} is empty. Run: git submodule update --init`);
		}
		const page = (file: string, to: string, order: number, about?: string): SourcePage => ({
			id: `${section}/${to}`,
			repo,
			path: file,
			file: path.join(repoDir(repo), file),
			order,
			about,
			omit: omit?.[file],
		});
		return publish.flatMap(({ from, to, order, about }) => {
			if (from.endsWith('.md')) return [page(from, to, order, about)];
			return readdirSync(path.join(repoDir(repo), from))
				.filter((name) => name.endsWith('.md') && name !== 'README.md' && !name.startsWith('_'))
				.map((name) => page(`${from}/${name}`, `${to}/${slugify(name)}`, order + Number(name.match(/^(\d+)-/)?.[1] ?? 50)));
		});
	});
}

const siteIds = new Map([
	...listPages().map((page) => [`${page.repo}/${page.path}`, page.id] as const),
	...sources.flatMap(({ repo, aliases }) => Object.entries(aliases).map(([file, id]) => [`${repo}/${file}`, id] as const)),
]);

const isRelative = (href: string) => !/^([a-z][a-z+.-]*:|\/|#)/i.test(href);

/**
 * Turn a link written for GitHub into one that works here. Published pages become site URLs,
 * everything else in the repo becomes a GitHub URL. Undefined means the link needs no change.
 */
export function resolveRepoLink(repo: string, fromPath: string, href: string): string | undefined {
	if (!isRelative(href)) return;
	const [target = '', hash] = href.split('#');
	const suffix = hash ? `#${hash}` : '';
	const resolved = path.posix.join(path.posix.dirname(fromPath), decodeURI(target)).replace(/\/$/, '');
	const id = siteIds.get(`${repo}/${resolved}`) ?? siteIds.get(`${repo}/${resolved}/README.md`);
	if (id) return `/${id}/${suffix}`;
	const onDisk = path.join(repoDir(repo), resolved);
	if (!existsSync(onDisk)) console.warn(`[links] ${repo}/${fromPath} links to ${resolved}, which does not exist`);
	const isDir = existsSync(onDisk) && statSync(onDisk).isDirectory();
	return githubUrl(repo, isDir ? 'tree' : 'blob', resolved) + suffix;
}

/**
 * Links in our own posts and handbook pages. `nextjs-template/docs/rules/18-design-system.md` points at a
 * file in a template repo, `project-structure.md` at the file next to this one.
 */
export function resolveOwnLink(fromFile: string, href: string): string | undefined {
	if (!isRelative(href)) return;
	for (const repo of templateRepos) {
		const [, inRepo] = href.split(`${repoName(repo)}/`);
		if (inRepo) return resolveRepoLink(repo, 'README.md', inRepo);
	}
	const [target = '', hash] = href.split('#');
	const file = path.resolve(path.dirname(fromFile), target);
	if (!/\.mdx?$/.test(target) || !existsSync(file)) return;
	const id = path
		.relative(path.resolve('src/content'), file)
		.replace(/^docs\//, '')
		.replace(/\.mdx?$/, '')
		.replace(/(^|\/)index$/, '');
	return `/${id.toLowerCase()}/${hash ? `#${hash}` : ''}`;
}

const git = (repo: string, args: string[]) => execFileSync('git', args, { cwd: repoDir(repo), encoding: 'utf8' }).trim();

export function lastCommitDate({ repo, path: file }: SourcePage) {
	const date = git(repo, ['log', '-1', '--format=%cI', '--', file]);
	return date ? new Date(date) : undefined;
}

/** The commit this build reads a template repo from. */
export function repoCommit(repo: string) {
	const [hash = '', date = ''] = git(repo, ['log', '-1', '--format=%H %cI']).split(' ');
	return { repo, name: repoName(repo), hash, date: new Date(date) };
}
