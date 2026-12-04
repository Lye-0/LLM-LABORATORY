# 記事・研究・データ基盤の設計

将来要件の設計です。このスキーマ、ディレクトリ、検索機能はまだ実装していません。Astro・React・MDX・TypeScript・静的配信を継続し、ログイン、外部有料サービス、クラウドDBを閲覧の前提にしません。

## 各コンテンツの役割

| kind | 読者の問い | 正本の考え方 |
|---|---|---|
| lesson | 前提からどう理解するか | 既存本文を正本として保持。stageと前提順を維持 |
| technology | その技術は何をし、どう使い分けるか | 論文をまたいだ概念、比較、原理、限界 |
| paper | この論文は何を提案・検証したか | 確認した原典の版に対応する独自の解説 |
| research | 自分たちは何を仮定し、何を確認したか | 理論・実装・再現・比較・探索の記録 |
| recipe | この処理をする部分のコードは何か | 短いコードと準備・行解説 |
| lab | 条件を変えると何が変わるか | 操作・数値のモデル・説明用であること |
| project | 複数工程で何を達成するか | 前提・手順・完了条件 |
| map / motion | 処理や状態の関係はどうなっているか | 既存の表現と契約を保持 |
| api / glossary / comparison / token | 名前・所有者・表記・違いは何か | 現行データをadapterで登録 |

同じGQAについて教材・技術・論文が存在しても、本文の目的は異なります。既存の解説が十分なら技術一覧の代表記事としてリンクし、薄い重複記事を新設しません。技術記事を新設する場合は、複数方式の比較など追加する教育目的を明記します。

## 共通登録とID

URL・分類・タイトルをIDそのものにしません。既存slugは引き続き有効で、レジストリにkind付きの恒久IDを対応付けます。例えば`lesson:qwen`、`recipe:hidden`のように種類を含めます。実際のrecipe名は現行IDを取り込み、推測で新IDへ置き換えません。

```ts
// 設計用の型。実装時は現行Content Collectionsのschemaへ適合させる。
type ContentRecord = {
  id: string; kind: ContentKind; slug: string; title: string;
  canonicalPath: string; aliases: string[];
  summary: string; primaryDomain?: string; relatedDomains: string[];
  level?: 'introductory' | 'intermediate' | 'advanced';
  prerequisites: string[]; // 恒久ID。前提の循環は拒否する
  editorialStatus: EditorialStatus;
  sources: SourceReference[];
  lastReviewedAt?: string; reviewRevision?: string;
};
type Relation = {
  from: string; to: string;
  type: 'explains' | 'implements' | 'compares' | 'cites'
      | 'extends' | 'reproduces' | 'related';
  evidence?: SourceLocator[];
  rationale?: string; status: 'proposed' | 'verified';
};
```

`extends`は単に似ている技術へ自動付与しません。論文の引用箇所や著者が示す継承を根拠にします。編集上の関連性なら`related`と理由を使います。`cites`も実際の文献を確認します。理論的な前提と、サイトで先に読むとよい教材の関係は別に保持します。

双方向の関連表示は単一の関係からビルド時に生成し、A→BとB→Aを手書きで複製しません。ただし向きのある関係を意味まで反転しないよう、逆引きは「この技術を実装するコード」などの表示にします。過剰な関連一覧は優先度・目的・件数を限定し、続きを一覧へ分けます。

## 論文の識別と版

```text
paper record
  id                         サイト内の不変ID
  title / authors / year      正式書誌情報
  identifiers[]              arXiv ID / DOI / 学会識別子
  versions[]                 参照した版・URL・確認日・発表形態
  explainedVersion           本文の説明が対応する版
  keyClaims[]                主張と該当節・式・表への対応
  editorialStatus            記事の編集状態
  experimentStatus           別の実験状態
  implementationKind         疑似コード/未実行/実行確認/公式実装リンク
  limitations / corrections  条件・後続の訂正・再検討
```

同じ研究のarXivと学会版は原則一つの記事に紐付け、版間の相違を記録します。重複候補は識別子の正規化→書誌照合→内容確認で解決し、自動類似判定だけで統合しません。大きく異なる後続研究は別の論文IDとして関係を付けます。

著者の報告、教育用の例、編集者の解釈、独自の実験結果は本文の該当箇所で区別します。記事末尾の免責だけに集約せず、数値表・図・コードの近くに種別と条件を示します。引用した式番号や図表番号は版と組にします。

## 分類の設計

既存6段階は学習順として維持し、次の20分野を初期候補として独立したdomain registryに置きます。空カテゴリを大量生成するのではなく、パイロットで境界を確認します。

| ID候補 | 分野 | 既存の接続先例 |
|---|---|---|
| foundations | 基礎・前提 | overview、python-objects、linear |
| tokenization | Tokenizer・Vocabulary | tokenizer、bpe、vocabulary |
| representations | Embedding・内部表現 | embedding、qwen |
| architectures | モデルアーキテクチャ | transformer-block、decoder-stack |
| attention | Attention | attention、attention-heads |
| position-context | 位置情報・長文対応 | position、kv-cache |
| mlp-activation | MLP・活性化関数 | model-editing、scale-training |
| normalization-residual | Normalization・残差 | transformer-block、decoder-stack |
| conditional-compute | MoE・条件付き計算 | 現行に専用の詳細教材なし |
| data | データ品質・Dataset | data-evaluation、sequential-fine-tuning |
| pretraining-optimization | 事前学習・最適化 | autograd、loss、scale-training |
| posttraining | Fine-tuning・蒸留 | fine-tuning、lora、training系地図 |
| reasoning | Reasoning・推論時の計算量拡張 | chat-templateとthinkingの区別から接続 |
| interpretability | 解釈可能性・内部解析 | attention-sink、介入地図 |
| inference | 推論高速化・Cache | kv-cache、inference-memory |
| compression | 圧縮・量子化 | quantization、compression地図 |
| evaluation | 評価・ベンチマーク | evaluation、data-evaluation |
| external-multimodal | マルチモーダル・RAG・Tool Use | ecosystem地図、topics |
| systems | ハードウェア・分散 | environment、topics/runtime |
| trust | 安全性・信頼性 | 評価条件・限界から接続。詳細記事は後続 |

FlashAttention等は主分類を一つと関連分野を複数持てます。技術名を別カテゴリへ複製せず、同じIDを複数の一覧へ表示します。`stage`、domain、kind、level、tagsを混ぜず、記事の用途と専門分野を独立して検索します。

## 分かりやすい論文記事の作り方

1. 原論文本文と必要な付録・公式実装を確認し、主張・条件・限界を短い原典メモへ記録する。Abstractしか読めない場合は書誌候補に留める。
2. 読者が説明できるようになる問いを一つ決め、前提教材と「従来の方法では困る点」を置く。
3. 同じ小例で従来法と提案法を比較する。データ・shape・変化点の対応を先に設計する。
4. 図→手順→数式→途中式→実装の対応を必要な深さで書く。すべての記事に同じ長い項目を強制しない。
5. 著者の結果は実験条件と一緒に説明し、独自の小例を原論文の測定値として示さない。
6. 技術・教材・動きの工程・レシピへ接続し、同じ説明が既にある箇所は目的がわかるリンクで補う。
7. 原典照合、数学・shape、実装、学習者の読みやすさの4観点でレビューする。
8. 重大な誤りを修正し、自動検査後に公開する。レビュー済みでも原典が変われば要更新へ戻す。

GQAの説明なら、MHAのK/Vを保存する必要性→Cacheの負担→複数QでK/Vを共有→説明用8Q/2KVの対応→shape→同条件の要素数比較→原論文の条件と結果、の順を候補にします。この具体例を現在のQwen3の実測値や原論文の実験値へ混同しません。既存の16Q/8KVの教材を置き換えず、比較例として区別します。

理論論文なら命題・仮定・反例・導出、Surveyなら分類軸と収録範囲、モデル報告なら構造・データ・評価条件を中心にします。単なる全文翻訳・長い転載・無断の図の複製を記事の制作方法にはしません。独自の説明図を作り、引用や再利用は出典と利用条件を確認します。

## 状態と公開条件

編集状態は`candidate → source-review → draft → reviewed → published`を基本とし、`needs-update`を別に持ちます。実験状態は`not-run / implemented / partial-validation / partial-reproduction / reproduced / failed / not-applicable`などです。記事の公開と再現実験の成否を独立させます。

公開の必須条件は、本文の原典確認、重要主張の参照位置、数値とshapeの検査、説明の自己完結性、関連リンクと対象版、既知の限界、未解決の重大指摘がないことです。原論文条件の再現を必須にはしません。実行確認済みのコードと表示する場合だけ、対応する実行条件と記録を要求します。

採点は補助として「理解しやすさ30、正確性25、図・例15、背景と原理15、原典10、接続5」を初期案にできます。架空出典や誤った導出を平均点で許容しません。初回3〜5記事はユーザーに実際に読んでもらい、理解しやすい説明の粒度を調整します。レビューのために毎記事の公開をユーザーへ質問する運用とは分けます。

## 研究と外部設備

研究記事には研究目的、仮説、先行研究、Baseline、変更点、評価、観測・導出、限界を記録します。理論のみの研究は理論として公開でき、測定結果を要求しません。否定的な結果も条件と再現方法が明確なら価値のある成果として残します。

実験成果の取り込み候補は次の小さなmanifestです。

```text
research ID / run ID / source repository + commit
model ID + revision / tokenizer revision / dtype / backend
data ID + split + hash / seed / train/eval token counts
parameter count / optimizer / learning rate / budget
hardware / metric definition / measured results + uncertainty
artifact hashes / reproduction command / experiment status
```

Transformer Observatoryは内部観察、Benchmark Forgeは能力評価、llm-labは自由な実験、LLM LABORATORYは公開可能な説明と成果という役割分担を候補にします。各リポジトリの現行API・対応モデル・量子化対応は未確認です。まず手動で小さなmanifestを取り込み、閲覧を外部サーバーへ依存させない方式から始めます。重み・巨大な生トレース・私的入力は公開成果へ入れません。

Research Tournamentは公開記事の種類ではなく、仮説を比較する研究手順です。課題ごとにBaseline、独立提案数、評価データ、計算予算、最大反復、打切り基準、成果物を先に固定します。独立提案→実装→公平性レビュー→結果比較の役割を分け、失敗した試行も記録します。実際の複数担当・並行実行は後続で作業範囲を割り当ててから行います。

## ディレクトリと共通実装の提案

```text
src/content/lessons/                  既存本文を維持
src/content/technologies/             技術の記事（新規）
src/content/papers/                   論文の記事（新規）
src/content/research/                 研究レポート（新規）
src/data/content/{domains,relations,aliases}  IDと関係の正本
src/lib/content/{registry,resolver,search}    既存データadapterと逆引き
src/components/content/              前提・出典・状態・関連リンク
src/layouts/{Paper,Technology,Research}Layout.astro
src/pages/papers/、research/、reference/technologies/
```

既存の大きなdataファイルを最初から全部移動しません。adapterで登録→参照resolver→必要なときだけ責務を分離、の順にします。新規layoutはSiteLayoutのtokens・パンくず・目次を再利用し、記事種別固有の状態だけ足します。MotionLab・Journey系を新しい汎用記事コンポーネントへ吸収しません。

schemaはkindごとのdiscriminated unionとし、紙面に不要な全項目を必須にしません。識別子の重複、参照切れ、前提循環、alias衝突、公開記事から非公開原典メモへの参照をビルド前に検査します。原典メモに非公開情報があれば公開Gitへ置かず、公開可能な参照情報だけを記事へ移します。

## 数千ページに備える検索・ビルド

現在の構造化索引は教材全文を含み497,900 byteです。新規長文をそのまま追加する方式を避け、短いタイトル・別名・ID・kind・canonicalPath・要約だけの索引を完全一致/名前検索へ使います。本文はPagefindへ任せ、kind/domain/year等で絞る設計を優先します。現在の種類セレクターと索引の不一致も正本の共有で解消します。

PagefindのfilterはHTML属性から構成できることを[公式資料](https://pagefind.app/docs/filtering/)で確認しました。ただし確認時の公開資料は1.6系、リポジトリ固定版は1.5.2です。採用時は固定版で小さく検証し、必要なら依存更新を別差分で判断します。本文15件・一覧80件の固定上限は、続きの取得と正確な件数表示へ変更する候補です。種類や分野をURLへ保存します。

[Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)を引き続き利用する案です。IDレジストリ・逆引きをビルド中1回で作り、各ページで全記事を走査して関連を再構成しないようにします。静的出力のまま一覧を分割し、全1,000記事を全ページの左ナビへ埋めません。計算図のJavaScriptは使用するページだけ読み込みます。

測る対象はclean/cached build時間、最大heap、HTML合計・最大ページ、検索初回転送、入力から表示まで、最初の結果と追加結果、Japanese alias、モバイル上の操作です。100/500/1,000/3,000ページの軽量fixtureで傾向を確認し、パイロットの実記事で再測定します。fixtureの良好な結果を長文・画像付き記事の性能保証にはしません。

調査時の単一PC測定をCI予測へ直線外挿しません。ページごとの大きな数式・静的図・共通nav・ビルド並列数の増加を別々に観測します。初期の性能予算は「現在の代表画面からの悪化理由を説明できる」「本文を全件転送しない」「モバイル入力を止めない」を条件にし、数値閾値はパイロットの測定環境を固定した後に決めます。

## 公開・レビューの流れ

候補登録→担当IDとファイル範囲の割当→原典確認→説明設計→執筆→独立レビュー→修正→自動検査→公開候補とします。進捗は候補・原典確認・下書き・レビュー・公開を区別して集計します。全体件数を満たすために候補を公開扱いしません。

ローカル/Cloud/Workの使い分けは役割に合わせ、実行不能なGPU測定を完了扱いにしません。レビューを別コンテキストで行うことは有用ですが、AI同士の合意を原典確認の代替にしません。新しいスキーマと共通コンポーネントを並行で競合編集せず、共通契約を先に確定します。論文制作・研究は後続で明示した範囲ごとに進めます。

公開は既存のGitHub Pagesの`dist/`だけとし、承認された単位で統合・pushします。静的配信の前提は[GitHub公式資料](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)で確認しています。今のCIではmainへのpushがデプロイを開始するため、文書作成と公開操作を混同しません。
