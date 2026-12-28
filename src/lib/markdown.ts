import { fileURLToPath } from 'node:url';
import { defineMdastPlugin } from 'satteri';
import { resolveOwnLink } from './sources';

/** Emit `<pre class="mermaid">`, which Mermaid.astro turns into a diagram in the browser. */
export const mermaidBlocks = defineMdastPlugin({
	name: 'mermaid-blocks',
	code(node) {
		if (node.lang !== 'mermaid') return;
		return {
			type: 'paragraph',
			data: { hName: 'pre', hProperties: { class: 'mermaid', 'data-pagefind-ignore': '' } },
			children: [{ type: 'text', value: node.value }],
		} as any; // satteri's types do not know hName on a paragraph
	},
});

/** Let posts and handbook pages link to files (`../nextjs-template/docs/...md`) instead of URLs. */
export const fileLinks = defineMdastPlugin({
	name: 'file-links',
	link(node, ctx) {
		const url = ctx.fileURL && resolveOwnLink(fileURLToPath(ctx.fileURL), node.url);
		if (url) ctx.setField(node, 'url', url);
	},
});

const htmlTags = /^<(!--|\/?(a|abbr|b|br|code|dd|del|details|div|dl|dt|em|figure|figcaption|h[1-6]|hr|i|img|ins|kbd|li|mark|ol|p|picture|pre|s|small|source|span|strong|sub|summary|sup|table|tbody|td|th|thead|tr|u|ul|video)\b)/;

/** `<ReferencePicker>` in a sentence is a component name, not HTML. Show it instead of losing it. */
export const literalTags = defineMdastPlugin({
	name: 'literal-tags',
	html(node) {
		if (htmlTags.test(node.value.trim())) return;
		return { type: 'text', value: node.value };
	},
});
