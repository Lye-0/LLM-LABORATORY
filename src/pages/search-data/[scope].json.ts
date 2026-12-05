import { registry } from '../../lib/article-registry';
import { withBase } from '../../lib/paths';
import { catalogScopes, type SearchRow } from '../../lib/search-data';

export async function getStaticPaths() {
  const { entries } = await registry();
  return ['all', ...Object.values(catalogScopes)].map((scope) => {
    const records = entries.filter(
      (e) =>
        scope === 'all' ||
        catalogScopes[e.kind] === scope ||
        (scope === 'technology' && e.alsoTechnology),
    );
    const rows: SearchRow[] = records.map((e) => [
      e.title,
      e.description,
      withBase(e.url),
      e.kind,
      e.keywords,
      e.domains ?? null,
      e.year ?? null,
      e.alsoTechnology ? 1 : 0,
    ]);
    return { params: { scope }, props: { rows } };
  });
}
export function GET({ props }: { props: { rows: SearchRow[] } }) {
  return Response.json(props.rows);
}
