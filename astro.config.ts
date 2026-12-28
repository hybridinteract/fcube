import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import { defineConfig, fontProviders } from 'astro/config';
import { fileLinks, literalTags, mermaidBlocks } from './src/lib/markdown';
import { siteRepo } from './src/lib/site';

export default defineConfig({
	site: 'https://engineering.hybridinteractive.in',
	trailingSlash: 'always',
	markdown: {
		processor: satteri({ mdastPlugins: [mermaidBlocks, fileLinks, literalTags] }),
	},
	// Every URL of the old MkDocs site. fastapi-template links to /standards/project-structure/.
	redirects: {
		'/standards/': '/handbook/',
		'/standards/architecture/': '/handbook/architecture/',
		'/standards/project-structure/': '/handbook/project-structure/',
		'/standards/FRONTEND_ARCHITECTURE_GUIDE_V2/': '/frontend/architecture/',
		'/ai-prompt/': '/handbook/backend-prompt/',
		'/FRONTEND_LLM_PROMPT/': '/frontend/',
		'/fcube/': '/backend/',
		'/fcube/architecture/': '/backend/project-conventions/',
		'/fcube/commands/': '/backend/',
		'/fcube/contributing/': '/backend/',
		'/fcube/getting-started/': '/backend/guides/local-environment/',
		'/fcube/plugins/': '/backend/',
	},
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: 'Instrument Sans',
			cssVariable: '--font-sans',
			weights: ['400 700'],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
		{
			provider: fontProviders.fontsource(),
			name: 'Commit Mono',
			cssVariable: '--font-mono',
			weights: [400],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['ui-monospace', 'monospace'],
		},
	],
	integrations: [
		starlight({
			title: 'Hybrid Interactive Engineering',
			description: 'The developer reference for Hybrid Interactive: project setup, rules, engineering practices, and how we keep AI agents on track.',
			customCss: ['./src/styles/site.css'],
			lastUpdated: true,
			credits: false,
			editLink: { baseUrl: `https://github.com/${siteRepo}/edit/main/` },
			markdown: { processedDirs: ['./src/content/blog/'] },
			head: [
				{
					tag: 'link',
					attrs: { rel: 'alternate', type: 'application/rss+xml', title: 'Hybrid Interactive Engineering blog', href: '/blog/rss.xml' },
				},
			],
			routeMiddleware: './src/lib/section-sidebar.ts',
			components: {
				Head: './src/components/Head.astro',
				Header: './src/components/Header.astro',
				Sidebar: './src/components/Sidebar.astro',
				PageTitle: './src/components/PageTitle.astro',
			},
			expressiveCode: {
				themes: ['github-dark-default', 'github-light-default'],
				styleOverrides: {
					borderRadius: '10px',
					borderColor: 'var(--code-border)',
					codeBackground: 'var(--code-surface)',
					codeFontSize: '0.8125rem',
					frames: {
						shadowColor: 'transparent',
						editorTabBarBackground: 'transparent',
						editorTabBarBorderBottomColor: 'var(--code-border)',
						editorActiveTabBackground: 'transparent',
						editorActiveTabForeground: 'var(--sl-color-gray-3)',
						editorActiveTabBorderColor: 'transparent',
						editorActiveTabIndicatorTopColor: 'transparent',
						editorActiveTabIndicatorBottomColor: 'transparent',
						terminalBackground: 'var(--code-surface)',
						terminalTitlebarBackground: 'transparent',
						terminalTitlebarBorderBottomColor: 'transparent',
						terminalTitlebarDotsOpacity: '0',
					},
					textMarkers: { markBackground: 'var(--marker-code)', markBorderColor: 'var(--marker-solid)' },
				},
			},
			sidebar: [
				{ label: 'handbook', items: [{ autogenerate: { directory: 'handbook' } }] },
				{ label: 'backend', items: [{ autogenerate: { directory: 'backend' } }] },
				{ label: 'frontend', items: [{ autogenerate: { directory: 'frontend' } }] },
			],
		}),
	],
});
