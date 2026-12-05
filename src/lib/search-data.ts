import type { Entry } from './article-registry';
export type SearchEntry = Pick<
  Entry,
  'title' | 'description' | 'url' | 'kind' | 'keywords' | 'domains' | 'year' | 'alsoTechnology'
>;
export type SearchRow = [
  string,
  string,
  string,
  string,
  string,
  string[] | null,
  number | null,
  number,
];
export const catalogScopes: Record<string, string> = { 技術事典: 'technology', 論文: 'paper' };
export function unpack(row: SearchRow): SearchEntry {
  const [title, description, url, kind, keywords, domains, year, technology] = row;
  return {
    title,
    description,
    url,
    kind,
    keywords,
    domains: domains ?? undefined,
    year: year ?? undefined,
    alsoTechnology: !!technology,
  };
}
