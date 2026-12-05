import type { ResearchMap } from './research-atlas';

export const trainingAtlas: ResearchMap[] = [
  {
    slug: 'distillation-signals',
    domain: 'compression',
    title: '教師の何を保つかで蒸留を選ぶ',
    question: '出力、途中のチャネル、空間位置、複数例の間の関係。同じ入力から何を取り出して学生と比べるのか。',
    edges: [
      {
        from: 'distill', to: 'figtrain-dkd', relation: '改良',
        explanation: '教師の全クラス分布を学生へ移すKLを、正解とその他の二値比較、誤候補内で再正規化した分布どうしの比較に分解する。同じ順位でも確率の比が違えば後者の誤差は残る。DKDでは二項の係数を独立に選べるため、教師の正解確率が高い例でも誤候補の違いを強く渡せる。',
        evidence: 'https://arxiv.org/pdf/2203.08679v2',
      },
      {
        from: 'distill', to: 'figtrain-fitnets', relation: '併用',
        explanation: 'FitNetsでは、中間特徴を回帰する段階で細い学生の前半を初期化した後、出力分布の蒸留を使って学生全体を学習する。回帰器で合わせる教師の特徴と、出力ヘッドで合わせるクラス分布は、異なる段階で役割を持つ。',
        evidence: 'https://arxiv.org/pdf/1412.6550v4',
      },
      {
        from: 'figtrain-fitnets', to: 'figtrain-attention-transfer', relation: '比較',
        explanation: 'FitNetsは回帰器で学生の途中チャネルを教師の形に写し、数値を位置ごとに合わせる。Attention Transferは各位置でチャネルを集約し、どの場所が強く反応したかを比べる。番号だけを入れ替えたチャネルを誤差に数えるかが違う。',
        evidence: 'https://arxiv.org/pdf/1612.03928v3',
      },
      {
        from: 'figtrain-attention-transfer', to: 'figtrain-rkd', relation: '比較',
        explanation: '空間マップは一枚の画像の中を測る。RKDでは同じミニバッチの画像AとBを教師がどのくらい離して表すかを学生側の距離と照合し、角度では3例を使う。原論文の検索実験でも個別特徴を渡す方式と比較している。',
        evidence: 'https://arxiv.org/pdf/1904.05068v2',
      },
    ],
  },
  {
    slug: 'sam-neighborhood-step',
    domain: 'optimization',
    title: 'SAMの近傍を変える操作と、本更新の歩幅を変える操作',
    question: '同じ一歩に見えても、一時的に調べる場所と、次のミニバッチへ渡す重みの移動量は別に決められる。',
    edges: [
      {
        from: 'train-sam', to: 'a33train-asam', relation: '改良',
        explanation: 'SAMで一時的に試す重みの集合に着目する。ASAMは重みの尺度に合わせて近傍を正規化するので、元の座標で描くと円が楕円に変わる。楕円上で測り直した勾配を使って、元の点から本更新する。',
        evidence: 'https://proceedings.mlr.press/v139/kwon21b.html',
      },
      {
        from: 'train-sam', to: 'a33train-polyak-sam', relation: '改良',
        explanation: 'こちらで決めるのは摂動後の勾配で元の点から何歩分進むか。元の点と摂動先のずれを損失の線形近似に反映し、近くで測った損失をそのまま通常のPolyak歩幅に代入する場合との違いを導く。',
        evidence: 'https://arxiv.org/html/2606.01827v1',
      },
      {
        from: 'a33train-asam', to: 'a33train-polyak-sam', relation: '比較',
        explanation: 'ASAMの摂動半径は勾配を測る場所に効く。Polyak型の歩幅は、その勾配を使って元の点から進む距離に効く。この二つは別の設計軸であり、2026年の論文のUSAMの導出だけからASAMとの併用時の精度や収束率は決まらない。',
        evidence: 'https://arxiv.org/html/2606.01827v1',
      },
    ],
  },
  {
    slug: 'depth-training-deployment',
    domain: 'architectures',
    title: '学習時に飛ばす層と、配備時に残す層',
    question: '途中の層を動かさなかった理由は、訓練の抽選か、独立した学生モデルの設計か、配備時の計算予算か。',
    edges: [
      {
        from: 'figtrain-stochastic-depth', to: 'figtrain-layerdrop', relation: '改良',
        explanation: 'LayerDropの著者は、残差枝を確率的に休ませるStochastic Depthから着想を得たと明記している。Stochastic Depthの元論文では推論で全枝を使う。LayerDropはTransformerを層単位でスキップして学習し、配備時にも選んだ層だけを使う選択肢を作った。',
        evidence: 'https://arxiv.org/pdf/1909.11556v1',
      },
      {
        from: 'figtrain-layerdrop', to: 'train-distilbert', relation: '比較',
        explanation: 'LayerDropは深いモデルの一部を選んで浅い実行経路を取り出す。DistilBERTは6層の学生をはじめから用意し、教師の層を一つおきに初期値として写した後、教師と学生を別々にForwardして分布や表現を教える。6層だけ実行する場合でも、重みの由来と学習信号は違う。',
        evidence: 'https://arxiv.org/pdf/1910.01108v4',
      },
      {
        from: 'figtrain-fitnets', to: 'train-distilbert', relation: '比較',
        explanation: 'FitNetsは幅を縮めた学生を教師より深くする場合まで扱い、中間ヒントとの回帰を初期化に使う。DistilBERTは教師と隠れ幅を揃え、層数を半減させる。蒸留という言葉だけでは、学生の深さや速度を特定できない。',
        evidence: 'https://arxiv.org/pdf/1412.6550v4',
      },
      {
        from: 'figtrain-layerdrop', to: 'unitb-struct-layerskip', relation: '比較',
        explanation: 'どちらも学習で層を確率的に飛ばすが、推論時の目的が違う。LayerDropは選んだ浅い部分モデル自体を使えるようにする。LayerSkipの自己推測復号は浅い層に候補生成を任せた後、同じモデルの深い層を検証に使って回答を確定する。',
        evidence: 'https://arxiv.org/pdf/2404.16710',
      },
      {from:'figtrain-layerdrop',to:'unitd-struct-shortgpt-block-influence',relation:'比較',explanation:'LayerDropは訓練中のランダムな層除去により浅い部分モデルを使いやすくする。ShortGPTは既に学習したモデルの入口と出口の向きを測り、ブロックを丸ごと削る候補を選ぶ。確率的に省いて訓練したかと、校正入力でどの層を外すかを区別する。',evidence:'https://arxiv.org/abs/2403.03853'},
    ],
  },
];
