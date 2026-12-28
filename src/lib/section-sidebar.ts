import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

/** Show only the links of the section you are in, and tidy the folder names used as group labels. */
export const onRequest = defineRouteMiddleware(({ locals }) => {
	const route = locals.starlightRoute;
	const section = route.id.split('/')[0];
	const group = route.sidebar.find((entry) => entry.type === 'group' && entry.label === section);
	if (group?.type !== 'group') return;
	route.sidebar = group.entries;
	for (const entry of route.sidebar) {
		if (entry.type === 'group') entry.label = entry.label[0]!.toUpperCase() + entry.label.slice(1);
	}
	// Previous and next should not jump from the last backend page to the first frontend page.
	const { prev, next } = route.pagination;
	if (!prev?.href.startsWith(`/${section}/`)) route.pagination.prev = undefined;
	if (!next?.href.startsWith(`/${section}/`)) route.pagination.next = undefined;
});
