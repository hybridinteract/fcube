/** The repo this site lives in, for "Edit page" links. */
export const siteRepo = 'hybridinteract/engineering-site';

export const sections = [
	{ id: 'handbook', label: 'Handbook' },
	{ id: 'backend', label: 'Backend' },
	{ id: 'frontend', label: 'Frontend' },
	{ id: 'blog', label: 'Blog' },
];

export const formatDate = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
