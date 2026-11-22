# 学習・改造の地図の拡充

2026-11-22。目的から方法を選び、学習目標と更新対象を別の観点として理解できる構成へ拡充。

## 構成

- 既存URLを維持し、`/maps/methods/` を追加。左ナビは全9地図で共通。
- 60地点・10章を追加し、全体地図は174地点。方法の選択カードには順序の線を付けず、個別ルートには実行順・保持・更新反復を定義する。
- trainingの従来経路は正解IDによる学習Aと明示。Bは人工Teacherの末尾LogitsのMSEと追加scale、Cは分布・中間表現・生成文の蒸留、DはDPO／報酬学習。各章は一つのプログラムの連続工程ではない。
- modificationは既存の入口に加えて観察・介入、活性化／自作部品／語彙／直接編集／固定scale、PTQ／QAT／枝刈り／小さいStudent・低ランク化を表示。
- 更新対象は既存Weightの全体・一部、追加scale、LoRA・Adapter、Soft Prompt・Prefix。LoRAとSFTを排他選択として扱わない。QLoRAをQATと混同しない。

## 今回の学習経路

元の状態を保存→固定scaleのTeacher→no_gradで目標Logitsを保持→新しいscaleのStudent→scaleだけOptimizerへ→zero_gradとStudent Forward→MSE→各Parameterの勾配と更新→最終再評価・復元。

正解Token ID・shift・Cross Entropyをこの経路へ混入させない。Teacher出力の保持線とStudent更新ループを別にし、モバイルでは同じ関係を名前付きの接続でも表示。コードはtrain-multiple-scalesを正本とし、補足のコードと行解説も同じデータを使用する。

## 表示と根拠

主要な役割・入出力・手順は常時表示。詳細は既存の中央dialog、詳しい式・数値例・コード行解説は独立したdetailsへ。API・模式式と、事前準備を伴う実行コードを区別する。

Teacher／Studentの語彙・位置・shapeの対応、Studentの勾配経路、独立データでの評価、保存・復元を各手法の条件として明記。TRL、PEFT、量子化の公式資料および原論文へのリンクを掲載。

「実モデルで検証済み」は前段のscale実験の固定条件に限定。SFT・蒸留・DPO・報酬学習等の新しい概念図全体を実行検証済みとしない。scaleの実測はverification/verify_multiple_parameters.pyで添付ログの最終結果を再現し、正常・例外時の復元と元のWeightの非更新を確認済み。

## 検証

- Astro診断：エラー・警告・hintなし。単体59件成功。
- 地図のブラウザー検査：全地点の補足・数式・章境界・配線・狭幅・明暗・操作を確認。既存検査の選択領域の参照を章内に限定し、新設した別の選択領域との混同を修正。
- 目的→Teacherルート→MSEの式→コードと行解説→閉じて元の地点へ戻る操作を390／1280pxで確認。JavaScriptなしでも主要手順と補足を閲覧できることを確認。
- 1440／390pxで目的一覧・更新対象・Teacher Logits・MSE・反復・蒸留・DPO・構造変更・軽量化の18画面を取得し、主要箇所を目視確認。
- 出力269ページ・教材34件と内部リンクの検査に成功。公開は未実施。
