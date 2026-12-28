---
title: A new engineering site, with a blog
description: Our conventions now come straight from the template repos, and any of us can publish a post.
date: 2026-12-28
authors: [team]
tags: [site]
---

The old site was a set of pages somebody had to remember to update. Meanwhile the real conventions moved on inside our two template repos, and the pages here fell behind.

This version fixes that by not keeping a copy.

## Where the rules live now

The [backend](../docs/backend/index.mdx) and [frontend](../docs/frontend/index.mdx) sections are read from `fastapi-template` and `nextjs-template` each time the site is built. Every page shows the file it came from, and "Edit page" opens that file.

```mermaid
flowchart LR
  A[fastapi-template] --> C[Pull request that moves the pin]
  B[nextjs-template] --> C
  C --> D[engineering.hybridinteractive.in]
```

Each template is pinned to a commit, so nothing changes here without a pull request. A good first page to read is [layering](fastapi-template/.claude/rules/layering.md), which explains why the service owns the transaction.

## Written for agents too

AI agents now generate about 99% of our code, and they follow these same files. In a project made from a template, the rules load while the agent works, and tests and lint stop many of the mistakes. [How our ecosystem keeps agents on track](../docs/handbook/agents.md) explains each step.

For any other project, every page has a "Copy as Markdown" button, and [llms.txt](/llms.txt) lists them all.

## Write something

A post is one Markdown file and one pull request:

```bash
npm run new-post "What we learned from the last release"
```

The steps are in [Write a blog post](../docs/handbook/write-a-post.md).
