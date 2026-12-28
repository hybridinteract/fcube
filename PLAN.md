# Revamp plan

Moving engineering.hybridinteractive.in from MkDocs + Material to Astro + Starlight.
Delete this file when phase 6 is done.

| Phase | What happens | Done when | Status |
|---|---|---|---|
| 1. Clean up | Tag the last CLI commit (`fcube-cli-final`), remove the FCube code, its docs and the committed build output | No FCube code or pages are left | Done on `starlight-site` |
| 2. Site | Astro + Starlight, our own design, handbook pages moved, conventions read from both template repos at build time | Every published rule shows on the site and links back to its file | Done on `starlight-site` |
| 3. Blog | Posts as Markdown files, authors, tags, RSS, drafts, `npm run new-post` | A developer can publish with one pull request | Done on `starlight-site` |
| 4. Safety | Redirects for all 13 old URLs, link check, private-name check, CI, Dependabot | A broken link or a private name fails the build | Done on `starlight-site` |
| 5. Launch | See below | The new site is live on the same domain | Needs a go-ahead |
| 6. Content | Home page and handbook written around coding agents, then the first real posts and what else to publish from the templates | Every page is reviewed and the questions below are answered | Home page, handbook intro and agents page done. The conventions are unchanged |

## Phase 5, in order

1. Go through the domain settings under the organisation's Settings > Pages.
2. Rename the repo to `engineering-site`. GitHub redirects the old links, as long as no new repo is called `fcube`.
3. Check Settings > Pages still shows the custom domain and HTTPS.
4. Everyone runs `git remote set-url origin https://github.com/hybridinteract/engineering-site.git`.
5. Merge the pull request. The merge deploys the site.
6. Check the live site, the old URLs and the RSS feed.

## Phase 6, open questions

- Move the import's rewording (`src/lib/private-names.ts`) and omissions (`omit` in `src/lib/sources.ts`) back into the template repos.
- `handbook/project-structure` and `handbook/backend-prompt` predate the current template. Update them, or remove them and redirect.
- Publish the module READMEs of `fastapi-template` (CRUD, cache, background jobs) as well?
- Which licence covers the site text? `LICENSE` is MIT in a personal name.
