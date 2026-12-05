import { getCollection } from 'astro:content';
import { articleKinds, type ArticleKind } from '../data/article-types';
import { legacyNodes } from '../data/atlas/legacy';
import { mapUrl } from '../data/atlas';
import { legacyEntries } from './legacy-entries';
import { researchMaps } from '../data/research-atlas';

export interface Entry {
  id: string;
  title: string;
  description: string;
  url: string;
  kind: string;
  keywords: string;
  domains?: string[];
  year?: number;
  alsoTechnology?: boolean;
}
export type Registry = Awaited<ReturnType<typeof buildRegistry>>;
async function buildRegistry() {
  const [legacy, articles, lessons] = await Promise.all([
    legacyEntries(),
    getCollection('articles'),
    getCollection('lessons'),
  ]);
  const entries: Entry[] = [...legacy];
  const byId = new Map<string, Entry>();
  const byUrl = new Map<string, Entry>();
  const related = new Map<string, Set<string>>();
  const bylines = new Map<string, string>();
  const identifiers = new Set<string>();
  const allArticleIds = new Set<string>();
  for (const { id: slug, data } of articles) {
    if (allArticleIds.has(data.uid)) throw Error('Duplicate article ID ' + data.uid);
    allArticleIds.add(data.uid);
    if (data.kind === 'paper') {
      for (const identifier of data.identifiers) {
        const key = identifier.trim().toLowerCase();
        if (identifiers.has(key)) throw Error('Duplicate paper identifier ' + key);
        identifiers.add(key);
      }
    }
    if (data.status !== 'published') continue;
    entries.push({
      id: data.uid,
      title: data.title,
      description: data.description,
      kind: articleKinds[data.kind].label,
      url: articleKinds[data.kind].path + slug + '/',
      keywords: [
        ...data.aliases,
        ...(data.kind === 'paper' ? [data.originalTitle, data.authors, ...data.identifiers] : []),
      ].join(' '),
      domains: data.domains,
      year: data.year,
    });
  }
  for (const e of entries) {
    if (byId.has(e.id) || byUrl.has(e.url)) throw Error('Duplicate record ' + e.id + ' ' + e.url);
    byId.set(e.id, e);
    byUrl.set(e.url, e);
  }
  function alias(url: string, canonical: string) {
    const entry = byUrl.get(canonical);
    if (!entry || byUrl.has(url)) throw Error('Invalid URL alias ' + url + ' → ' + canonical);
    byUrl.set(url, entry);
  }
  for (const slug of new Set(['', ...Object.keys(legacyNodes)]))
    alias('/learn' + mapUrl(slug), mapUrl(slug));
  alias('/motion/?step=linear', '/motion/?step=qkv');
  function addLink(from: string, to: string, caption: string, explicit = false) {
    if (!related.has(from)) related.set(from, new Set());
    related.get(from)!.add(to);
    const key = from + '|' + to;
    if (explicit || !bylines.has(key)) bylines.set(key, caption);
  }
  function connect(a: string, b: string, label: string, inverse: string) {
    if (!byId.has(b) || a === b) throw Error('Invalid related ID ' + a + ' → ' + b);
    addLink(a, b, label, true);
    addLink(b, a, inverse);
  }
  const parents = new Map(
    lessons.map((l) => ['lesson:' + l.id, l.data.prerequisites.map((id) => 'lesson:' + id)]),
  );
  for (const { data } of articles.filter((a) => a.data.status === 'published')) {
    parents.set(data.uid, data.prerequisites);
    for (const id of data.prerequisites) connect(data.uid, id, '前提教材', 'この教材から進む');
    for (const r of data.related)
      connect(data.uid, r.id, r.reason, '関連する' + articleKinds[data.kind].label);
  }
  for (const map of researchMaps) {
    const id = 'atlas:' + map.slug;
    for (const paper of new Set(map.edges.flatMap(edge => [edge.from, edge.to]))) {
      const article = byUrl.get('/papers/' + paper + '/');
      if (!article) throw Error('Unknown paper in ' + id + ': ' + paper);
      // The map already renders the forward links with their types and sources.
      addLink(article.id, id, 'この論文を含む研究関係図');
    }
  }
  const done = new Set<string>(),
    stack = new Set<string>();
  function visit(id: string) {
    if (stack.has(id) || !byId.has(id)) throw Error('Invalid prerequisite ' + id);
    if (done.has(id)) return;
    stack.add(id);
    for (const parent of parents.get(id) ?? []) visit(parent);
    stack.delete(id);
    done.add(id);
  }
  for (const id of parents.keys()) visit(id);
  return {
    entries,
    byId,
    byUrl,
    related,
    bylines,
    prerequisites: parents,
    articles: articles.filter((a) => a.data.status === 'published'),
  };
}
let cached: ReturnType<typeof buildRegistry> | undefined;
export function registry() {
  return import.meta.env.DEV ? buildRegistry() : (cached ??= buildRegistry());
}
export async function articlePaths(kind: ArticleKind) {
  const { articles } = await registry();
  return articles
    .filter((a) => a.data.kind === kind)
    .map((article) => ({ params: { slug: article.id }, props: { article } }));
}
