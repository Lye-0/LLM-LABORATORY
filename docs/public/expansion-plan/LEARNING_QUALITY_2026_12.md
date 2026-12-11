# 学習教材の一般公開向け改善（2026-12-11）

## 今回の範囲

既存38教材の個人文脈表現を機械検索し、11教材を修正。実験番号への依存を操作名・比較条件に変更。コード・実測値・途中式を維持し、変更した見出しの旧IDをspanで残した。全教材本文の教育的品質を再承認したものではない。

勾配累積教材を新設。チャット直近20ターンとPython・出力を照合し、sum/mean、有効Token数、計算グラフ、累積、尺度調整、step、None、端数、等価性の条件を説明。数値は提供ログによる観測で、今回のモデル再学習は未実施。

入力・Mask・labelの位置対応を3教材、更新タイミング比較を既存2教材と新教材に追加。図は教育用の縮約例で、実測時間・メモリを表すものではない。アニメーション本体は変更しない。

## 検証

型検査415ファイル：エラー・警告0。1,834ページ・39教材のビルド、検索索引生成、内部リンク、旧URL・アンカー保護検査が成功。ブラウザー検査は環境のブラウザー起動失敗により未完了。モバイル・明暗テーマの実表示確認は残課題。

## 継続改善の判断

図の有無だけで品質を判定しない。下表は図解候補を探すための機械的な入口で、importのある教材は非図解部品も含む。読者が入力・計算・出力・変更箇所を追えない場合に、本文の補足や適した図を追加する。既存38教材すべての本文再レビュー・全面改訂は今回実施していない。

| 教材 | 図または部品参照の検出 |
|---|---|
| attention-heads | 本文・コード中心 |
| attention-sink | あり |
| attention | 本文・コード中心 |
| autograd | あり |
| batch-fine-tuning | あり |
| batch | あり |
| bpe | 本文・コード中心 |
| chat-template | 本文・コード中心 |
| data-evaluation | 本文・コード中心 |
| dataloader-fine-tuning | あり |
| decoder-stack | 本文・コード中心 |
| embedding | 本文・コード中心 |
| environment | 本文・コード中心 |
| evaluation | 本文・コード中心 |
| fine-tuning | あり |
| first-generation | 本文・コード中心 |
| gradient-accumulation | あり |
| inference-memory | 本文・コード中心 |
| kv-cache | 本文・コード中心 |
| linear | 本文・コード中心 |
| logits | 本文・コード中心 |
| lora | 本文・コード中心 |
| loss | 本文・コード中心 |
| model-editing | 本文・コード中心 |
| multiple-parameters | 本文・コード中心 |
| overview | 本文・コード中心 |
| position | 本文・コード中心 |
| python-objects | 本文・コード中心 |
| quantization | 本文・コード中心 |
| qwen | 本文・コード中心 |
| sampling | 本文・コード中心 |
| save-model | 本文・コード中心 |
| scale-training | 本文・コード中心 |
| sequential-fine-tuning | あり |
| tensor | 本文・コード中心 |
| tokenizer | 本文・コード中心 |
| transformer-block | 本文・コード中心 |
| vocab-extension | 本文・コード中心 |
| vocabulary | 本文・コード中心 |
