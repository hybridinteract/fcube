// Walks the built HTML and reports internal links, files and #anchors that do not exist.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? 'dist');
const site = 'https://engineering.hybridinteractive.in';
const decode = (s) => s.replace(/&#38;|&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const pages = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((f) => [path.join(root, f), readFileSync(path.join(root, f), 'utf8')]));
const ids = new Map([...html].map(([f, text]) => [f, new Set([...text.matchAll(/\sid="([^"]*)"/g)].map((m) => decode(m[1])))]));

let checked = 0;
const broken = [];
for (const [file, text] of html) {
	const from = `/${path.relative(root, file).replace(/index\.html$/, '')}`;
	const markup = text.replace(/<script[\s\S]*?<\/script>/g, '');
	for (const [, , raw] of markup.matchAll(/\s(href|src)="([^"]*)"/g)) {
		const url = new URL(decode(raw), site + from);
		if (url.origin !== site) continue;
		checked++;
		let target = path.join(root, decodeURIComponent(url.pathname));
		if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
		if (!existsSync(target)) broken.push([from, raw, 'no such file']);
		else if (url.hash && ids.has(target) && !ids.get(target).has(decodeURIComponent(url.hash.slice(1))))
			broken.push([from, raw, 'no such anchor']);
	}
}
console.log(`${pages.length} HTML files, ${checked} internal links and files checked, ${broken.length} broken`);
for (const row of broken.slice(0, 40)) console.log('  ', row.join('  |  '));
// Starlight gives /404.html a canonical URL that GitHub Pages never serves. Report it, do not fail on it.
process.exitCode = broken.some(([from]) => from !== '/404.html') ? 1 : 0;
