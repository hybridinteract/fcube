// npm run new-post "Title of the post"
import { existsSync, writeFileSync } from 'node:fs';

const title = process.argv.slice(2).join(' ').trim();
const slug = title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (!slug) {
	console.error('Give the post a title: npm run new-post "Why our list pages share one table"');
	process.exit(1);
}
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
const file = `src/content/blog/${date}-${slug}.md`;
if (existsSync(file)) {
	console.error(`${file} already exists`);
	process.exit(1);
}
writeFileSync(
	file,
	`---
title: ${JSON.stringify(title)}
description: One sentence for the blog page, search results and the RSS feed.
date: ${date}
authors: [team]
tags: []
draft: true
---

Start with what happened.
`
);
console.log(`Created ${file}\nSee it at http://localhost:4321/blog/${slug}/ while npm run dev is running.`);
