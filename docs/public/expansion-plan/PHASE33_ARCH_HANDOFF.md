# 構造・実行基盤の制作単位

既存55論文を全件点検し、26本の本文を改訂した。残り29本で維持した説明と判断理由は[記事別台帳](AUDIT33_ARCH.tsv)に記録した。

## 完成した新規項目

下記の短い名前はすべて `src/content/articles/a33arch-名前.mdx` に対応する。

| 種類 | 名前 |
|---|---|
| 論文8本 | native-sparse、gated-sdpa、engram、linear-routing、deepseekmoe、mixture-depths、manifold-hyper、birkhoff-geometry |
| 技術8項目 | affine-scan、delta-write、softmax-merge、kernel-features、expert-dispatch、arithmetic-intensity、landmark-inverse、weight-stashing |
| 比較4件 | parallel-axes、residual-targets、routing-budget、memory-update-rules |

独立レビューでは原典の版・比較条件と手計算を照合した。Performerの4乗根の表記を直し、NSAでは8枚のA100とTriton版FlashAttention-2を比較条件に明記した。DeBERTaでは導入を実際の3項の比較表に合わせた。GPU間でKVが移動するRing Attentionには、装置に残るQueryと転送の向きを示す個別SVGを追加した。構造分野の75ファイルにある63個のFormulaをTemmlで検証した。性能・全サイトの回帰検査は全担当の原稿をまとめたビルドで行う。

### 次の制作候補

以下は原典の存在と狙いを確認した段階。参照版・査読情報・図表の条件を照合し、独立レビューを終えてから収録件数に加える。

- [MoBA](https://arxiv.org/abs/2502.13189)はブロック選択の入力をNSAの3経路と図で比較する余地がある。
- [Kimi Linear](https://arxiv.org/abs/2510.26692)は長文の推論スループットを測った原著として、学習スループットを比較したlinear-routing記事に接続できる。
- [LongRoPE2](https://arxiv.org/abs/2502.20082)では、長文に最適化した周波数を短文でも使う場合と、入力長に応じた学習条件を分ける場合を比べる。既存の位置補間教材は前提に利用する。
