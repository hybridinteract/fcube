import { createHash } from 'node:crypto';

/**
 * Names that do not belong on the site. The import swaps each for a neutral phrase, and
 * `npm run check` fails if one reaches the build.
 * Only hashes are kept here, so that this public file does not list the names. Get a hash with:
 *   printf '%s' "lowercasename" | shasum -a 256 | cut -c1-16
 */
const names: Record<string, string> = {
	'0d3889aab995a424': 'a client project',
	'9dc2bc0330015819': 'another project',
	'95f0672959ae3e7f': 'another project',
	'03a8f0dd8edb3378': 'another project',
};
const lengths = [6, 7, 8];

const phraseFor = (word: string) => names[createHash('sha256').update(word.toLowerCase()).digest('hex').slice(0, 16)];

/** True for a private name and for words that start with one, such as a server or database name. */
export const isPrivate = (word: string) => lengths.some((length) => word.length >= length && phraseFor(word.slice(0, length)));

/** Reword every private name. Also covers `name-backend`, `Name IP` and `Name's`. */
export function reword(text: string) {
	let count = 0;
	const result = text.replace(/(`?)\b([A-Za-z]{6,8})\b(?: IP\b)?(?:-(?:backend|frontend)\b)?\1/g, (match, _tick, word, at) => {
		const phrase = phraseFor(word);
		if (!phrase) return match;
		count++;
		const startsSentence = /(^|\n\s*\n\s*|[.!?|:*]\s*)$/.test(text.slice(0, at));
		return startsSentence ? phrase[0]!.toUpperCase() + phrase.slice(1) : phrase;
	});
	return { text: result, count };
}
