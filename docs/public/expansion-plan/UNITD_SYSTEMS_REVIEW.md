# Phase 3.3 D　数値精度・大規模並列の実装

## 1　FP8・FP4訓練の数値表現

11論文・5専用技術。既刊のMixed Precision Trainingを参照し、E4M3/E5M2、8bit積の区間累積、FP8-LM、MX、長期学習の外れ値、COAT、FP4 All the Way、MXFP4の段階別実験、Quartet II、µnit Scaling、M+Adamを追加した。共有scale付き4bitでは1要素のbit数とブロック全体の保存量、Forward・Dgrad・Wgradの実験の違いを区別した。

独立担当が格子図から1.13に近い値が1.125と1.25、区間での2048＋1と2050、共有scaleを含む4.25 bit、SwiGLUの線形側だけの倍率調整で出力16、勾配0.4、同じ平均でMSE 1対0.25を確認した。技術でも指数境界2の左右の刻み、丸め101.0対101.2、相関のある丸め誤差、量子化したdYが前段と更新へ届く経路を確認し、ブロックscale表内の不要な記号を除いた。全16件のMDXと表示数式を検証。紹介した速度と品質は原論文の比較条件で、現地のGPUで再現した測定ではない。

## 2　データ並列訓練の勾配をどう通信するか

PowerSGD・PowerSGD+、QSGD、signSGD多数決、Error Feedback、Deep Gradient Compression、1-bit Adam、TernGrad、Natural Compression、Oₖ-Topₖ、ATOMOの11論文・6技術。行列の階数、成分ごとの量子化、疎な座標選択の違いを保ち、既存のZeRO++・通信圧縮の損益分岐へつないだ。

独立担当がrank2で384/8192要素、符号多数決＋対平均−98/3、三値化の分散0.75と4.75、二乗のタイミングによる1-bit Adamの制約を再計算した。累積曲線図は3回の残差0.3、−0.4、−0.1を示す。6技術では密96に対してrank5で100、添字を含めて512×4 B、積平均2対平均因子の積2.25を点検。図の「行5」は値5の行と明記した。行見出しの有無で列がずれる既存23表を点検・修正し、今後は不一致でビルドを停止する。MDX・式の検証済み。局所の通信値と訓練の収束条件の差を課題として残した。

## 3　GPUタイルとTensorコンパイラ

Triton初期論文、TVM、Tensor Comprehensions、Ansor、TensorIR、ROLLER、Welder、Mirage、TileLang、ThunderKittens、Nautilusの11論文と5技術。逐次の入出力とk方向の部分和を混同しない専用図を作り、既存のLiger-Kernelとつないだ。2019年のTritonのC言語系・中間表現を、現行Python APIと区別した。

独立担当がk前半と後半から同一出力へ11＋11＝22、積の括弧で800対40,000、GPUの入力タイルだけで2/4 FLOP毎Byte、端数10のロード・ストアは8,9のみ、2領域16 KiB、チューニング30秒の損益分岐75,000実行を読めた。線の色を指す図の説明を、kの前半と後半を意味する表現に修正。報告した速度は必ずしもコンパイル時間を含まないため、実行速度・調整予算・数値等価性を別々に記録する。16件MDXと数式を検証済み。

## 4　文法を守る生成の実行系

Outlines、オートマトン合成、DOMINO、XGrammar/2、Grammar-Aligned Decoding、PICARD、NeuroLogic、Earley状態刈込み、拡散モデルの有限状態制約、検査器の機械検証の11論文・6技術。既刊の有限状態Tokenizerと全文字列の条件付けを起点に、parser、語彙mask、元の確率分布、構文と意味の正答を区別した。

独立担当が有効な二つのID列、blue,の一Tokenが色名と区切りを消費する例、局所A＝0.5と有効完了後A＝0.8の専用図、拡散の位置同時分布0.24/0.38、位置の違うEarley状態を再計算した。6技術でも完了済みXYがEOS/Zの両方を許す場合、異なる括弧stack、集合が同数でも余分な9と不足4がある場合、独立位置で有効なABとBAの合計0.18を確認。MDX・表示式を検証した。有限のテスト例、形式証明、実行性能は別に扱う。

## 5　推論時の軽量な重み・活性・履歴

SqueezeLLM、QuIP#、FLUTE、FP6-LLM、LUT-GEMM、QServe、Atom、QQQ、QuaRot、SpinQuant、TurboQuantの11論文・5技術。既刊GPTQ・QuIP・SmoothQuantとリンクし、保存bit数、Tensor Coreが積に使う精度、両者をつなぐ復号や並べ替えを分けた。ThreeBitPackingは8コード24 bitを三つのByteに並べ、2番と5番が境界をまたぐことを示す。

独立担当は6bit×4＝3 B、符号01で−2＋3＝1、感度により同じ重み誤差で損失増加が0.01対0.10、回転後も内積4、同じMSEでQuery誤差が0.1/0、rankと累積を含む各Shapeを検算した。5技術では実効3.625 bit、入力から作るLUTの損益分岐n＝4、回転後の丸めを戻すと(√2,0)、Cauchy–Schwarz上限0.5に達する向きと直交を確認。原論文の実際のGPU条件と教材の理想Byte数を分離した。MDX・表示式を検証済み。

## 6　GPU集団通信の実行計画と実測

BlueConnect、P3、SCCL、TACCL、Blink、SwitchML、BytePS、MSCCL++、FLUX、SHORTCUT、MCCLの11論文と6技術。初期・中間・最終のどこに何を保持するかをreduce-scatter/all-gatherの専用図で比較した。SCCLの費用モデルの下での最適性、TACCLの設計者によるスケッチ、MCCLの実測による更新は、異なる前提でつながる。

独立担当が図の分割和4/6から全rankの(4,6)、最初に必要な勾配が5 msから2 ms、木に80:40 MBで13.3 ms、スイッチの部分和(1,8)、迂回・切替の費用を検算。技術では一rankの送信量12 MBと全rankの48 MB、通信予定が同じ5 msで完了してもBの待ちが4対0、60 MB/10 GB/sで6 ms、全例平均14/4、再計画4反復と共有帯域8の二重計上を確認した。MDX・数式を検証済み。Dの本体分は66論文33技術。追加単位ではオンライン正規化・精度とメモリの上限をまとめる。
