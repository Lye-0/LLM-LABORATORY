# Phase 3.3 D　学習アルゴリズムと数学的基礎

## D01　半教師あり学習のどこに教師を置くか

新8論文はTemporal Ensembling、Mean Teacher、UDA、MixMatch、FixMatch、Noisy Student、FlexMatch、FreeMatch。入力拡張と目標変換、擬似ラベル監査の混同行列、先鋭化と平均の順番、未ラベル損失の係数の4技術。既存のR-DropやMixUpからも関連機構を区別できるようつないだ。ConsistencyMemoryで同じ指数平均係数を使った予測の蓄積と重みの蓄積を見比べられる。

独立レビューで予測の初期値補正、重み平均後の非線形、KL=.226、採用数と総数での損失分母、しきい値の作成方法、先鋭化順序で.900/.840、Bのprecision .8/recall .4を検算。CIFAR/SVHNのラベル数・実験実装の異なる点を確認した。889ページの隔離ビルド後、数式改行を修正し、新規12教材×320/1440px×明暗2テーマの48表示を再検査、合格。
