# データ・評価・マルチモーダルの制作記録

2026年12月4日。既存60本の個別判断は[点検台帳](AUDIT33_EVAL.tsv)に記録した。25本の本文を改訂した。残る35本は、同じ基準で目的、具体例、測定条件、限界のつながりを点検し、維持の根拠を記した。

## 追加した教材

| 単位 | 新規論文（先頭の年は初投稿年） | 新規技術 |
|---|---|---|
| Webコーパスと評価指標 | 2025 DataDecide、2025 FineWeb2、2026 Quantifying the Effect of Test Set Contamination on Generative Evaluations | MinHash、言語識別閾値、選択的予測のriskとcoverage |
| 多言語の教師・評価ラベル | 2025 FiNERweb、2026 Universal NER v2 | macro/micro F1 |
| 視覚と言語の接続・評価 | 2021 CLIP、2023 SigLIP、2025 SigLIP 2、2025 Qwen2.5-VL Technical Report、2025 ChartQAPro | — |

出典の版による相違も記載した。ChartQAProの出典数はACL掲載版の99を採用。FiNERwebは2025年12月のarXiv初投稿と2026年3月のEACL Findingsを区別した。生成評価の混入研究のarXiv初版は9名で、§6が記録する前身版のワークショップ査読と区別した。Qwen2.5-VLは開発元の技術報告として表示する。

## 独立レビューでの修正

- DataComp-LMの図でCOREを「選別器の精度」と誤解し得たため、選ばれたデータで学習した7B言語モデルの集約指標と明示した。
- RefinedWebで重複除去後の「一意なToken」を、学習時の反復前に残った延べToken数に訂正した。
- ColBERTの1.7を、論文の実測ではなく教材内の2×3行列に原論文の式を適用した値と明示した。
- 生成評価の混入研究では参照版と前身の発表形態を原典§6に戻って照合した。

## 他担当の研究関係図と強化学習単位の独立レビュー

以下は独立レビューで確認した他担当の制作単位で、上の新規10論文・4技術には含めない。

| 確認した対象 | 根拠・読者が区別できる点 |
|---|---|
| Research Atlasの画像とデータの2図・5辺 | CLIPからSigLIPは損失の代替、SigLIPからSigLIP 2は学習目的の拡張。FineWeb2は多言語への拡張、DCLMとFineWeb・DataDecideはデータ選択を調べる異なる問いとして接続した。 |
| DAPO・Dr. GRPO・GSPO | 初稿のavg@32と確率比クリップの上下限、長さ・標準偏差の正規化、系列尤度比の幾何平均をそれぞれ照合。 |
| RLVR能力境界・High-Entropy Tokens・Entropy Mechanism | 問題ごとに算出するpass@8、Qwen3-32BのAIME 2025のAcc@16、Clip-Covの区間内無作為抽出とKL-Covの上位抽出を区別した。KLの相手を原典式13直後のrollout方策に照合した。 |
| Native Reasoning・Structured Reasoning・SimpleRL-Zoo | 参照回答の難しいTokenを重くするNRT-WSの8B平均56.2、SCRの初稿のマスクと8課題平均24.71→34.25、Qwen2.5-Math-7BのGSM8K 65.5→90.2を実験表で確認。 |
| 問題グループの動的抽出・系列確率比・Tokenエントロピー・打切りラベルの4技術 | グループ内正否混在率0.3438と0.875、Paddingを分母へ混ぜた1.59、同一の首位確率で異なるエントロピー0.720/0.950、全10件と終了8件の別々の正答率60%/75%を再計算。 |

## 未着手の収録候補

候補の原典識別子と研究対象を確認した。下記は未制作で、完成数に含めない。着手時には他担当の台帳と原典IDを照合し、実験表の測定単位と参照版を確認してから執筆する。

| 候補 | 読者が手で追う比較 | 既存記事とつなぐ箇所 |
|---|---|---|
| [Flamingo](https://arxiv.org/abs/2204.14198) | 画像と文章が交互に来るとき、各回答位置が読める視覚情報に印を付ける | CLIPの全体照合と生成時のCross-Attention |
| [BLIP-2](https://arxiv.org/abs/2301.12597) | 凍結Encoderと凍結LLMの間で学習するQuery、二つの学習段階の教師を図にする | FiDのDecoderのQueryとの役割の違い |
| [LLaVA](https://arxiv.org/abs/2304.08485) | 教師が見た画像の説明・座標情報と、生徒が受け取る画像特徴を並べる | Qwen2.5-VLの視覚特徴と指示調整 |
| [NaViT](https://arxiv.org/abs/2307.06304) | 二つの異なる縦横比のパッチ列をパックしてマスクの対角ブロックを可視化する | SigLIP 2のNaFlexと文章のsequence packing |
| [MMMU](https://arxiv.org/abs/2311.16502) | 図だけ、問だけ、両方を使ったときの失敗要因を専門科目ごとに対比する | MMLUの科目別集計とChartQAProの視覚問題 |
| [MathVista](https://arxiv.org/abs/2310.02255) | 一枚の図から数式を立てる工程と数値解の抽出・採点を別々に点検する | ChartQAPro・PAL |
| [Datasets, Documents, and Repetitions](https://arxiv.org/abs/2503.07879) | 一定Token予算でコーパス全体を反復する場合と文書ごとの反復を変える場合を区別する | DCLM・データ混入研究 |
| [DVD](https://arxiv.org/abs/2601.04895) | 意味が同じだが表面の異なる評価問題で、混入の判定と能力の評価を切り分ける | MATHの既知複製で行った制御実験 |
