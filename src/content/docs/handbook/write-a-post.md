---
title: Write a blog post
description: How to publish on this site, from a new file to a merged pull request.
sidebar:
  order: 10
---

A post is one Markdown file. It goes live when its pull request is merged.

1. Create the file:

   ```bash
   npm run new-post "Why our list pages share one table"
   ```

2. First post? Add yourself to `src/lib/authors.ts`.
3. Write, with `npm run dev` open next to you. Drafts show up there and nowhere else.
4. Remove `draft: true` and open a pull request.

## The top of the file

```yaml
---
title: Why our list pages share one table
description: One sentence for the blog page, search results and the RSS feed.
date: 2026-12-28
authors: [amal]
tags: [frontend]
draft: true
---
```

The build stops if a field is missing or an author is unknown, and says which.

## What you can use

It is GitHub Markdown, plus:

- **Code titles and marked lines:** ` ```tsx title="page.tsx" {3-5} `
- **Diagrams:** a ` ```mermaid ` block.
- **Notes:** `:::note`, `:::tip`, `:::caution` or `:::danger`, closed with `:::`.
- **Links to a rule:** link to the file and the site finds the page, for example `nextjs-template/docs/rules/10-styling.md`.

## Before you publish

The site is public. Leave out client names, client data, server details and security problems that are not fixed yet.
