# 実験コードと公開サイトの横断照合（2026-12-11）

## 対象と手法

Downloads/experimentsのPython 28本を構文解析し、関数呼出し・定義・学習処理を抽出。001〜025は既存教材・レシピとの主要操作の対応を確認。026〜028はデータ供給、勾配合計、Token数での正規化、Clipping位置のコードを照合。GPU上での再学習・精度再現は実施していない。全28本のすべての数値・処理を再検証したという意味ではない。

## 補った場所

- コード集：Dataset・Collate・DataLoader・Token平均の勾配累積・Clippingの5件を追加。従来の回答平均による累積は残して違いを明示。
- 見出し：全72件を目的が分かる日本語へ見直し、固有のAPI・技術名を添えた。目的を見出し、関数・クラス・技術は独立した補足行に分離。一覧・詳細の双方へ適用。旧見出しは検索別名として保持。実コードを確認し、encodeというIDのレシピが実際には取得済みIDの表記表示を行う点も修正。
- 地図：training-batchesを追加し、正解IDで学ぶ地図にも接続。累積継続・端数更新・任意のClippingを区別。
- API辞書：Dataset、DataLoader、F.pad、CrossEntropyLoss、clip_grad_norm_の5件。ライブラリの分類入口も追加。
- 用語集：Dataset、DataLoader、Collate、Micro Batch、Gradient Accumulationの5件。
- 学習記事：新教材からコード集と地図への往復を追加。

## 変更しなかった範囲

既存の観察・生成・Head介入・MLP改造・scale学習には主要操作の教材とレシピが存在するため、同内容の記事を重複追加していない。勾配クリッピングの理論解説は既存のtrain-gradient-clipping記事を利用できる。今回028の比較結果を新規に計測してはいない。

## 検証

レシピ全72件のPython構文・前提ID・必要変数を検査。追加5件は説明の行数がコード行数と一致。地図の単体試験10件成功。型・ビルド・検索索引・内部リンク・保護検査は最終版で実行。実際のPyTorchモデルによる追加レシピの実行とブラウザーによるモバイル・明暗表示は未検証。先行したブラウザー起動は環境のパイプエラーで失敗しており、自動ビルドの成功とは区別する。

## 照合先（主要教材）

| コード | 教材ID | 判定 |
|---|---|---|
| 001_smoke_test | first-generation | 既存教材とレシピに主な操作を確認 |
| 002_tokenizer_basics | tokenizer | 既存教材とレシピに主な操作を確認 |
| 003_vocabulary_basics | vocabulary | 既存教材とレシピに主な操作を確認 |
| 004_tensor_basics | tensor | 既存教材とレシピに主な操作を確認 |
| 005_embedding_basics | embedding | 既存教材とレシピに主な操作を確認 |
| 006_qwen_embedding | qwen | 既存教材とレシピに主な操作を確認 |
| 007_hidden_states_basics | decoder-stack | 既存教材とレシピに主な操作を確認 |
| 008_decoder_layer_basics | transformer-block | 既存教材とレシピに主な操作を確認 |
| 009_decoder_stack | decoder-stack | 既存教材とレシピに主な操作を確認 |
| 010_logits_and_prediction | logits | 既存教材とレシピに主な操作を確認 |
| 011_autoregressive_generation | kv-cache | 既存教材とレシピに主な操作を確認 |
| 012_attention_heads | attention-heads | 既存教材とレシピに主な操作を確認 |
| 013_attention_value_contribution | attention-sink | 既存教材とレシピに主な操作を確認 |
| 014_head_ablation | attention-sink | 既存教材とレシピに主な操作を確認 |
| 015_compare_head_ablation | attention-sink | 既存教材とレシピに主な操作を確認 |
| 016_modify_mlp_calculation | model-editing | 既存教材とレシピに主な操作を確認 |
| 017_custom_mlp | model-editing | 既存教材とレシピに主な操作を確認 |
| 018_custom_mlp_calculation | scale-training | 既存教材とレシピに主な操作を確認 |
| 019_mlp_parameter_learning | scale-training | 既存教材とレシピに主な操作を確認 |
| 020_optimizer_and_ir | scale-training | 既存教材とレシピに主な操作を確認 |
| 021_optimizer_Adam_calculate | scale-training | 既存教材とレシピに主な操作を確認 |
| 022_learning_multiple_parameters | multiple-parameters | 既存教材とレシピに主な操作を確認 |
| 023_fine_tuning | fine-tuning | 既存教材とレシピに主な操作を確認 |
| 024_multi_sample_fine_tuning | sequential-fine-tuning | 既存教材とレシピに主な操作を確認 |
| 025_batch_fine_tuning | batch-fine-tuning | 既存教材とレシピに主な操作を確認 |
| 026-dataset-dataloader | dataloader-fine-tuning | 今回、コード・地図・API・用語を補強 |
| 027_gradient_accumulation | gradient-accumulation | 今回、コード・地図・API・用語を補強 |
| 028_gradient_clipping | gradient-accumulation | 今回、コード・地図・API・用語を補強 |

## 見出しの表示修正と確認

見出し内の括弧を除き、tools配列として補足情報を独立。目的の見出しは自然に折り返し、補足は下の行に表示する。Edgeの実ブラウザーで390px・1280pxの2試験が成功。補足行の位置、関数名検索、前提コードへの移動、コードコピー、横はみ出しを確認。詳細ページの明暗両テーマの目視確認やPyTorchコードの実行までを意味しない。
