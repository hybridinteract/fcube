---
title: How we build software
description: The software engineering practices we follow at Hybrid Interactive.
sidebar:
  order: 0
  label: Overview
---

These are the general practices we follow at Hybrid Interactive to develop software applications. We keep updating and improving them, step by step, in line with modern software engineering practices.

AI agents now generate about 99% of our code. This handbook covers what stays with the developer: what to build, how to design it, and whether the result is right. The detailed rules are in [Backend](../backend/index.mdx) and [Frontend](../frontend/index.mdx).

## Start here

- [How our ecosystem keeps agents on track](agents.md): project setup, how the rules reach an agent, and what stops a mistake.
- [Architecture & tech stack](architecture.mdx): how we structure and deploy applications, and why we chose these tools.
- [Project structure](project-structure.md): where files go in a backend project.
- [Write a blog post](write-a-post.md): publish something you learned.

## The practices we follow

### Solve a real problem

Before you write code, or ask an agent to, answer three questions:

- What business problem does this solve?
- What happens if we don't build it?
- Is there a simpler way?

Code is quick to produce now, but we still have to maintain it. Knowing when not to build something is part of the job.

### Design first

Some decisions are hard to change later: how the parts of a system talk to each other, where data is stored and processed, and what happens when something fails. Make those yourself, and write down the reason. The people who join later will need it, and so will you.

### Good enough to change safely

We balance speed and quality. Code doesn't have to be perfect, but it does have to be:

- **Maintainable:** someone else can understand it and change it.
- **Reliable:** it works in real conditions, every time.
- **Testable:** we can check it without clicking through it by hand.

### One way to do things

Every project follows the same structure. You can find your way around one you've never opened, common tasks can be automated, and new people learn one pattern instead of one per project. It also leaves more time for the problems that need a new idea.

### Review every change

We review each other's code, whether a person or an agent wrote it. Reviews spread knowledge, catch problems before production, and make sure someone besides the author understands how it works.

## Something unclear or missing?

Tell the team, or use "Edit page" at the bottom of any page.
