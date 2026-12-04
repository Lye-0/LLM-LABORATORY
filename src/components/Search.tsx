import { withBase } from '../lib/paths';
import { useEffect, useMemo, useState } from 'react';
import { domains } from '../data/article-types';
import Select from './ui/Select';
interface Entry {
  title: string;
  description: string;
  url: string;
  kind: string;
  keywords: string;
  domains?: string[];
  year?: number;
  alsoTechnology?: boolean;
}
interface PagefindData {
  url: string;
  meta: { title?: string };
  excerpt?: string;
}
interface Pagefind {
  search: (
    q: string,
    options: { filters: Record<string, string> },
  ) => Promise<{ results: { data: () => Promise<PagefindData> }[] }>;
}
const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKC');
const aliases: Record<string, string> = {
  埋め込み: 'embedding',
  語彙: 'vocab',
  軸を増やす: 'unsqueeze',
  形状: 'shape',
  スペシャルトークン: 'special',
  逆伝播: 'backward',
};
export default function Search() {
  const [query, setQuery] = useState(''),
    [kind, setKind] = useState('すべて'),
    [index, setIndex] = useState<Entry[]>([]),
    [fulltext, setFulltext] = useState<Entry[]>([]),
    [domain, setDomain] = useState(''),
    [year, setYear] = useState(''),
    [limit, setLimit] = useState(30),
    [moreText, setMoreText] = useState(false),
    [error, setError] = useState(''),
    [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const restore = () => {
      const params = new URLSearchParams(location.search);
      setQuery(params.get('q') ?? '');
      setKind(params.get('kind') ?? 'すべて');
      setDomain(params.get('domain') ?? '');
      setYear(params.get('year') ?? '');
      setLimit(30);
    };
    restore();
    window.addEventListener('popstate', restore);
    fetch(withBase('/search-index.json'), { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setIndex(data);
        setLoaded(true);
      })
      .catch((e) => {
        if (e.name !== 'AbortError')
          setError('索引を取得できませんでした。ページを再読み込みしてください。');
      });
    return () => {
      controller.abort();
      window.removeEventListener('popstate', restore);
    };
  }, []);
  useEffect(() => {
    let active = true;
    setFulltext([]);
    setMoreText(false);
    if (!query.trim() || !import.meta.env.PROD) return;
    const timeout = setTimeout(async () => {
      try {
        const url = withBase('/pagefind/pagefind.js');
        const pf = (await import(/* @vite-ignore */ url)) as Pagefind;
        const filters: Record<string, string> = {};
        if (!['すべて', '本文'].includes(kind)) filters.kind = kind;
        if (domain) filters.domain = domain;
        if (year) filters.year = year;
        const result = await pf.search(query, { filters });
        if (active) setMoreText(result.results.length > limit);
        const data = await Promise.all(result.results.slice(0, limit).map((r) => r.data()));
        if (active)
          setFulltext(
            data.map((d) => ({
              title: d.meta.title ?? '本文の一致',
              description: (d.excerpt ?? '').replace(/<[^>]*>/g, ''),
              url: withBase(d.url),
              kind: '本文',
              keywords: '',
            })),
          );
      } catch {
        /* 構造化索引は独立して利用できます。 */
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [query, kind, domain, year, limit]);
  const searchable = useMemo(
    () =>
      index.map((entry) => ({
        entry,
        title: normalize(entry.title),
        all: normalize(entry.title + ' ' + entry.description + ' ' + entry.keywords),
      })),
    [index],
  );
  const matches = useMemo(() => {
    const q = normalize(query.trim()),
      alias = aliases[query.trim()];
    const scored = searchable
      .filter(
        ({ entry: e }) =>
          (!domain || e.domains?.includes(domain)) &&
          (!year || String(e.year) === year) &&
          (kind === 'すべて' || e.kind === kind || (kind === '技術事典' && e.alsoTechnology)),
      )
      .map(({ entry: e, title, all }) => {
        const score = !q
          ? 1
          : title === q
            ? 100
            : title.includes(q)
              ? 60
              : all.includes(q)
                ? 20
                : alias && all.includes(alias)
                  ? 15
                  : 0;
        return { entry: e, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.entry);
    const known = new Set(scored.map((e) => e.url));
    const candidates =
      kind === '本文' ? fulltext : [...scored, ...fulltext.filter((e) => !known.has(e.url))];
    return candidates;
  }, [searchable, query, kind, domain, year, fulltext]);
  function update(q = query, k = kind, d = domain, y = year) {
    setQuery(q);
    setKind(k);
    setDomain(d);
    setYear(y);
    setLimit(30);
    const params = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries({
      q,
      kind: k === 'すべて' ? '' : k,
      domain: d,
      year: y,
    })) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    history.replaceState(
      null,
      '',
      location.pathname + (params.size ? '?' + params : '') + location.hash,
    );
  }
  return (
    <div>
      <label className="sr-only" htmlFor="site-search">
        キーワードを検索
      </label>
      <input
        id="site-search"
        className="search-box"
        type="search"
        value={query}
        onChange={(e) => update(e.target.value)}
        placeholder="埋め込み、unsqueeze、151667…"
        autoComplete="off"
      />
      <div className="toolbar">
        <Select
          label="検索結果の種類"
          value={kind}
          onValueChange={(v) => update(query, v)}
          options={['すべて', ...new Set(index.map((e) => e.kind)), '本文'].map((value) => ({
            value,
            label: value,
          }))}
        />
        <Select
          label="専門分野"
          value={domain || 'all'}
          onValueChange={(v) => update(query, kind, v === 'all' ? '' : v)}
          options={[
            { value: 'all', label: 'すべて' },
            ...Object.entries(domains)
              .filter(([id]) => index.some((e) => e.domains?.includes(id)))
              .map(([value, label]) => ({ value, label })),
          ]}
        />
        <Select
          label="年"
          value={year || 'all'}
          onValueChange={(v) => update(query, kind, domain, v === 'all' ? '' : v)}
          options={[
            { value: 'all', label: 'すべて' },
            ...Array.from(new Set(index.flatMap((e) => (e.year ? [String(e.year)] : []))))
              .sort()
              .reverse()
              .map((value) => ({ value, label: value })),
          ]}
        />
        <button
          className="button ghost"
          onClick={() => {
            update('', 'すべて', '', '');
          }}
        >
          条件を解除
        </button>
      </div>
      {!query && (
        <div className="segmented" style={{ marginBottom: 25 }}>
          {['Embedding', 'unsqueeze', 'vocab_size', '<think>', '量子化'].map((q) => (
            <button key={q} onClick={() => update(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loaded && !error && <p role="status">検索索引を読み込んでいます…</p>}
      {loaded && (
        <>
          <p className="count" role="status">
            {Math.min(limit, matches.length)} 件を表示
            {moreText ? '（続きあり）' : ' / ' + matches.length + ' 件'}
          </p>
          {matches.length === 0 ? (
            <div className="empty-state">
              <p>一致する項目はありません。</p>
              <p>短い語、英語のAPI名、別の分類で探せます。</p>
            </div>
          ) : (
            <div className="results">
              {matches.slice(0, limit).map((e, i) => (
                <a key={e.url + i} href={withBase(e.url)} className="search-result">
                  <div className="result-meta">
                    <span className="pill">{e.kind}</span>
                  </div>
                  <h2>{e.title}</h2>
                  <p>{e.description}</p>
                </a>
              ))}
            </div>
          )}
          {(moreText || matches.length > limit) && (
            <button className="button" onClick={() => setLimit(limit + 30)}>
              続きを表示
            </button>
          )}
        </>
      )}
    </div>
  );
}
