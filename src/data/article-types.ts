export const articleKinds = {
  technology: { label: '技術事典', path: '/reference/technologies/' },
  paper: { label: '論文', path: '/papers/' },
  comparison: { label: '技術横断比較', path: '/reference/compare/methods/' },
  research: { label: '研究', path: '/research/' },
} as const;
export type ArticleKind = keyof typeof articleKinds;
export const domains = {
  foundations: '数学・理論的基礎',
  tokenization: 'Tokenization',
  representations: '内部表現',
  architectures: 'モデル構造',
  attention: 'Attention',
  position: '位置情報・長文',
  mlp: 'MLP・活性化関数',
  normalization: '正規化・残差',
  moe: '条件付き計算',
  data: '学習データ',
  optimization: '最適化',
  posttraining: '事後学習',
  reasoning: 'Reasoning',
  interpretability: '内部解析',
  inference: '推論・Cache',
  compression: '圧縮',
  evaluation: '評価',
  external: '外部接続',
  systems: '実行基盤',
  trust: '信頼性',
  multimodal: 'マルチモーダル',
} as const;
export const experimentLabels = {
  'not-run': '再現実験は未実施',
  implemented: '実装済み',
  partial: '部分検証',
  reproduced: '原論文条件で再現',
  failed: '再現できず',
  theoretical: '理論分析',
} as const;
