# パイロット収録一覧

技術事典20件は専用記事3件と代表教材17件。論文事典30件は30の異なる原典に対応する。各リンクはこのリビジョンの本文を開く。記事画面では原論文の正式名から参照した版へ移動できる。

## 技術事典の専用記事

- [RoPEで位置の差が内積に現れる理由](../../../src/content/articles/rotary-position.mdx) — 同じQとKを別々の位置に置き、回転前後の内積を2成分で計算する。
- [MoEのルータで、偏り・空き枠・取りこぼしを測る](../../../src/content/articles/expert-load.mdx) — 同じ選択回数でも異なるルータ確率を区別し、Top-1の分配を監査する。
- [Logit Lensで途中層を語彙へ読み出す](../../../src/content/articles/logit-readout.mdx) — 隠れ幅と語彙軸を区別し、同じToken位置で候補の順位がどう変わるかを追う。

## 既存教材を活用した技術

学習者が使ってきたコード・数値例・リンクを維持するため、次の17件は既存の教材IDを事典から直接参照する。検索にも同じレコードを使う。

- [Self-Attention](../../../src/content/lessons/attention.mdx) — 位置同士のスコアから、集める情報の重みを決める。
- [Attention Headを観察する](../../../src/content/lessons/attention-heads.mdx) — 参照割合の軸を読み、HeadとLayerを比べて、観察から言えることを整理する。
- [Attention SinkとValueの寄与](../../../src/content/lessons/attention-sink.mdx) — 誰が誰を参照するかを固定し、参照割合からValue・ベクトルの合計・o_projの寄与まで追う。
- [Autograd・Parameter・勾配](../../../src/content/lessons/autograd.mdx) — 計算を記録して、損失から重みへの変化率を求める。
- [Byte-level BPE](../../../src/content/lessons/bpe.mdx) — 文字・バイト・トークンを分けて、内部表記を読み解く。
- [会話形式と特殊トークン](../../../src/content/lessons/chat-template.mdx) — roleと境界を並べて、モデルが読む一つの列を作る。
- [28層の連続処理と最終RMSNorm](../../../src/content/lessons/decoder-stack.mdx) — 層ごとの重み・Hidden State・最終Normを分けて観察し、モデルと計算結果を結び付ける。
- [Embedding](../../../src/content/lessons/embedding.mdx) — IDを行番号にして、学習可能な表からベクトルを取り出す。
- [正解文章で既存WeightをFine-tuningする](../../../src/content/lessons/fine-tuning.mdx) — Teacher Forcing、回答Logitsの位置合わせ、CrossEntropyLoss、自己回帰生成を実験023でつなぐ。
- [自己回帰生成とKV Cache](../../../src/content/lessons/kv-cache.mdx) — 続きを一つずつ作る計算で、何を保存して再利用するのか。
- [ベクトル・行列・Linear](../../../src/content/lessons/linear.mdx) — 入力と重みを掛けると、どの軸が変わるのか。
- [Logitsと確率](../../../src/content/lessons/logits.mdx) — モデルの生のスコアを、比較できる確率へ変える。
- [Fine-tuning・LoRA・QLoRA](../../../src/content/lessons/lora.mdx) — 何を更新するかを選び、モデルを目的へ適応させる。
- [損失と重みの更新](../../../src/content/lessons/loss.mdx) — 予測と正解のずれを測り、optimizerで重みを動かす。
- [数値精度と量子化](../../../src/content/lessons/quantization.mdx) — 数値の表現を小さくして、メモリと誤差の関係を見る。
- [Samplingと生成設定](../../../src/content/lessons/sampling.mdx) — 同じlogitsでも、候補の絞り方と選び方で結果が変わる。
- [Transformerブロック](../../../src/content/lessons/transformer-block.mdx) — Attention・MLP・Residual・Normを、一つの計算としてつなぐ。

## 論文事典

### 構造と位置

- [Transformerは翻訳のどこを並列にしたのか](../../../src/content/articles/transformer.mdx) — 翻訳先の位置が翻訳元を参照する例から、3種類のAttentionと訓練・生成の違いを追う。
- [MQAは生成のたびに何を読み直す量を減らすのか](../../../src/content/articles/mqa.mdx) — Headごとの読出しと、Queryが共有するKVの書込みを分けてCache容量を計算する。
- [GQA論文を読む — 過去のKとVをどのHeadで共有するか](../../../src/content/articles/grouped-query.mdx) — 8つのQueryを2組に分ける小例から、学習済みMHAをGQAへ変換して追加学習する提案を追う。
- [DeepSeek-V2のMLAは何をKV Cacheに保存するのか](../../../src/content/articles/mla.mdx) — 復元前の潜在ベクトルを保存し、位置情報を別経路へ分ける理由を追う。
- [ALiBiは距離をどのスコアから引くのか](../../../src/content/articles/alibi.mdx) — 同じ内容スコアの3位置を並べ、Headごとの傾きが参照割合をどう変えるかを計算する。
- [LayerNormはどの値を集めて平均するのか](../../../src/content/articles/layernorm.mdx) — バッチを増やさず、1個の入力の特徴間で平均と分散を求める理由を検証する。
- [RMSNormは平均を引かずに何をそろえるのか](../../../src/content/articles/rmsnorm.mdx) — 同じ2成分をLayerNormとRMSNormに通し、残る方向と消える尺度を確かめる。
- [SwiGLUはMLPのどちらの枝に活性化を掛けるのか](../../../src/content/articles/swiglu.mdx) — 入力を2回投影して成分ごとに掛ける意味と、比較時に中間幅を小さくする理由を追う。
- [Switch TransformerはTokenをどの専門家へ送るのか](../../../src/content/articles/switch.mdx) — Top-1ルータで選ばれる経路と、Expertが満員になる場面を4 Tokenで追う。
- [Mambaは過去の何を状態に残すのか](../../../src/content/articles/mamba.mdx) — 入力で変わる状態更新を3時刻に展開し、固定フィルタと選択的SSMの違いを見る。
- [BERTは次の語を予測せずに、なぜ両側の文脈を学べるのか](../../../src/content/articles/bert.mdx) — 一つの語を隠し、見える入力と損失を取る位置を分離して考える。

### 推論と外部知識

- [FlashAttentionはスコア行列を保存せずにどう正規化するのか](../../../src/content/articles/flash.mdx) — 二つのブロックで最大値が変わる例から、Softmaxの分母と加重和を更新する。
- [PagedAttentionは別々の要求をどのように同じGPUへ載せるのか](../../../src/content/articles/paged.mdx) — 論理位置を物理ブロックへ変換し、共有した接頭辞から分岐する例をたどる。
- [投機的デコードは外れた候補をどう直せば分布を保てるのか](../../../src/content/articles/speculative.mdx) — 2種類のTokenで採択と補正を数え、大きいモデルを何回呼ぶかが変わる理由を追う。
- [Top-pはなぜToken候補の個数を毎回変えるのか](../../../src/content/articles/nucleus.mdx) — 鋭い分布と平らな分布に同じ閾値を当て、切捨てと再正規化を追う。
- [RAGは複数の検索文書を、どの時点で混ぜるのか](../../../src/content/articles/rag.mdx) — 二つの文書と二つのTokenで、系列単位・Token単位の周辺化を手計算する。

### 学習・圧縮・データ

- [Adamは最初の勾配をなぜ補正してから使うのか](../../../src/content/articles/adam.mdx) — 1個のParameterを2回更新し、一次・二次モーメントに履歴が残る仕組みを追う。
- [AdamWはなぜ重みの減衰を勾配から分けるのか](../../../src/content/articles/adamw.mdx) — 同じ大きさの重みに異なる勾配履歴があるとき、減衰量がどう変わるかを比べる。
- [同じ学習予算なら、モデルとデータのどちらを増やすか](../../../src/content/articles/chinchilla.mdx) — 等しい計算量にある複数の組合せを比較し、Chinchillaの予測と大規模な検証を区別する。
- [蒸留では正解以外の候補から何を学べるのか](../../../src/content/articles/distill.mdx) — 温度を上げたTeacherの分布を使い、正解ラベルが同じでも異なる学習信号を読む。
- [LoRA論文を読む — 重みの変化を2枚の行列で学ぶ](../../../src/content/articles/lora-update.mdx) — 固定したLinear層に小さな行列を2枚足し、入力・中間値・出力への差分を手で計算する。
- [QLoRAで4ビットの重みを固定したまま、どこへ勾配を流すのか](../../../src/content/articles/qlora.mdx) — 保存形式、演算時の精度、更新するParameterを分離し、NF4と二重量子化を読む。
- [GPTQは一つの重みを丸めた後、どこで誤差を取り戻すのか](../../../src/content/articles/gptq.mdx) — 較正入力を通した出力誤差から、まだ量子化していない列へ補正を移す。
- [SmoothQuantは外れ値の難しさをどちらへ移すのか](../../../src/content/articles/smoothquant.mdx) — 同じ行列積を保ったまま入力チャネルの尺度を変え、W8A8にしやすくする。
- [DPOは二つの回答のどの差を学ぶのか](../../../src/content/articles/dpo.mdx) — 選ばれた回答と退けられた回答の対数確率を、参照モデルからの変化として比較する。
- [未知語を翻訳できる単位は、文字と単語の間にある](../../../src/content/articles/bpe.mdx) — 頻出ペアの併合を2回たどり、学習した規則を新しい単語へ適用する。

### 推論過程と内部解析

- [途中の計算を書いた例題で、次の回答はどう変わるのか](../../../src/content/articles/cot.mdx) — 同じ文章題と同じ重みで、答えだけの例示と途中過程を含む例示を比較する。
- [Self-Consistencyではなぜ最もありそうな1本を選ばないのか](../../../src/content/articles/consistency.mdx) — 同じ答えに到達する別経路の確率を足す考え方を、投票の数値例で確かめる。
- [Tuned Lensは途中層から最終層の予測をどう読み出すのか](../../../src/content/articles/lens.mdx) — 途中表現と読出し器のずれを、2次元の座標変換とTeacher分布で理解する。
- [Sparse Autoencoderはニューロンをどんな辞書で読み替えるのか](../../../src/content/articles/sae.mdx) — 一つの活性を少数の方向の和で復元し、説明しやすさと介入の違いを確かめる。
