import type { ResearchMap } from './research-atlas';

export const evaluationAtlas: ResearchMap[] = [
  {
    slug: 'contrast-construction',
    title: '対照例を作り、一問単位と組単位で測る',
    question: '同じ元問から一条件だけ変えたとき、どんな変化を正解とし、いくつの編集を一組として数えるか。',
    domain: 'evaluation',
    edges: [
      {
        from: 'eval-boolq', to: 'fig33-contrast-sets', relation: '併用',
        explanation: 'BoolQのYes/No読解を出発点に、専門家が条件や語句を編集して対照例を作った。RoBERTaの評価では、原問を除く変形339件の個別正答率は71.1%。原問も含めて組内全件が正解かを調べると、70組の完答率は59.0%だった。',
        evidence: 'https://aclanthology.org/2020.findings-emnlp.117.pdf',
      },
      {
        from: 'fig33-contrast-sets', to: 'fig33-multiblimp', relation: '比較',
        explanation: '意味のある境界を人が設計して期待ラベルを付ける方法と、依存構造・語形表から文法的な一致だけを変える方法を比べる。後者では一組の二文に対するモデルの確率の大小が一件の判定となる。二文それぞれにYes/Noと答えさせる採点とは分母が違う。',
        evidence: 'https://arxiv.org/html/2504.02768v1',
      },
      {
        from: 'unita-eval-checklist', to: 'fig33-contrast-sets', relation: '比較',
        explanation: '語句を置き換えて期待する出力の関係を決める。CheckListでは期待を不変・方向・個別正解に分ける。Contrast Setsは原問を含む組全体の正解をまとめて採点するため、個々の変形でモデルが失敗した割合とは分母が異なる。',
        evidence: 'https://aclanthology.org/2020.acl-main.442.pdf',
      },
      {
        from: 'fig33-multiblimp', to: 'fig33-blimppi', relation: '比較',
        explanation: '前者は主語と動詞の形態的一致などを調べ、後者は極性表現が許される環境を変更する。否定を一語消すと文の長さも変わるため、BLiMPPIでは置換と削除の両方を作れた言語で成績を比較した。二文の違いから何を原因と推定できるかが変わる。',
        evidence: 'https://arxiv.org/html/2610.13607v1',
      },
    ],
  },
  {
    slug: 'challenging-negatives',
    title: '難しい誤答を集め、出題の癖を見抜く',
    question: '簡単な手掛かりを使うモデルをどう検出するか。正解との関係を作る工程と、難しい例を選ぶ工程をたどる。',
    domain: 'data',
    edges: [
      {
        from: 'eval-swag', to: 'eval-hellaswag', relation: '改良',
        explanation: 'SWAGで使われたAdversarial Filteringを引き継ぎ、生成器と識別器、続きの長さや題材を見直した。識別器にとって難しい誤答でも、人間にまで正解と区別がつかなくなれば評価しにくい。生成した候補の難しさと人が選べるかを別々に検査する。',
        evidence: 'https://aclanthology.org/P19-1472.pdf',
      },
      {
        from: 'eval-hellaswag', to: 'fig33-anli', relation: '比較',
        explanation: 'HellaSwagでは、同じ出来事の前半に対する生成候補から、識別器が容易に見破る誤答を交換する。ANLIでは人が前提に対応する仮説を書き、現在のモデルの予測と照合する。前者は四択の誤答、後者はラベル付きの前提・仮説ペアが収集単位。',
        evidence: 'https://aclanthology.org/2020.acl-main.441.pdf',
      },
      {
        from: 'fig33-anli', to: 'unita-eval-quoref', relation: '比較',
        explanation: '現在のモデルに正解されにくい例を人が作る過程を比べる。ANLIは文間関係を分類する仮説を集め、Quorefは段落内の別名や指示対象を追う答え区間を集める。読解器を誤らせた例でも、別のモデルが同じ手掛かりを使うかは個別に確かめる。',
        evidence: 'https://aclanthology.org/D19-1606.pdf',
      },
      {
        from: 'fig33-paws', to: 'fig33-anli', relation: '比較',
        explanation: 'PAWSは同じ単語が多い言い換え・非言い換えを揃え、語彙の重なりだけを使う近道を検査する。ANLIでは仮説だけを読む分類器も比較し、前提を隠しても当てられるラベルの偏りを調べる。PAWSで操作するのは語順や文の関係で、ANLIのこの診断で隠すのは前提。教師ラベルの意味も異なる。',
        evidence: 'https://aclanthology.org/2020.acl-main.441.pdf',
      },
    ],
  },
  {
    slug: 'evidence-and-abstention',
    title: '根拠がない問いへの保留と、答えた事実の検証',
    question: '回答を控えたとき、問題に根拠がなかったのか、答えられるのに控えたのか。問いと応答の両方を見て測る。',
    domain: 'trust',
    edges: [
      {
        from: 'eval-squad2', to: 'fig33-abstentionbench', relation: '併用',
        explanation: 'SQuAD 2.0の「文章から答えが得られない」例は、AbstentionBenchの文脈不足の評価に含まれる。後者はさらに誤前提・時点依存なども扱い、自由記述の中で保留したかを判定する。根拠がある問いで過剰に保留した回数も数える。',
        evidence: 'https://arxiv.org/html/2506.09038v1',
      },
      {
        from: 'fig33-abstentionbench', to: 'fig33-mm-aqa', relation: '引用',
        explanation: 'MM-AQAはテキストだけの保留評価を関連研究として参照し、画像への依存度と証拠の十分性を別々に操作する。凡例を消しても棒の高さは読める。どの質問に保留すべきかは、壊した画像領域と質問の組で決まる。',
        evidence: 'https://arxiv.org/html/2604.14799v1',
      },
      {
        from: 'eval-squad2', to: 'unita-eval-naturalquestions', relation: '比較',
        explanation: 'SQuAD 2.0では与えられた段落に答えがない問いを意図的に作る。Natural Questionsは検索で実際に生じた問いにWikipedia記事を割り当てるので、答えが見つからない場合が自然に生まれる。後者は長い回答と短い回答の注釈を分ける。',
        evidence: 'https://aclanthology.org/Q19-1026.pdf',
      },
      {
        from: 'fig33-abstentionbench', to: 'fig33-simpleqa-verified', relation: '比較',
        explanation: '保留すべき問題でモデルが保留した割合と、検証済みの事実質問で正答した割合は異なる。SimpleQA Verifiedでは全問と試行した問の二つの分母で正答割合を出す。教育例で10問中5正解・3誤答・2未試行なら5/10と5/8になる。',
        evidence: 'https://arxiv.org/html/2509.07968v1',
      },
    ],
  },
];
