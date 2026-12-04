# Phase 1の検証記録

基準コミット`055a678`、2026-12-04。製品コードを変更する前の基準です。新設する検索・schema・レイアウトの動作を確認した記録ではありません。

## ビルド・通常検査

Node.js 24.22.1、リポジトリ固定のAstro 7.4.2、React 19.3.1、Pagefind 1.5.2、Windows。依存は導入済みで、`SITE_BASE=/LLM-LABORATORY/`、`ASTRO_TELEMETRY_DISABLED=1`を設定しました。依存の更新は行っていません。

| 検査 | 結果 |
|---|---|
| Astro check | 142ファイル、errors/warnings/hintsとも0 |
| Vitest | 11ファイル・59テスト成功 |
| Astro build | 280 HTML。Astro表示3.79秒、起動込みの計測6.20秒 |
| Pagefind | 274ページ、1言語、0 filters、0 sorts、表示0.772秒 |
| check-output | 280 HTML・36教材・絶対リンク・base・公開境界の検査成功 |
| check-public-files | 追跡中の公開ファイル境界検査成功 |
| 追加の全HTML内部href検査 | relative/absolute/同一origin、queryを除く実パス、hashを確認。リンク切れ・欠損anchorとも0 |

同一URLの検索項目やToken検索queryはページと別に数えます。全280ページをPagefindが274ページだけ収録する差は、旧地図互換6ページが`data-pagefind-ignore`を使うことと対応しています。外部URLの到達検査ではありません。

## 代表ブラウザーテスト

既存の`tests/e2e-pages`から以下の5ファイル、15テストを、Edge・1440×1000を基本として実行しました。各テスト内で390px、明色、reduced motion、モバイルメニューなどへ切り替える確認も含まれます。

| ファイル | 主な範囲 | 結果 |
|---|---|---|
| motion.spec.ts | 全29工程、コード・式・DOM、URL・戻り先、前後seek | 6成功 |
| motion-playback.spec.ts | rAF時刻、実時間の再生/停止、途中状態 | 2成功 |
| motion-shape-metadata.spec.ts | 数字/shape、全体shapeとslice、軸表示 | 1成功 |
| navigation.spec.ts | 表のキーボード移動、同一セクションのnav、390pxの地図nav | 3成功 |
| site.spec.ts | 基本導線、Worker、検索/Pagefind、query復元 | 3成功・1失敗 |
| 合計 | 約34.2秒 | **14成功・1既存失敗** |

失敗は`site.spec.ts:8`の`filter({hasText:'学ぶ'})`が、既存の「学ぶ」と「動きで学ぶ」の両方へ一致するstrict selector違反でした。クリック前に停止しています。新しい製品変更による回帰ではなく、製品が操作不能と証明する失敗でもありません。Phase 1では既存テストを書き換えず、後続2.1の小さな修正として計画しました。

検証用設定を`.cache`へ置いた初回は、preview起動の作業ディレクトリが`.cache`になり失敗しました。設定側のcwdをリポジトリへ直し、上記15件を実行しています。これは製品の不具合ではありません。

この実行で生成されたRoPE工程のPC画像と、390px・明色・reduced motionの画像を実際に読み、式/数値/shape/操作部の配置を確認しました。画像比較の自動基準を新設したわけではありません。320/768px・200%拡大・全工程の全テーマ・支援技術はこの回では未確認です。

## 今回作成した台帳の検査

以下を、`check_preservation.py`で再検査できます。

```sh
python docs/public/expansion-plan/check_preservation.py
```

- 36教材、280ページ、459データ項目の重複と必須属性。
- 全ページのsource/templateが存在すること。
- アニメーション26ファイル・共有外枠・教材・公開Python例のhashが基準から変わっていないこと。
- ビルド済みページと台帳のURL集合、既存アンカーの保持。
- 設計資料内のローカルMarkdownリンク先が存在すること。

hashはCRLFをLFへ統一して計算し、Windows/Linuxの改行差だけで失敗しないようにしています。文字・空白・Unicodeは正規化しません。hashはソースの不変を検知するもので、将来のUI回帰すべてを保証する検査ではありません。計画で許容したfrontmatter変更などでも差分を知らせます。その際は変更理由をレビューし、新しい基準へ更新する必要があります。今回のhash差分は0です。

## 再実行時の条件

通常は既存の`pnpm validate`と`node scripts/check-public-files.mjs`を利用します。Pagefindを含むbuild後のpreviewで検索を確認します。専門E2Eは`tests/e2e-pages`を対象にし、GitHub Pagesのbase付きURLを返すpreviewを起動します。既定の`playwright.config.ts`は別の`tests/e2e`を対象とするため、同じ範囲とは呼びません。

今回の専門テストでは`channel: 'msedge'`、workers 1、timeout 90秒、baseURLをローカルpreviewのoriginへ設定しました。`webServer.cwd`をリポジトリに合わせます。ホスト固有の実行ファイルパスや一時ポートをプロジェクトの恒久要件にしません。全専門E2Eを回した結果として上の15件を報告しないよう注意します。

## 未検証

新規論文の執筆・数学・書誌データ、技術記事の量産品質、3,000ページの負荷、外部研究設備、公開デプロイ後の全ページ、依存更新は未検証です。Phase 1では既存のPython実験全件も再実行していません。新しい構成案の使いやすさは、Phase 2の実画面と少数記事で確認します。
