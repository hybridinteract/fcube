---
title: How our ecosystem keeps agents on track
description: How to set up a project, how the rules reach an agent, what stops a mistake, and how developers manage it all.
sidebar:
  order: 1
  label: Keeping agents on track
---

AI agents now generate about 99% of our code. They follow the same rules our developers do. An agent doesn't remember yesterday's review, so each rule has to reach it at the right moment, and breaking one should make something fail wherever we can check it.

## Set up a project

1. Start from a template and follow its README: [backend](fastapi-template/README.md#start-a-project-from-this-template) or [frontend](nextjs-template/README.md#quick-start).
2. Install the project before you start the agent. The hooks run its own Ruff and ESLint.
3. Open it in Claude Code. The rules, skills and hooks are already in the repo.

## Who does what

| | The agent | You |
|---|---|---|
| **Before the code** | Reads the rules and the module it will change | Decide what to build, and whether to build it at all |
| **During** | Writes the code and the tests, and follows the rules | Make the choices the rules don't cover |
| **Before the merge** | Runs the checks and fixes what they report | Review the change. It's yours, whoever typed it |

## How a rule reaches the agent

Both templates carry their rules with them, so a new project has them from the first commit.

| When | Backend | Frontend |
|---|---|---|
| **A session starts** | [`CLAUDE.md`](fastapi-template/CLAUDE.md) loads, with one line per rule | [`CLAUDE.md`](nextjs-template/CLAUDE.md) loads. Each section names the page with the full rule |
| **It opens a file** | The full rule for that kind of file loads by itself. A CRUD file brings in [layering](fastapi-template/.claude/rules/layering.md) | The agent opens the full rule itself, from the name in `CLAUDE.md` |
| **It starts a common job** | A skill walks it through: `/new-module`, `/new-migration`, `/search-endpoint` | [`build-ui`](nextjs-template/.claude/skills/build-ui/SKILL.md) loads before it changes anything a person sees |

## What stops a mistake

| When | Backend | Frontend |
|---|---|---|
| **A file is saved** | Ruff formats it and fixes what it can | ESLint checks it. Errors go straight back to the agent, to fix before it goes on |
| **Before the pull request** | `uv run pytest` and `/review-module` | Type check, lint, tests and build, then `npm run test:e2e` |
| **On the pull request** | Tests for layering, module shape, route order and registered models. Migrations are applied, reversed and compared with the models | Type check, lint, tests and build again |

Some gaps to know about:

- **Not every rule has a check.** Business logic in a route or blocking work inside `async def` passes every test. In the backend `CLAUDE.md`, a star marks the mistakes that a test catches. Look for the others in review.
- **Backend lint and types don't block a merge yet.** CI reports them.
- **CI doesn't run the frontend browser tests.** Run them before you open the pull request.

## What developers manage

- **One place per rule.** Each rule is written out in full once, and `CLAUDE.md` gets one line that points to it.
- **Change it in the template, never here.** This site shows the new version after its next update from the templates.
- **Existing projects can catch up.** A backend can keep the template as a second remote and [pull in later fixes](fastapi-template/README.md#6-pull-in-template-fixes-later).

## Other agents, other repos

The automatic loading, skills and hooks above are set up for Claude Code. For another tool, or a project that didn't start from a template, give the agent this:

```text
Before you write code, read https://engineering.hybridinteractive.in/llms.txt and open the pages that match the task. Follow them over your own habits. If a page and the existing code disagree, stop and ask.
```

That covers reading the rules. It doesn't add the checks, so review those changes more closely.

To share a single rule, use "Copy as Markdown" at the top of its page.
