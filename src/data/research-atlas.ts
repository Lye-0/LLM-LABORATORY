export interface ResearchRelation {
  from: string;
  to: string;
  relation: '改良' | '併用' | '比較' | '引用' | '代替' | '反証';
  explanation: string;
  evidence: string;
}
interface ResearchMap {
  slug: string;
  title: string;
  question: string;
  domain: string;
  edges: ResearchRelation[];
}
export const researchMaps: ResearchMap[] = [
  {
    slug: 'attention-kernels', domain: 'systems', title: 'FlashAttentionの研究系譜',
    question: '同じAttentionを計算するとき、GPUメモリの往復、仕事の分け方、転送の待ち時間のどこを改善したのか。',
    edges: [
      { from: 'flash', to: 'arch-flashattention2', relation: '改良', explanation: '初代はスコア行列を小さなタイルに分け、行全体を外部メモリに保存する往復を減らした。第2世代はこの計算を引き継ぎ、1つのHeadでも複数のスレッドブロックに仕事を配り、ワープ間の共有メモリ通信を減らした。', evidence: 'https://arxiv.org/abs/2307.08691v1' },
      { from: 'arch-flashattention2', to: 'arch-flashattention3', relation: '改良', explanation: '第3世代はHopperの非同期転送とTensor Coreを使い、あるタイルを計算する時間に次のタイルを運ぶ。低精度用の工夫も提案した。A100での第2世代とH100での第3世代の値は、同一条件の世代間比較には使えない。', evidence: 'https://arxiv.org/abs/2407.08608v2' },
    ],
  },
  {
    slug:'quantized-adapters', domain:'compression', title:'量子化と低ランク適応の関係',
    question:'基盤重みを格納する精度と、追加する低ランク行列の初期値は、それぞれ何を変えるのか。',
    edges:[
      { from:'lora-update', to:'qlora', relation:'併用', explanation:'LoRAは学習対象を低ランクの差分に絞る。QLoRAは基盤重みを4ビットで保持し、演算時に復元した基盤を通じて勾配をアダプターへ流す。基盤重みの保存量と、学習する値の数という二つの軸を組み合わせている。', evidence:'https://arxiv.org/abs/2305.14314v1' },
      { from:'lora-update', to:'train-loftq', relation:'改良', explanation:'元の重みをW、量子化重みをQとすると、差分をゼロから始めると最初の誤差はW−Q。LoftQは量子化と低ランク初期化を一緒に選び、微調整を始める前にその誤差を小さくする。', evidence:'https://arxiv.org/abs/2310.08659v4' },
      { from:'qlora', to:'train-loftq', relation:'比較', explanation:'二つの教材を「学習開始直前の実効重み」で比較できる。たとえば1成分だけW=1.2、Q=1.0なら、初期差分0で誤差は0.2、差分0.15なら0.05。行列全体では、指定rankの範囲でどの誤差を残すかが問題になる。', evidence:'https://arxiv.org/abs/2310.08659v4' },
    ],
  },
];
