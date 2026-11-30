import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const codebook = route.id.startsWith('codebook/');
  const bookHome = import.meta.env.BASE_URL.replace(/\/$/, '') + '/codebook/';

  route.sidebar = route.sidebar.filter((group) => {
    const first = group.type === 'group' ? group.entries[0] : group;
    const isCodebook = first?.type === 'link' && first.href.startsWith(bookHome);
    return isCodebook === codebook;
  });

  for (const direction of ['prev', 'next'] as const) {
    const link = route.pagination[direction];
    if (link && link.href.startsWith(bookHome) !== codebook) route.pagination[direction] = undefined;
  }

  if (codebook) {
    const title = 'IFPMIC 코드북';
    route.siteTitle = title;
    route.siteTitleHref = bookHome;
    for (const tag of route.head) {
      if (tag.tag === 'title') tag.content = route.entry.data.title + ' | ' + title;
      if (tag.tag === 'meta' && tag.attrs?.property === 'og:site_name') tag.attrs.content = title;
    }
  }
});
