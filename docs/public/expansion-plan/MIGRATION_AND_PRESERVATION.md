# 移行・既存内容の保護

## 基本方針

保護するのは、質問を通して理解につながった説明、具体例、数式の途中式、コードと対応する出力、図解や実験の条件です。用語集・リファレンス・詳細教材も、説明不足や誤りがあれば同じURLで改善します。教材の長さ自体は品質の判定基準にしません。

Phase 1時点の対象は[ページ台帳](page-inventory.json)・[教材の節と固有説明](lesson-inventory.json)・[照合基準](preservation-baseline.json)で確認できます。現在の教材改善は[全ページ品質点検](EXISTING_CONTENT_QUALITY.md)に記録します。

### 教材を編集したときの確認

1. Git差分で、以前の例・疑問・途中式・実行条件・リンクがどこに残ったかを確認します。誤りを直すときは根拠と正しい結果を記録します。
2. 保護対象のファイルを変更した場合、[レビュー記録](preservation-reviews.json)に元の基準hashとレビューした内容のhash（CRLFをLFに統一したバイト列のSHA-256）、変更理由・維持した価値・検証方法を記入します。過去の記録はGit履歴から比較できます。URL・アンカー・行解説とコードの対応も別途検証します。
3. 現行ビルドの検査は `python docs/public/expansion-plan/check_preservation.py --phase2`。初期基準に一致する箇所と、レビュー済みの変更を分けて報告します。レビュー後に別の編集が加われば再び差分になります。
4. 「動きで学ぶ」のアニメーション本体と専用ページには教材編集用のhash更新を適用しません。演算、図の対応、時間、操作感の特別保護は継続します。

## URL・query・アンカーの互換性

| 対象 | 維持する契約 | 後続の検証 |
|---|---|---|
| 全36教材 | `/learn/{slug}/`と既存見出しアンカー | 本文hash、見出しID、relative link |
| 小モデル教材 | `/learn/maps/training/small-model/` | 学ぶ所属、ダウンロードとraw importの同一性 |
| 18地図 | `/maps/{slug}/`、`#n-{id}`、`#s-{id}`、`?detail=` | 全ルート・dialog・前後経路・戻りfocus |
| 旧地図6ページ | `/learn/maps/`と既存のquery別alias | `LegacyMap.astro`のJSあり/なし、互換リンク |
| 学習/改造の比較一覧 | 旧地点から個別地図への遷移 | `AtlasRouteIndex.astro`のhashとdetailの優先順 |
| 動き | `/motion/?step=&t=&view=&layer=&from=` | 工程復元、数字/shape、28層内位置、戻り先の検証 |
| 辞書・レシピ・実験・課題 | slugと既存query | 条件復元、直接リンク、コピーとリンク先 |
| 全体 | `/LLM-LABORATORY/`というbase | `withBase`の二重付与なし、root配信との比較 |

見出しを変える必要がある場合は、変更前のアンカーを空の互換要素として維持する案を検討します。見出し本文を短縮した結果、外部からの深いリンクが消える変更を避けます。queryを捨てる単純なURL転送も採用しません。

GitHub Pagesは静的配信です。既存の仕組みは互換HTML内の`location.replace()`と通常リンク、canonical/noindexです。サーバー側の任意301を新設できる前提にはしません。将来どうしてもURLを移す場合は、旧パスに互換HTMLと対象別のquery/hash対応表を残し、JavaScript無効でも進める通常リンクを用意します。

## 本文の保護単位

1. ファイル全文のhashをまず比較し、分類・frontmatterの編集と本文差分を分けます。
2. 見出し、コード、結果、数式、途中式、表、確認問題、details、関連リンクを対象にします。HTMLの文字数だけで保持を判断しません。
3. 同じ内容の繰り返しでも、対象が小例・実モデル・介入・学習で違えば残します。FAQを一般的な定義だけへ置き換えません。
4. raw importしたPython例、レシピのコード、recipe-guidesの行解説を別々に変更しません。コードと結果の条件を照合します。
5. 既存の誤りを修正する場合は、原典・修正前後・影響・検証を示し、本文の全面改稿と混ぜません。

統合・削除の提案は現時点で0件です。必要になった場合は、元の各節の移行先と元URLの扱い、統合しない代替案を先に提示します。

## 「動きで学ぶ」の依存と保護

入口は`src/pages/motion/index.astro`、プレイヤーは`MotionLab.tsx`です。ソースの相対importから得た本体の推移依存は26ファイルです。全ファイル名とhashは保護基準にあります。

| 境界 | 主なファイル | 保護する内容 |
|---|---|---|
| 工程・語彙 | `data/motion.ts`、`data/journey.ts` | 基礎26定義、実際の29工程、4区分、工程ID・順序・289,000msの説明時間 |
| 時間・状態 | `journey-timing.ts`、`journey-scene.ts`、`journey-actors.ts`、`journey-trace.ts` | 保持・移動・計算・結果を読む区間、同じactor ID、前後seekの値 |
| 数値 | `journey-model.ts`、`motion-reference.json` | Token/Embedding fixture、小例hidden幅3・MLP6・Q2/KV1・候補3、表示時の丸め |
| 演算と数式 | `journey-operations.ts`、`journey-formulas.ts`、`atlas/calculation-math.ts` | 転置/RoPEの差、Residualの二経路、演算の進行と数式・途中式 |
| 数字の描画 | `JourneyCanvas.tsx`、`JourneyTensorShapes.tsx`、`JourneySliceContext.tsx` | 成分・軸・Tokenの位置、全体shapeとsliceの区別 |
| shapeの描画 | `JourneyShapeCanvas.tsx`、`JourneyShapeHeads.tsx`、`JourneyHeadDimensions.tsx` | 分割・結合・K/Vの共有・GQAの対応 |
| 配置計算 | `journey-head-layout.ts`、`journey-note-layout.ts`、`journey-shapes.ts`、`journey-shape-process.ts`、`journey-slices.ts`、`journey-tensor-shapes.ts` | 線・値・ラベル・説明の余白と非重複 |
| 表示・操作 | `MotionLab.tsx`、`motion.css` | 再生/停止、工程前後、バー、速度、数字/shape、reduced motion、左右/Space、追従とスクロール |
| 共有外枠 | `SiteLayout.astro`、`global.css`、`scrollbars.css`、`paths.ts`、ページ本体 | 読める幅、ヘッダー高、下部dock、テーマ、base、戻りURL |

`paths.ts`は本体の推移依存と共有外枠の両方に現れます。`calculation-math.ts`は地図との共有箇所です。地図の数式を変更しただけでも動きへの影響があり得ます。Selectは現プレイヤーが直接使う部品ではありませんが、サイト全体の共通UIとして外枠基準に含めています。

前後の工程へ移るときは、現在時刻から境界まで再生して止まる動作があります。「各工程を別コンポーネントにして毎回作り直す」共通化は行いません。28層の反復、Cacheへの受け渡し、値を架空の中間値へ補間しない表示も保持します。

## 周辺リンクの変更を本体から分離する

Phase 2では、本体26ファイルを凍結したまま、新しい上部navとハブの追加を先に行います。関連先を増やす必要があっても、工程データ内のlesson/node参照だけを別の差分で扱い、duration・formula・code・kind・値へ混在させません。リンクをレジストリへ外出しする場合も、導入前後の解決URLが同じであることを全29工程で比較します。

本体の変更が不可避なら、理由、変更しない代替案、影響する工程、基準を維持する方法を提示し、個別判断を求めます。依存更新を機にプレイヤーを全面再実装する計画は含めません。

## 回帰検証計画

| 層 | 既存の検証 | Phase 2で追加・固定する確認 |
|---|---|---|
| 数値・shape | `tests/unit/journey*`、`motion.test.ts` | 工程ID・順序・duration・式・数値fixture・許容誤差を固定 |
| 全工程の描画 | `e2e-pages/motion.spec.ts` | 29工程×数字/shape、同じコード・数式・関連先、DOMの持続 |
| 再生・遷移 | `motion-playback.spec.ts` | rAF時刻、停止/再開、前後境界、速度、ページ非表示時停止 |
| 数値の追跡 | `motion-trace.spec.ts`、`motion-operations.spec.ts`、`motion-readability.spec.ts` | 0/.2/.55/.85/.95などの固定位置、演算前後の値、移動中の非変化 |
| Head・全体shape | `motion-heads.spec.ts`、`motion-shapes.spec.ts`、`motion-shape-metadata.spec.ts` | Q/K/V共有、分割・結合、全体とslice、幅と注釈 |
| 外枠・導線 | `navigation.spec.ts`、site検証 | 390/1440pxに加え320/768/200%拡大、明暗、Escape、focus復帰 |
| 深いリンク | motion・atlas・legacy検証 | `step/t/view/layer/from`、`detail`、旧query、reload/back/forward |

同じブラウザー・フォント・viewport・DPR・テーマ・時刻で前後画像を取ります。スクリーンショットだけでなく、data属性の値・shape・actorの存在・再生状態を併せて確認します。異なるフレームや非決定的なフォント描画を、演算の回帰と混同しません。GPU実測の再実行はUI回帰の代替ではありません。

## 移行順とロールバック

1. 基準コミット・全URL・source hash・固定時刻の画像・テスト結果を保存する。
2. 既存URLを返すID resolverを追加し、表示は変えずに全参照を検査する。
3. 新しいハブとnavを限定範囲で導入する。本文と動きの本体は凍結する。
4. 元URLを維持したまま所属・パンくずを移す。検索は重複URLをcanonical IDで束ねる。
5. 新規記事を少数追加し、検索・逆引き・旧導線の回帰を確認する。
6. 公開前に承認された差分だけを統合し、デプロイ後の深いリンクを検査する。

失敗時は段階ごとのコミットをrevertし、直前の検証済みコミットを通常の公開手順で再ビルドします。履歴のforce pushや基準データの削除は不要です。新規IDは再利用せず予約済みとして残し、取り消した記事から既存記事への関係を同じ差分で戻します。静的成果物だけを公開する現行境界を維持します。
