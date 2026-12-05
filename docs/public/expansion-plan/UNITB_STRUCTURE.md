# Phase 3.3 B 構造・効率化・内部解析の制作記録

## 第1組　疎Attentionの候補をどう選ぶか

論文10件。MInference、XAttention、SeerAttention、FlexPrefill、SpargeAttn、Sparse VideoGen、InfLLM-V2、Quest、ShadowKV、IndexCache。2026年初投稿のIndexCacheを含む。QuestはarXiv抄録とPDFで速度の対象が逆のため、本文PDFの自己Attention最大7.03倍、推論遅延最大2.23倍を採用した。

技術5件。Keyページの上界の緩み、注意分布のJS divergence、層間での索引共有誤差、RoPE前後のKey行列のrank、疎パターンの出力誤差。比較1件は、候補選びで使える情報をページの範囲・一部の内積・学習済みゲート・前層の索引で比べる。既存の疎Attention関係図にMoBAとXAttentionの比較辺を追加した。

独立レビューで、Key上界が実在しない角を選ぶ数値例、縦列・斜線・逆対角の図、JSの.311 bit、同じJaccardで異なる出力誤差を再計算した。実験の対象を初回読込み、生成中のKV転送、動画生成、indexerに分け、論文の速度を横断して順位付けしていないことを照合した。正本16件のMDXコンパイルと15式のTemml描画を確認した。

## 第2組　下書き生成と本体検証の依存関係

論文10件。Blockwise Parallel Decoding、SpecInfer、Medusa、Hydra、EAGLE、EAGLE-2、EAGLE-3、LayerSkip、Lookahead Decoding、DFlash。最後の論文は2026年初投稿・ICML 2026 camera-ready。5技術は連続受理長、候補木の論理位置、棄却後のKV有効長、速度の損益分岐、次の特徴の条件付け。横断比較は下書きの2語目が何を観測するかに限定した。既存の深さのAtlasにLayerDropとLayerSkipの比較を追加。

専用図は候補木と祖先マスク、枝全体へ届く確率の比較。独立レビューでは、棄却後の語を確定できない理由、EAGLEから3までの予測対象の差、DFlashの既知anchor、1.952語と追加を含む2.952語、根からの深さと物理KVの別々の役割を検算した。MDX 16件・数式15個のコンパイルを検査済み。

## 第3組　残差・正規化・学習開始時の信号

論文10件。Pre/Post-LN、Admin、DeepNorm、ReZero、Fixup、NormFormer、DyT、Peri-LN、BHyT、BranchNorm。5技術は残差の共分散、ゼロゲートで初回に届く勾配、残差ヤコビアン、tanhの飽和、Headの出力倍率とスコア温度の違い。既存のscale学習教材に接続し、新Atlasは素通し経路と変更枝の接続に焦点を当てた。横断比較は既存のLayerNorm対RMSNormの不変性比較と分けて配置した。

図はPre/Post/Periの分岐と合流、tanhの値と傾き。別担当が出力の0、入力微分の0、枝パラメータの勾配0が別であることを確かめ、0ゲート・分散の交差項・QK温度と出力倍率を再計算した。MDX 16件・数式15個を検査した。

## 第4組　MLPのゲートと実際の疎演算

論文10件。GLU、GELU、Swish、Maxout、Highway、Primer、ReLU Strikes Back、Deja Vu、PowerInfer、TEAL。5技術はゲートとupに戻る微分、中間ニューロンの重み行・列、しきい値による出力誤差、非線形演算の順、hot/coldの配置と予測。比較と新Atlasは既存SwiGLUとモデル改造の教材から、活性変更、厳密な0、近似的な0を使った実行へ接続した。

別担当はSiLUの負側、3成分からdownの第2列を取り出して(12,18)へ戻す図、g＝0とu＝0で異なる積の微分、GPU常駐率と予測再現率を再計算した。実測の最大速度には比較先と機器を付けた。MDX 16件・数式16個を検査した。

## 第5組　FFNで事実を観察し、編集と保存を検査する

論文10件はFFNのキーと値、語彙Logitへの寄与、事実呼び出し経路、MEND、SERAC、局在と編集の比較、EMMET、AlphaEdit、2026年初出の編集局所性評価・Norm Anchors。技術5件はキーの両立条件、編集範囲の振り分け誤り、保存入力の分布変化、値ノルムの参照尺度、語彙二行の差の読み取り。比較とAtlasを各1件追加した。

学習者レビューでは、MENDの2行2列の勾配、SERACの範囲判定と条件付き予測、保存方向に書き込めない射影、logit差+3を区別できた。確率分布の例で1位一致とTV=.4が同時に成立し、重み編集の線形制約では−2×3＋7=1が両立しない要求を示す。担当分のB累計80記事・数式76個をMDXと数式レンダラーで検査した。

主要・副分野と前提を再点検した。ゲート型FFNとdown投影の技術はMLP、残差・正規化は正規化、TEALはシステムに加えてMLPと推論から引ける。前提をLinear・モデル改造・scale学習・推論メモリ等の該当教材に接続した。

## 第6組　Headが参照した位置、書いた語の方向、文脈内の課題

論文10件はInduction Heads、Successor Heads、Copy Suppression、Function Vectors、二種類のHeadの除去比較、Inductionの発生、Binding IDs、数年の大小比較、提示順の想起、lagを選ぶInduction。2025年初出3件、2026年初出1件を含む。5技術で位置をずらしたスコア、候補集合の確率、語彙への符号、候補群の重なり、lag別の分母を扱った。横断比較とAtlasでHeadの観察・出力の方向・因果検査を接続した。

独立レビューでは、InductionShiftの青と「灯」のずれ、HeadLogitSignsの正負、−1.25の直接寄与、集合確率と条件付き確率2/3、lag別の観測機会を読み取れた。GPT-2 smallでのコピー抑制76.9%の分母と、合成課題での19次元の軌道・訓練時間が漸近的に文脈長の二乗になる条件を区別した。担当分累計96 MDX・87数式を検査した。

## 第7組　注意から分類までの帰属を調べる

6論文はAttentionの対照実験、effective attention、Attention Flow、GlobEnc、ALTI、DecompX。Kobayashiらの2020・2021年の解説は既存の正本を参照する。3技術は注意分布の零空間と許された範囲、経路積と容量、符号付きのクラス帰属。比較と分野Atlasは層の局所寄与を作る方法と、それを層間で集約する操作を分けて示した。

独立担当は同じ図からrollout .7、最大流 .9を計算し、入力語を削除する再実行と符号付き寄与の線形和とを区別できた。ALTIでスコア0でもベクトルが合計に作用する例、GlobEncの第2正規化から非線形FFNの完全分解は得られない範囲を照合した。構造分担のBは**66論文・33技術・7比較**。106 MDX・94数式を検査した。
