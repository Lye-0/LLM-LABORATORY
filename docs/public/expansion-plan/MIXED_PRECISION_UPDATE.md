# Mixed Precision Trainingの横断反映

## 確認範囲

チャット6b1ec694の直近20ターンとprog030.py・result030.txtを直接照合。Autocast、FP32保存Weightと演算dtype、GradScaler、累積中の固定倍率、unscaleとToken平均の違い、有限値検査、Hookの発火とHandle、DataLoaderのID、Embedding、GPU計測を扱う。

## 反映先

学習記事mixed-precision-trainingと2つの図を追加。既存のMixed Precision論文解説とScheduler教材から接続。コード集に数値形式、Autocast、累積・GradScaler、Hookの4件を追加。API辞書にautocast、GradScaler、Tensor.register_hook、finfo、AMP分類を追加。用語に混合精度、Autocast、Loss Scaling、ULPを追加。地図にtraining-ampルートを追加。

## 観測と限界

ログはRTX 4080 SUPER、PyTorch2.14.1+cu130。FP16は全50更新Scale128で、スキップ0。動的増倍率や異常スキップの実測とはしない。3条件の学習後評価は全FP32。時間は3.48/3.66/3.59秒、Peak Allocatedは2671.7/2884.1/2884.1MiB。短い一部Weight学習で観察・ログも含むため厳密な性能順位にはしない。CUDA Tensorコードとモデル再学習はこの環境では未実行。

## 検証

80件のレシピ構文と解説行対応を検査。型検査418ファイルはエラー・警告0。1,887ページ・43教材のビルド・索引・内部リンク・保護検査が成功。地図の単体試験10件成功。Edgeで390/1440pxと明暗テーマの4条件を確認し、横はみ出し・数式エラーなし。コード解説の開閉、PC図の目視も確認。ルートへ検証ログを置かず一時フォルダを使う。
