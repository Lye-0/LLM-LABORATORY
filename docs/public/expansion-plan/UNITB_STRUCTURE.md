# Phase 3.3 B 構造・効率化・内部解析の制作記録

## 第1組　疎Attentionの候補をどう選ぶか

論文10件。MInference、XAttention、SeerAttention、FlexPrefill、SpargeAttn、Sparse VideoGen、InfLLM-V2、Quest、ShadowKV、IndexCache。2026年初投稿のIndexCacheを含む。QuestはarXiv抄録とPDFで速度の対象が逆のため、本文PDFの自己Attention最大7.03倍、推論遅延最大2.23倍を採用した。

技術5件。Keyページの上界の緩み、注意分布のJS divergence、層間での索引共有誤差、RoPE前後のKey行列のrank、疎パターンの出力誤差。比較1件は、候補選びで使える情報をページの範囲・一部の内積・学習済みゲート・前層の索引で比べる。既存の疎Attention関係図にMoBAとXAttentionの比較辺を追加した。

独立レビューで、Key上界が実在しない角を選ぶ数値例、縦列・斜線・逆対角の図、JSの.311 bit、同じJaccardで異なる出力誤差を再計算した。実験の対象を初回読込み、生成中のKV転送、動画生成、indexerに分け、論文の速度を横断して順位付けしていないことを照合した。正本16件のMDXコンパイルと15式のTemml描画を確認した。

## 第2組　下書き生成と本体検証の依存関係

論文10件。Blockwise Parallel Decoding、SpecInfer、Medusa、Hydra、EAGLE、EAGLE-2、EAGLE-3、LayerSkip、Lookahead Decoding、DFlash。最後の論文は2026年初投稿・ICML 2026 camera-ready。5技術は連続受理長、候補木の論理位置、棄却後のKV有効長、速度の損益分岐、次の特徴の条件付け。横断比較は下書きの2語目が何を観測するかに限定した。既存の深さのAtlasにLayerDropとLayerSkipの比較を追加。

専用図は候補木と祖先マスク、枝全体へ届く確率の比較。独立レビューでは、棄却後の語を確定できない理由、EAGLEから3までの予測対象の差、DFlashの既知anchor、1.952語と追加を含む2.952語、根からの深さと物理KVの別々の役割を検算した。MDX 16件・数式15個のコンパイルを検査済み。
