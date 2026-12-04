import { evaluationAtlas } from './research-atlas-evaluation';
import { structureAtlas } from './research-atlas-structure';
import { trainingAtlas } from './research-atlas-training';

export interface ResearchRelation {
  from: string;
  to: string;
  relation: '改良' | '併用' | '比較' | '引用' | '代替' | '反証';
  explanation: string;
  evidence: string;
}
export interface ResearchMap {
  slug: string;
  title: string;
  question: string;
  domain: string;
  edges: ResearchRelation[];
}
export const researchMaps: ResearchMap[] = [
  ...structureAtlas,
  ...trainingAtlas,
  ...evaluationAtlas,
  {
    slug: 'normalization-axes-and-time', domain: 'normalization',
    title: '正規化の物差しは、重み・Token・過去のバッチのどこにあるか',
    question: '同じTokenを別の文と一緒に計算すると何が変わるか。学習する倍率と、観測して保存する統計を区別できるか。',
    edges: [
      { from: 'batch-normalization-population', to: 'groupnorm-without-batch', relation: '代替',
        explanation: '1台のGPUに載る画像数が減ると、BNで利用する同一チャネルの標本数も減る。GNは同じ画像の複数チャネルと空間位置を一組にして、別の画像を使わずに統計を求める。原論文の表2でGPU当たりの枚数を変えて比較できる。', evidence: 'https://www.ecva.net/papers/eccv_2018/papers_ECCV/papers/Yuxin_Wu_Group_Normalization_ECCV_2018_paper.pdf' },
      { from: 'batch-normalization-population', to: 'powernorm-running-moments', relation: '改良',
        explanation: 'PowerNormはバッチをまたぐ統計を、特徴別の過去の二乗平均として使う。バッチ全体で中心化するか、今回の分母をいつ更新するか、逆伝播でどこを近似するかを順に比較できる。', evidence: 'https://proceedings.mlr.press/v119/shen20e/shen20e.pdf' },
      { from: 'layernorm', to: 'powernorm-running-moments', relation: '比較',
        explanation: 'LayerNormは今の例の特徴軸を見て平均と分散を求める。PowerNormは特徴ごとに以前のバッチまでの二乗平均を保存し、今の入力の分母にする。翻訳モデルでの同条件比較を表1で読める。', evidence: 'https://proceedings.mlr.press/v119/shen20e/shen20e.pdf' },
      { from: 'rmsnorm', to: 'scalenorm-radius', relation: '比較',
        explanation: 'どちらも各Tokenの向きから大きさを切り離す。安定化項を省き、RMSNormの全倍率をg/√dにそろえるとScaleNormになる。原論文の表7は特徴別・共有・固定の倍率を比べている。', evidence: 'https://aclanthology.org/2019.iwslt-1.17.pdf' },
      { from: 'weight-direction-reparameterization', to: 'scalenorm-radius', relation: '比較',
        explanation: '同じ「単位方向×倍率」でも、Weight Normalizationは学習する重みの行、ScaleNormは入力ごとに変化する状態を正規化する。入力を差し替えたときに単位方向を再計算する対象が違う。', evidence: 'https://papers.nips.cc/paper/6114-weight-normalization-a-simple-reparameterization-to-accelerate-training-of-deep-neural-networks.pdf' },
      { from: 'layernorm', to: 'rmsnorm', relation: '改良',
        explanation: 'RMSNormは各Token内でスケールを整えながら、LayerNormの中心化を省く。入力へ一定の値を加えると結果が同じかを比べると、取り除く変動の違いが分かる。', evidence: 'https://arxiv.org/pdf/1910.07467' },
    ],
  },
  {
    slug: 'compare-hidden-representations', domain: 'interpretability',
    title: '異なるモデルの隠れ状態は、どんな意味で似ているか',
    question: '共通する変動方向、入力例同士の幾何、接続した後半の予測性能は、それぞれ何を測っているか。',
    edges: [
      { from: 'unita-struct-svcca', to: 'unita-struct-cka', relation: '比較',
        explanation: '同じ入力群で二層を測る。SVCCAは分散を残す次元へ圧縮して相関する方向を探す。線形CKAは入力例同士の中心化した内積の対応を測る。何を座標変換で不変とするかが違う。', evidence: 'https://proceedings.mlr.press/v97/kornblith19a/kornblith19a.pdf' },
      { from: 'unita-struct-cka', to: 'representation-stitching', relation: '比較',
        explanation: 'CKAで表現の幾何が似ていても、凍結した後半で特定のタスクを解けるかは別に測れる。接続実験は小さな変換を学習し、未使用例で元の後半の誤り率との差を出す。', evidence: 'https://proceedings.neurips.cc/paper_files/paper/2021/file/01ded4259d101feb739b06c399e9cd9c-Paper.pdf' },
    ],
  },
  {
    slug: 'recurrent-depth-and-equilibrium', domain: 'architectures', title: '共有した層を何回動かし、どの状態を出力するか',
    question: '一つのTokenを決めるまでに追加する内部計算を、どこで止めるか。学習中に保存する量は何で決まるか。',
    edges: [
      {from:'deep-equilibrium-state',to:'stabilizing-equilibria',relation:'改良',explanation:'DEQの解を定義する共有ブロックを保ち、解付近で状態を少し動かした場合の増幅を正則化する。収束に必要な関数評価回数と、最終予測を別々に検査する。',evidence:'https://proceedings.mlr.press/v139/bai21b/bai21b.pdf'},
      {from:'deep-equilibrium-state',to:'unitb-train-recurrentdepth',relation:'比較',explanation:'平衡モデルは固定点の式をどこまで満たしたかに注目する。再帰深度型言語モデルでは共有コアを何回使うかを計算予算として選べる。有限回の状態が必ず平衡点であるとは仮定しない。',evidence:'https://arxiv.org/abs/2502.05171'},
    ],
  },
  {
    slug: 'vocabulary-read-write', domain: 'tokenization', title: '語彙を読む計算と、次の語を書き出す計算',
    question: '語彙の行数、各帯の幅、出力確率の分母をそれぞれ変えると、どの計算が節約され、どんな語が出せるか。',
    edges: [
      {from:'unitb-vocab-adaptivesoft',to:'unitb-vocab-adaptiveinput',relation:'併用',explanation:'出力側で頻度帯と帯内の条件付き確率に分け、入力側では頻度帯ごとに埋め込み幅を変える。Adaptive Inputは対応する入出力の重みを共有する構成も比較した。',evidence:'https://arxiv.org/pdf/1809.10853'},
      {from:'unitb-vocab-adaptivesoft',to:'softmax-output-rank',relation:'比較',explanation:'一つの正解語へ至る枝をたどって計算量を節約する方式と、同じ語に対する複数の確率を加えて分布の表現力を変える方式。両方とも確率を組み合わせるが、枝の積と混合成分の和は別の演算になる。',evidence:'https://arxiv.org/pdf/1711.03953v4'},
      {from:'unitb-vocab-copynet',to:'unitb-vocab-ptrgen',relation:'比較',explanation:'原文に複数回ある同じ名前をどこで集約するか、語彙からの生成と位置からのコピーの確率をどこで正規化するかを比べる。これらは入力側の語彙を大きくする操作とは異なる。',evidence:'https://aclanthology.org/P17-1099.pdf'},
    ],
  },
  {
    slug: 'score-to-probability', domain: 'foundations', title: 'スコアを確率に変える設計は、どこで何を決めるか',
    question: '次の語の確率を作る場合と、Valueを集める重みを作る場合で、混合・正規化・参照可能な位置はどう異なるか。',
    edges: [
      {from:'softmax-output-rank',to:'sparsemax-projection',relation:'比較',explanation:'MoSは複数の語彙分布を混ぜ、文脈に応じて作れる確率の幅を広げる。Sparsemaxは一行のスコアを確率単体に射影し、一部に厳密な0を作る。スコアを確率に変える点は共通だが、後者を入れれば元の高ランク問題が解けるという関係ではない。',evidence:'https://arxiv.org/pdf/1711.03953v4'},
      {from:'sparsemax-projection',to:'adaptive-entmax-head',relation:'改良',explanation:'Sparsemaxをα＝2の特別な場合に含むentmaxを用い、後続の翻訳研究ではαに対する微分を導出し、Headごとに分布の形を学習した。αを共有しても、各Queryで残るKeyの数は異なり得る。',evidence:'https://aclanthology.org/D19-1223.pdf'},
    ],
  },
  {
    slug: 'signal-scale', domain: 'foundations', title: '信号の尺度を、初期化と実行時のどこで調整するか',
    question: '重みを一度だけ決める場合と、現在のTokenの統計を使う場合で、何のばらつきを扱うか。',
    edges: [
      {from:'glorot-initialization',to:'rectifier-initialization',relation:'改良',explanation:'幅に応じた初期重みの分散を選ぶ導出に、負側の入力に掛かる倍率を入れる。ReLUの後には平均が0でなくなるため二乗平均を追う。',evidence:'https://arxiv.org/pdf/1502.01852'},
      {from:'glorot-initialization',to:'jacobian-direction-spectrum',relation:'比較',explanation:'分散をそろえて信号の典型的な大きさを保つ条件と、ヤコビアンの特異値がどれだけ散らばるかを比較する。平均二乗が1でも、異なる二方向を拡大・縮小する余地がある。',evidence:'https://arxiv.org/pdf/1711.04735'},
      {from:'glorot-initialization',to:'layernorm',relation:'比較',explanation:'初期化は層に入る本数と出る本数から重みを一度生成する。LayerNormは学習・推論の各forwardで、その例の特徴にわたる平均と分散を使う。適用時点が異なるので同じモデルに組み合わせられる。',evidence:'https://arxiv.org/pdf/1607.06450v1'},
    ],
  },
  {
    slug: 'long-history', domain: 'position', title: '区間をまたぐ記憶と、過去を選ぶ仕組み',
    question: '一つ前の区間の情報をどこに残すか。Queryが初めて決まった後でも、昔の一位置を取り出せるか。',
    edges: [
      {from:'arch-compressive-transformer',to:'arch-s4',relation:'比較',explanation:'圧縮した過去区間をAttentionの照合候補に残す場合と、現在の有限幅の状態へ順に混ぜる場合を比べる。S4の状態には別々の入力の寄与が重なり、あとから個別位置を指定して読み出すためのアドレスは保存しない。',evidence:'https://arxiv.org/pdf/2111.00396v3'},
      {from:'hippo-online-history',to:'arch-s4',relation:'改良',explanation:'HiPPOは伸びていく履歴を多項式に射影して状態に収める。S4はその行列の構造を利用して、訓練時には長い畳み込みフィルタを効率よく作り、生成時には状態を順に更新する。',evidence:'https://arxiv.org/pdf/2111.00396v3'},
      {from:'arch-s4',to:'diagonal-state-initialization',relation:'改良',explanation:'S4は対角部分と低ランク補正を組み合わせる。S4DはDSSの観察を受け、対角の各モードの減衰と振動をどう初期化すると長いフィルタを表せるかを検討した。有限次元で任意の補正を外せるという主張ではない。',evidence:'https://proceedings.neurips.cc/paper_files/paper/2022/file/e9a32fade47b906de908431991440f7c-Paper-Conference.pdf'},
      {from:'arch-s4',to:'mamba',relation:'改良',explanation:'固定した状態遷移を時間方向に展開できるS4から、入力ごとに書き込み・読み出し・時間刻みを選ぶ選択的SSMへ。Mambaでは同じ距離にある過去でも、途中の入力に応じて残る量が変わる。',evidence:'https://arxiv.org/html/2312.00752v2'},
      {from:'arch-transformer-xl',to:'arch-compressive-transformer',relation:'改良',explanation:'Transformer-XLの区間再帰は過去区間の隠れ状態を次の区間から参照する。Compressive Transformerでは、直近の記憶から押し出された状態を圧縮記憶に移し、さらに古い区間にも限られた枠を割く。',evidence:'https://arxiv.org/abs/1911.05507'},
      {from:'arch-compressive-transformer',to:'memorizing-transformers',relation:'比較',explanation:'古い状態を要約する場合、圧縮後に元の二つの値を分離できないことがある。外部メモリに個別K/Vを残す方法では、今回の近傍候補から漏れた位置は次回の別のQueryで返る可能性がある。保存量と検索時間を別々に比べる。',evidence:'https://arxiv.org/pdf/2203.08913v1'},
      {from:'memorizing-transformers',to:'moba-block-routing',relation:'比較',explanation:'外部メモリの近傍検索では個々のKeyが候補となる。MoBAは入力列をブロックへ分けて遠方ブロックを選び、選んだ内部の位置には個々のAttentionスコアを計算する。どちらも内容に応じて参照先を選ぶが、索引と候補の粒度が違う。',evidence:'https://arxiv.org/pdf/2502.13189v1'},
    ],
  },
  {
    slug:'retrieval-inputs',domain:'external',title:'検索の成否は質問表現と文書のどちらで変わるか',
    question:'文書を登録する時点と質問が届いた時点を分け、どこでTokenをまとめ、どこで照合しているかをたどる。',
    edges:[
      {from:'eval-dpr',to:'eval-colbert',relation:'比較',explanation:'文書ごとに一つのベクトルを保存する場合と、各文書Tokenのベクトルを保存する場合を比較する。後者は文書索引が大きくなる一方、各質問Tokenの最良の照合先を最後まで残せる。',evidence:'https://arxiv.org/pdf/2004.12832v2'},
      {from:'eval-contriever',to:'hypothetical-document-retrieval',relation:'併用',explanation:'HyDEは仮文書を生成してから、Contrieverのような対照学習済みの文書Encoderで検索キーを作る。学習時に正例を作る仕組みと、検索時に仮文書を作る仕組みを組み合わせられる。',evidence:'https://aclanthology.org/2023.acl-long.99.pdf'},
      {from:'eval-dpr',to:'eval-contriever',relation:'比較',explanation:'DPRとContrieverはともに別々に符号化して内積で照合できる。DPRの教師付きの質問・正例文書と、Contrieverの事前学習で同じ文章から作るビューでは、近づける対象が異なる。',evidence:'https://arxiv.org/abs/2112.09118'},
    ],
  },
  {
    slug:'sae-measurement',domain:'interpretability',title:'疎な辞書を作る研究と、その辞書を測る研究',
    question:'再構成が正確になったとき、少数の特徴で概念を読めるようになったか。評価値の差を測り直しても同じ判断ができるか。',
    edges:[
      {from:'toy-feature-superposition',to:'sae',relation:'比較',explanation:'人工モデルでは入力特徴が既知なので、3方向を2成分に詰めたときの干渉を正解と比較できる。学習済み言語モデルのSAEでは、元の特徴は与えられず、活性を再構成する辞書を推定してから各特徴の解釈や介入を検査する。',evidence:'https://transformer-circuits.pub/2022/toy_model/index.html'},
      {from:'sae',to:'jump-relu-sae',relation:'改良',explanation:'少数の辞書方向を足す構造を使い、Encoderでどの特徴を採るかを学習可能な境界で決める。採用した係数の大きさと、採用個数に掛ける罰則を区別する。',evidence:'https://arxiv.org/html/2407.14435v1'},
      {from:'jump-relu-sae',to:'unitd-struct-batchtopk-budget',relation:'比較',explanation:'JumpReLUは学習した境界を各latentに使う。BatchTopKはまずバッチ全体の採用枠を指定して、その場で複雑な入力へ多くの発火を渡せる。同じ平均発火数でも、どの入力で特徴が見落とされたかは別に測る。',evidence:'https://arxiv.org/abs/2412.06410'},
      {from:'jump-relu-sae',to:'sae-benchmark',relation:'比較',explanation:'前者は疎性を揃えた再構成と特徴の解釈を調べる。後者は異なる方式の辞書に対して、概念の読み出しや介入など用途ごとの評価を行う。ここでの線は教材を読み比べる経路を示す。',evidence:'https://proceedings.mlr.press/v267/karvonen25a.html'},
      {from:'sae-benchmark',to:'sae-evaluation-reliability',relation:'引用',explanation:'後続研究はSAEBenchの指標を直接対象に、同じ辞書を測り直す揺れ、正解方向を持つ人工辞書での相関、訓練中の識別力を調べた。条件ごとの制約を確認する監査であり、全評価項目を一括して否定する結果ではない。',evidence:'https://arxiv.org/html/2605.18229v1'},
    ],
  },
  {
    slug:'image-text-embeddings',domain:'multimodal',title:'画像と文の照合から、画像内の位置を表す特徴へ',
    question:'一枚の画像に説明文を対応付ける損失は、複数の画像や文をどこで比較するのか。細部の位置を読みたいとき、他に何を学ぶか。',
    edges:[
      {from:'a33eval-clip',to:'a33eval-siglip',relation:'代替',explanation:'CLIPでは画像と文の類似度行列を作り、正しい組の得点を同じ行・列の候補と比べる。SigLIPでは各ペアが対応するかをシグモイド損失で判定する。別の負例を足しても、先にあったペアの確率に共有のSoftmax分母は入らない。',evidence:'https://openaccess.thecvf.com/content/ICCV2023/papers/Zhai_Sigmoid_Loss_for_Language_Image_Pre-Training_ICCV_2023_paper.pdf'},
      {from:'a33eval-siglip',to:'a33eval-siglip2',relation:'改良',explanation:'画像全体と文全体を照合する学習に、局所の特徴も使う目的を加える。文と画像が合うと判定できることと、「図の右上にある物体はどれか」を答えられることを別々に評価する。可変解像度に対応するのはNaFlex版なので、使うチェックポイントも確認する。',evidence:'https://arxiv.org/html/2502.14786v1'},
    ],
  },
  {
    slug:'data-selection',domain:'data',title:'Webデータ選別で、選んだ規則をどこまで使い回せるか',
    question:'教師に選別を学ぶ方法と個々の処理を比較する方法を整理し、言語や学習規模を変えたときの検査へ進む。',
    edges:[
      {from:'eval-dclm',to:'eval-fineweb',relation:'比較',explanation:'DCLMは学習データの候補作成法をモデル訓練と評価で比べ、分類器を使った選別などを調べる。FineWebはクロールの清掃・重複除去・フィルターを順に調べる。同じデータ量でも、評価タスクやモデルを揃えて初めて規則の効果を比較できる。',evidence:'https://arxiv.org/abs/2406.17557'},
      {from:'eval-fineweb',to:'a33eval-fineweb2',relation:'改良',explanation:'英語向けの処理を多言語へ拡張すると、同じ言語識別の閾値が各言語で同じ割合・質の文書を残すとは限らない。FineWeb2では言語ごとのスコア分布を調べる。処理対象の言語数と、下流評価が可能だった言語数を区別する。',evidence:'https://arxiv.org/html/2506.20920v1'},
      {from:'eval-dclm',to:'a33eval-datadecide',relation:'比較',explanation:'小さいモデルでの順位を、大規模訓練に使う候補選びへ転用できるかという別の問いを立てる。DataDecideは候補ペアの勝者を目標規模でも正しく選べた割合を測る。これは個々のベンチマークの正答率ではない。',evidence:'https://proceedings.mlr.press/v267/magnusson25a.html'},
    ],
  },
  {
    slug:'retrieval-generation', domain:'external', title:'検索した文書はどこで回答に合流するか',
    question:'検索を同じ上位2文書に固定しても、生成器が証拠を結合する位置は変わる。',
    edges:[
      {from:'eval-dpr',to:'rag',relation:'併用',explanation:'質問と文書を別々にベクトル化し内積で候補を選ぶDPRを、RAGでは生成器の手前に置く。文書ごとの回答確率に検索器の確率を掛けて足せば、正解文書IDがなくても回答の尤度から質問側を学習できる。',evidence:'https://arxiv.org/pdf/2005.11401v4'},
      {from:'rag',to:'eval-fid',relation:'比較',explanation:'RAGの系列単位版では文書Aを読んだ生成確率と文書Bを読んだ生成確率を最後に混ぜる。FiDではAとBを個別にEncoderへ通し、Decoderが二つの記憶をまたいで語を選ぶ。前者での確率の重みと後者でのAttentionの重みは別の量。',evidence:'https://arxiv.org/pdf/2007.01282v2'},
      {from:'eval-fid',to:'eval-atlas',relation:'改良',explanation:'AtlasのReaderは文書を別々に符号化するFiD型。検索器にも学習信号を与え、少数の回答例を使うときと学習前に大規模に準備するときの両方で検索と生成を合わせる。知識を変えたいときには、重みと索引を別々に更新・評価できる。',evidence:'https://arxiv.org/pdf/2208.03299v3'},
    ],
  },
  {
    slug:'preference-pairs',domain:'posttraining',title:'選好ペアを学ぶとき、何を基準に勝ち負けを測るか',
    question:'同じ質問に対する二つの回答から学ぶとき、参照モデル、回答の長さ、教師あり損失の役割を分ける。',
    edges:[
      {from:'dpo',to:'train-simpo',relation:'比較',explanation:'DPOは選んだ回答と退けた回答について、方策と参照方策の対数確率比を比較する。SimPOは参照方策を使わず、各回答のToken平均対数確率と目標マージンを使う。長さが異なる回答ペアでは、総和と平均の違いも選好スコアへ入る。',evidence:'https://arxiv.org/pdf/2405.14734v3'},
      {from:'dpo',to:'train-orpo',relation:'代替',explanation:'ORPOは選好ペアを使う別の学習目的として、望ましい回答への教師あり損失と、選好回答と非選好回答のオッズ比を大きくする項を合わせる。参照モデルの推論を省ける一方、教師ありの重みとペアの品質が効く。',evidence:'https://arxiv.org/pdf/2403.07691v2'},
    ],
  },
  {
    slug:'expert-routing',domain:'moe',title:'MoEで仕事を割り当てる側を変える',
    question:'各Tokenが好きな専門家を選ぶと、一つの専門家に仕事が集中する。逆に各専門家がTokenを選ぶとどうなるか。',
    edges:[
      {from:'arch-mixture-of-experts',to:'switch',relation:'改良',explanation:'少数の専門家へ振り分ける仕組みを引き継ぎ、SwitchはTokenあたり1専門家へのルーティングを採用する。複数専門家の出力を集める費用を抑えながら、容量超過と負荷の偏りを扱う必要がある。',evidence:'https://arxiv.org/pdf/2101.03961v3'},
      {from:'switch',to:'arch-expert-choice',relation:'比較',explanation:'4個のTokenが同じ専門家を選ぶ場合、Token側でtop-1を取っても負荷は均等にならない。Expert Choiceでは専門家ごとに受け入れるToken数を決めて選ぶ。専門家の仕事量は揃う一方、1個のTokenが選ばれる回数は揃わない。',evidence:'https://arxiv.org/pdf/2202.09368v2'},
      {from:'switch',to:'unitc-struct-base-balanced',relation:'比較',explanation:'Tokenごとに上位1人を選ぶと混雑が生じる。BASEでは訓練時に各Expertの定員と各Tokenの行き先を同時に満たす割当として解く。個別に最高点へ送る場合と比べ、一つのTokenを第二候補へ回す選択が全体で有利になる。',evidence:'https://arxiv.org/abs/2103.16716'},
      {from:'unitc-struct-base-balanced',to:'unitc-struct-bias-balancing',relation:'比較',explanation:'全体の割当制約をその場で満たす操作と、過去の偏りから次の選択スコアに補正を加える操作を比較する。後者が目指す均衡は各小バッチで必ず同人数になる条件とは異なる。',evidence:'https://arxiv.org/abs/2408.15664'},
    ],
  },
  {
    slug:'outliers-in-quantization',domain:'compression',title:'量子化で守るべき外れ値はどこにあるか',
    question:'活性の大きな次元と、量子化したときの損失が大きな重み成分は、同じものだろうか。',
    edges:[
      {from:'train-llm-int8',to:'train-awq',relation:'比較',explanation:'LLM.int8()は大きな活性が現れる次元を分け、その部分の行列積を高い精度で計算する。AWQは較正入力の活性から重要なチャネルを見つけ、重みをスケーリングして低ビットの重み量子化誤差を調整する。同じ「活性を見る」でも演算を分ける場所が異なる。',evidence:'https://arxiv.org/pdf/2306.00978v6'},
      {from:'gptq',to:'train-spqr',relation:'比較',explanation:'GPTQでは順に重みを丸め、残りの重みを調整して層出力の誤差を補う。SpQRは大部分を低ビットで保存し、とくに誤差の大きな少数の重みを別に高精度で保存する。平均ビット数には例外の値と位置を記録する費用も入る。',evidence:'https://arxiv.org/pdf/2306.03078v1'},
    ],
  },
  {
    slug: 'attention-kernels', domain: 'systems', title: 'FlashAttentionの研究系譜',
    question: '同じAttentionを計算するとき、GPUメモリの往復、仕事の分け方、転送の待ち時間のどこを改善したのか。',
    edges: [
      { from: 'flash', to: 'arch-flashattention2', relation: '改良', explanation: '初代はスコア行列を小さなタイルに分け、行全体を外部メモリに保存する往復を減らした。第2世代はこの計算を引き継ぎ、1つのHeadでも複数のスレッドブロックに仕事を配り、ワープ間の共有メモリ通信を減らした。', evidence: 'https://arxiv.org/abs/2307.08691v1' },
      { from: 'arch-flashattention2', to: 'arch-flashattention3', relation: '改良', explanation: '第3世代はHopperの非同期転送とTensor Coreを使い、あるタイルを計算する時間に次のタイルを運ぶ。低精度用の工夫も提案した。A100での第2世代とH100での第3世代の値は、同一条件の世代間比較には使えない。', evidence: 'https://arxiv.org/abs/2407.08608v2' },
    ],
  },
  {
    slug:'quantized-adapters', domain:'compression', title:'量子化と低ランク適応の関係',
    question:'基盤重みを格納する精度と、追加する低ランク行列の初期値は、それぞれ何を変えるのか。',
    edges:[
      { from:'lora-update', to:'qlora', relation:'併用', explanation:'LoRAは学習対象を低ランクの差分に絞る。QLoRAは基盤重みを4ビットで保持し、演算時に復元した基盤を通じて勾配をアダプターへ流す。基盤重みの保存量と、学習する値の数という二つの軸を組み合わせている。', evidence:'https://arxiv.org/abs/2305.14314v1' },
      { from:'lora-update', to:'train-loftq', relation:'改良', explanation:'元の重みをW、量子化重みをQとすると、差分をゼロから始めると最初の誤差はW−Q。LoftQは量子化と低ランク初期化を一緒に選び、微調整を始める前にその誤差を小さくする。', evidence:'https://arxiv.org/abs/2310.08659v4' },
      { from:'qlora', to:'train-loftq', relation:'比較', explanation:'二つの教材を「学習開始直前の実効重み」で比較できる。たとえば1成分だけW=1.2、Q=1.0なら、初期差分0で誤差は0.2、差分0.15なら0.05。行列全体では、指定rankの範囲でどの誤差を残すかが問題になる。', evidence:'https://arxiv.org/abs/2310.08659v4' },
    ],
  },
];
