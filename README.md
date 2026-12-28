# Engineering site

The source of [engineering.hybridinteractive.in](https://engineering.hybridinteractive.in): our conventions, handbook and blog. Built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

## Run it

Needs Node 26 (24 works too).

```bash
git clone --recurse-submodules https://github.com/hybridinteract/engineering-site.git
cd engineering-site
npm install
npm run dev
```

Cloned without `--recurse-submodules`? Run `git submodule update --init`.

## Change something

| To change | Edit |
|---|---|
| A backend rule | [fastapi-template](https://github.com/hybridinteract/fastapi-template), not this repo |
| A frontend rule | [nextjs-template](https://github.com/hybridinteract/nextjs-template), not this repo |
| A blog post | `src/content/blog/`. Start one with `npm run new-post "Title"` |
| Who can sign a post | `src/lib/authors.ts` |
| A handbook page | `src/content/docs/handbook/` |
| Which template files are published | `src/lib/sources.ts` |
| Colours, type, spacing | `src/styles/site.css` |
| The landing page | `src/pages/index.astro` |

## How the rules get here

`sources/` holds both template repos as git submodules, each pinned to a commit. The build reads the files listed in `src/lib/sources.ts`, takes the title from the first heading and rewrites the links. Nothing is copied.

Dependabot opens a pull request when a template has new commits. To update by hand:

```bash
git submodule update --remote
```

## Before you merge

```bash
npm run types && npm run build && npm run check
```

`npm run check` fails on a broken link, a draft that got published, or a client name. This repo and the site are public.

Merging to `main` deploys to GitHub Pages.
