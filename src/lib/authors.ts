/** Everyone who can sign a post. Posts use the key: `authors: [amal]`. */
export const authors = {
	team: { name: 'Engineering team', url: 'https://github.com/hybridinteract' },
	amal: { name: 'Amal Babu', url: 'https://github.com/amal-babu-git' },
} satisfies Record<string, { name: string; url?: string; role?: string }>;

export type AuthorId = keyof typeof authors;
