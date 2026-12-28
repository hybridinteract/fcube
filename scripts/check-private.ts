// Fails when the built site contains a private name or a draft post. See src/lib/private-names.ts.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { isPrivate } from '../src/lib/private-names.ts';

const root = path.resolve(process.argv[2] ?? 'dist');
const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) => /\.(html|md|txt|xml)$/.test(file));
if (!files.length) throw new Error(`${root} has no pages. Run npm run build first.`);

const known = new Map<string, boolean>();
const problems: string[] = [];
for (const file of files) {
	for (const word of new Set(readFileSync(path.join(root, file), 'utf8').match(/[A-Za-z]{6,}/g))) {
		if (!known.has(word)) known.set(word, isPrivate(word));
		if (known.get(word)) problems.push(`${file} contains the private name "${word}"`);
	}
}

const posts = readdirSync('src/content/blog', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.md'));
for (const post of posts) {
	const slug = post.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
	const isDraft = /^---\n[\s\S]*?^draft: true$[\s\S]*?^---$/m.test(readFileSync(path.join('src/content/blog', post), 'utf8'));
	if (isDraft && existsSync(path.join(root, 'blog', slug))) problems.push(`The draft ${post} was built`);
}

console.log(`${files.length} files checked for private names and drafts, ${problems.length} problems`);
for (const problem of problems) console.log('  ', problem);
process.exitCode = problems.length ? 1 : 0;
