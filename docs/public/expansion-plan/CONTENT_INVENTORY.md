# 個別教材の監査台帳

36 MDX教材をページ単位で整理。数値・コードの全面的な再実行ではなく、本文の教育上の役割と保護箇所の監査。完全な見出し・hash・目的・判断は [lesson-inventory.json](lesson-inventory.json)、全280ページは [page-inventory.json](page-inventory.json)。

| 教材・現URL | 保護する具体的な説明 | 配置・対応 |
|---|---|---|
| [LLMの全体像](https://lye-0.github.io/LLM-LABORATORY/learn/overview/) | Tokenizer・モデル・生成処理の三担当とshapeの変遷 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Pythonでオブジェクトを読む](https://lye-0.github.io/LLM-LABORATORY/learn/python-objects/) | Counter/self、変数と実物、callable、import/type/inspect、辞書内包表記 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [学習環境を用意する](https://lye-0.github.io/LLM-LABORATORY/learn/environment/) | WSLとPython/Pylanceの実行先、Anyと実行時の型、uv.lock | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [小さなモデルをロードして生成する](https://lye-0.github.io/LLM-LABORATORY/learn/first-generation/) | 入力を含むgenerateの返り値から新規Tokenを切り出す境界 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Tokenizer](https://lye-0.github.io/LLM-LABORATORY/learn/tokenizer/) | text/tokens/ids/BatchEncodingの違い、16文字・7Tokenの対応 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Vocabulary](https://lye-0.github.io/LLM-LABORATORY/learn/vocabulary/) | 151643/151669/151936の意味、辞書lookupと文章分割の差 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Byte-level BPE](https://lye-0.github.io/LLM-LABORATORY/learn/bpe/) | 文字とUTF-8バイト、学習した結合規則と入力時の適用、置換文字 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [会話形式と特殊トークン](https://lye-0.github.io/LLM-LABORATORY/learn/chat-template/) | 入力側の空thinkと生成内容、EOS・special・Added Tokenの別軸 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Tensor](https://lye-0.github.io/LLM-LABORATORY/learn/tensor/) | スカラー[]と[1]、unsqueezeの挿入位置、view・reshape・transpose | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [バッチと入力の整形](https://lye-0.github.io/LLM-LABORATORY/learn/batch/) | 1件でも[B,T]、paddingとcausal制約、生成のpadding side | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Embedding](https://lye-0.github.io/LLM-LABORATORY/learn/embedding/) | ID列[2,3]とshape[2,3]、5×3の固定表、weight[2,3]と[[2,3]] | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [ベクトル・行列・Linear](https://lye-0.github.io/LLM-LABORATORY/learn/linear/) | 末尾軸の変換、行列積・要素積・broadcast、重みと活性値 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Self-Attention](https://lye-0.github.io/LLM-LABORATORY/learn/attention/) | Query/Key/Token/成分軸、手動RoPE後コード、V加重和とo_proj | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Attention Headを観察する](https://lye-0.github.io/LLM-LABORATORY/learn/attention-heads/) | 同一QueryでHead/Layerを比較、割合と寄与を同一視しない | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Attention SinkとValueの寄与](https://lye-0.github.io/LLM-LABORATORY/learn/attention-sink/) | T8からT1を参照、ノルムの非加算性、Head 5 Ablationと復元 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [位置情報とRoPE](https://lye-0.github.io/LLM-LABORATORY/learn/position/) | 128成分の前後半ペア、速度と位置の角度、RoPEと転置の差 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Transformerブロック](https://lye-0.github.io/LLM-LABORATORY/learn/transformer-block/) | RMSNormと最適化の差、gate/up分岐、残差を二回別々に足す | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [実際のQwenを観察する](https://lye-0.github.io/LLM-LABORATORY/learn/qwen/) | 学習済みEmbeddingからhidden_states[0]/[1]/[-1]、実測条件とtuple | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [28層の連続処理と最終RMSNorm](https://lye-0.github.io/LLM-LABORATORY/learn/decoder-stack/) | ModuleListと出力tuple、最終層の出力と最終RMSNorm後の区別 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Logitsと確率](https://lye-0.github.io/LLM-LABORATORY/learn/logits/) | [B,T,V]の最後の位置、生スコアと確率・事実性の違い | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Samplingと生成設定](https://lye-0.github.io/LLM-LABORATORY/learn/sampling/) | greedy/temperature/top-k/top-p、同じ重み、generator状態、EOS停止 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [自己回帰生成とKV Cache](https://lye-0.github.io/LLM-LABORATORY/learn/kv-cache/) | Tq/Tkv、Prefill並列とDecode逐次、全28層Cacheと最終hiddenの違い | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [推論時のメモリと速度](https://lye-0.github.io/LLM-LABORATORY/learn/inference-memory/) | 論理容量と共有storage、CUDA同期、同じ生成数による測定 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Autograd・Parameter・勾配](https://lye-0.github.io/LLM-LABORATORY/learn/autograd/) | leaf/grad_fn/gradとdetach共有、所属と参照のTrainingObjectGuide | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [損失と重みの更新](https://lye-0.github.io/LLM-LABORATORY/learn/loss/) | 次Tokenへのshiftと二重shift、ignore_indexとattention_maskの独立性 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [学習データと評価の分離](https://lye-0.github.io/LLM-LABORATORY/learn/data-evaluation/) | train/validation/test、データ漏洩、Token化条件とperplexityの比較 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [Fine-tuning・LoRA・QLoRA](https://lye-0.github.io/LLM-LABORATORY/learn/lora/) | W+BAのshape、既存Weightと追加Adapter、QLoRAと保存条件 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [数値精度と量子化](https://lye-0.github.io/LLM-LABORATORY/learn/quantization/) | 対称量子化の説明用floatとpacked低bit保存の差、外れ値・粒度 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [改造前後を評価する](https://lye-0.github.io/LLM-LABORATORY/learn/evaluation/) | baseline条件の一致、複数実行、同期・速度・品質・容量の別軸 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [モデル構造を調べて変更する](https://lye-0.github.io/LLM-LABORATORY/learn/model-editing/) | act_fn交換→自作MLP、共有Weight、try/finallyと復元の限界 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [MLP出力のscaleを変えて学習する](https://lye-0.github.io/LLM-LABORATORY/learn/scale-training/) | 人工TeacherのLogits、追加scale、MSE、SGD/Adam、状態と更新前後 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [複数Parameterを一つのLossで学習する](https://lye-0.github.io/LLM-LABORATORY/learn/multiple-parameters/) | Layer20/27の独立scale、偏微分・各grad/state、Parameterと要素数 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [正解文章で既存WeightをFine-tuningする](https://lye-0.github.io/LLM-LABORATORY/learn/fine-tuning/) | 回答LogitsのP-1:-1、Teacher Forcingと生成ID蓄積、30/100回の差 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [複数の質問を1件ずつ順番に学習する](https://lye-0.github.io/LLM-LABORATORY/learn/sequential-fine-tuning/) | 4問×50巡、辞書はForwardで更新されない、Loss平均とEOS不一致 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [TokenizerとEmbeddingを拡張する](https://lye-0.github.io/LLM-LABORATORY/learn/vocab-extension/) | Tokenizer件数へ安易に縮小しない、Embedding/lm_head/共有/新行の学習 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
| [改造したモデルを保存する](https://lye-0.github.io/LLM-LABORATORY/learn/save-model/) | 構造・重み・Tokenizer・Adapterの組、別プロセスで再読込する完了条件 | 現URL・本文を維持。学習順を保ち専門分類を別軸で付与 |
