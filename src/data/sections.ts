export const sections = [
  { href: '/maps/', label: '地図', paths: ['/maps/'] },
  { href: '/learn/', label: '学ぶ', paths: ['/learn/', '/environment/'] },
  { href: '/motion/', label: '動きで学ぶ', paths: ['/motion/'] },
  {
    href: '/practice/',
    label: '実践する',
    paths: ['/practice/', '/labs/', '/recipes/', '/projects/'],
  },
  { href: '/reference/', label: '調べる', paths: ['/reference/', '/topics/'] },
  { href: '/papers/', label: '論文', paths: ['/papers/'] },
  { href: '/research/', label: '研究', paths: ['/research/'] },
];
export function sectionFor(path: string) {
  return sections.find((section) => section.paths.some((prefix) => path.startsWith(prefix)));
}
export const practiceLinks = [
  { href: '/labs/', label: '実験する', description: '入力や条件を変えて計算結果を比べる。' },
  {
    href: '/recipes/',
    label: 'コードを探す',
    description: 'やりたい操作に必要なPythonコードと準備を確認する。',
  },
  {
    href: '/projects/',
    label: '改造する',
    description: '観察からモデル改造まで、手順に沿って試す。',
  },
];
