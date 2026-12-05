import type { ResearchMap } from './research-atlas';

export const structureAtlas: ResearchMap[] = [
  {
    slug: 'mlp-gates-and-sparse-execution', domain: 'mlp',
    title: 'MLPのゲートを変える研究と、発火しない成分を省く研究',
    question: 'ゼロは活性関数の定義で生じたか、推論時にしきい値で作ったか。その後に省ける重みはどれか。',
    edges: [
      { from: 'unitb-struct-gated-conv', to: 'swiglu', relation: '改良',
        explanation: 'GLUの内容とゲートの積をTransformerの位置ごとのFFNへ取り入れ、ゲート側の活性関数をSwishなどに置き換えて比較する。元の因果畳み込みによる隣接語の混合は、位置ごとのFFN自体には入らない。', evidence: 'https://arxiv.org/pdf/2002.05202' },
      { from: 'swiglu', to: 'unitb-struct-relu-strikes-back', relation: '比較',
        explanation: '滑らかなSiLUを用いたゲートでは、負側も一般に非零。ReLUへ置換し再調整したモデルでは、負側が厳密な0になり、続く投影の重み列を省く余地ができる。', evidence: 'https://arxiv.org/pdf/2310.04564' },
      { from: 'unitb-struct-relu-strikes-back', to: 'unitb-struct-teal', relation: '代替',
        explanation: '小さい値の処理を省く目的に対し、TEALはReLUへの置換と継続事前学習をせず、学習済みモデルの小さい非零活性をしきい値で省略する。元モデルに対する近似誤差を区別する。', evidence: 'https://arxiv.org/pdf/2408.14690' },
    ],
  },
  {
    slug: 'residual-branch-control', domain: 'normalization',
    title: '残差が合流する場所と、枝を開く条件',
    question: '更新を抑えるのは初期値か、訓練時刻か、各Tokenの特徴尺度か。何が恒等経路を通るかを追う。',
    edges: [
      { from: 'unitb-struct-preln-postln', to: 'unitb-struct-periln', relation: '比較',
        explanation: 'Pre-LNでは枝へ入る特徴を正規化する。Peri-LNはさらに枝の出口にもNormを置く。どちらも素通しのxにNormを掛けてから加算するわけではない。', evidence: 'https://proceedings.mlr.press/v267/kim25u.html' },
      { from: 'unitb-struct-preln-postln', to: 'unitb-struct-deepnorm', relation: '比較',
        explanation: 'Post-LNでは足した後の全体に正規化が掛かる。DeepNormはその配置のまま、合流前の素通し倍率と枝の重み初期化を深さに合わせて変える。', evidence: 'https://arxiv.org/pdf/2203.00555' },
      { from: 'unitb-struct-deepnorm', to: 'unitb-struct-branchnorm', relation: '改良',
        explanation: 'BranchNorm原論文はDeepNormの固定倍率による安定化を出発点に、学習後半の枝の利用も検討する。枝を時間とともに強め、規定段階後は通常のPost-LNへ戻す。', evidence: 'https://aclanthology.org/2024.findings-acl.695/' },
    ],
  },
  {
    slug: 'position-extrapolation',
    domain: 'position',
    title: '訓練より長い列で、位置を表すどの値を変えるか',
    question: '遠い二つのTokenを照合するとき、回転の角度、内積への寄与の大きさ、スコアに足すバイアスのどこが変わるか。',
    edges: [
      {
        from: 'arch-roformer', to: 'xpos-length-extrapolation', relation: '改良',
        explanation: 'RoFormerではQ・Kの回転が内積に位置差を伝える。xPosは回転を残し、QueryとKeyに逆向きの倍率を掛ける。ある成分対で、1位置あたりの減衰倍率をaとする。Query位置からKey位置を引いた距離が3なら、二つの倍率の積はa³となり、たとえばa＝0.8で寄与の振幅は0.512倍になる。LEXの推論時にはブロックマスクの効果も加わる。',
        evidence: 'https://aclanthology.org/2023.acl-long.816.pdf',
      },
      {
        from: 'arch-roformer', to: 'longrope2-mixed-window', relation: '改良',
        explanation: 'LongRoPE2が既存のRoPEモデルで操作するのは、成分対ごとの回転周波数。遠くの情報を取り出すTokenのPPLで係数を探索し、長文では新しい位置設定、短文では元の設定を使って同じ重みを追加学習する。xPosで振幅を変える場合と、同じ距離の見え方を比較できる。',
        evidence: 'https://arxiv.org/html/2502.20082v1',
      },
      {from:'arch-roformer',to:'unitd-struct-rove-value-rotation',relation:'改良',explanation:'RoPEの相対回転を照合のQ/KからValueを運ぶ経路にも拡張する。Key位置でValueを回してからQuery位置で逆回転すると、受け取る方向にも相対距離が入る。',evidence:'https://arxiv.org/abs/2606.11275'},
      {
        from: 'alibi', to: 'fire-relative-bias', relation: '比較',
        explanation: 'どちらもSoftmaxの直前のスコアに距離由来の値を足す。ALiBiはHeadごとの傾きで距離を点数に変える。FIREは距離を対数変換し、Query位置に応じて正規化した座標から学習関数が点数を出す。FIRE原論文は両者をSCROLLSで比較した。',
        evidence: 'https://proceedings.iclr.cc/paper_files/paper/2024/file/2f55a8b7b1c2c6312eb86557bb9a2bd5-Paper-Conference.pdf',
      },
      {
        from: 'xpos-length-extrapolation', to: 'fire-relative-bias', relation: '比較',
        explanation: 'この地図では、距離が同じ二組を文書中で後ろへずらして考える。内容も同じならxPosの成分対の倍率は位置差だけで決まる。FIREは正規化の分母がQuery位置と閾値に依存し、同じ距離でも関数へ渡る座標が変わり得る。',
        evidence: 'https://arxiv.org/abs/2310.04418',
      },
    ],
  },
  {
    slug: 'sparse-attention-patterns',
    domain: 'attention',
    title: '疎な参照行列のどのマスを開けるか',
    question: '1行のQueryについて、位置から決まる候補、内容に応じて選ぶ候補、選択外の寄与を追う。',
    edges: [
      {
        from: 'arch-longformer', to: 'arch-bigbird', relation: '比較',
        explanation: '局所窓とGlobal位置を使うLongformerに対し、BigBirdではランダムな遠方への辺も設ける。選ばれた遠方の位置からは1層で情報が届く。別の位置からGlobal経由で届く場合は、Global位置が集めてから次の層が読む。BigBird原論文はLongformerを比較対象にも含めた。',
        evidence: 'https://arxiv.org/pdf/2007.14062v2',
      },
      {
        from: 'arch-bigbird', to: 'moba-block-routing', relation: '比較',
        explanation: 'BigBirdの図では、設計した接続により参照できるマスが決まり、その中で内容に応じたAttention重みが決まる。MoBAは候補を選ぶ段階にもQueryと平均Keyの照合を使い、選んだ過去ブロックのTokenを個別に採点する。Encoderの双方向の図と、Decoderの未来を隠した候補を区別して読む。',
        evidence: 'https://arxiv.org/pdf/2502.13189v1',
      },
      {
        from: 'moba-block-routing', to: 'spla-residual-attention', relation: '引用',
        explanation: 'SPLAは関連研究で、元のAttention統計から候補を近似する手法の一つとしてMoBAを挙げる。SPLAで選ばれなかったブロックは線形近似の残差経路へ入る。ある位置が疎なSoftmaxの候補から外れたとき、最終出力へ至る別の経路があるかを比べられる。',
        evidence: 'https://arxiv.org/html/2601.22379v1',
      },
      {
        from: 'moba-block-routing', to: 'unitb-struct-xattention', relation: '比較',
        explanation: '同じブロックの一角だけに大きいスコアがあるとき、MoBAの平均Keyでは他のKeyに薄められることがある。XAttentionは逆対角に取った点で重要度を推定するので、大きい一点が探査位置に含まれるかが効く。比較するのは候補を選ぶ観測法で、両論文を同条件の速度競争として扱うものではない。',
        evidence: 'https://arxiv.org/pdf/2503.16428v1',
      },
    ],
  },
  {
    slug: 'reference-path-attribution',
    domain: 'interpretability',
    title: '基準となる文から、語・層・反復の影響を帰属する',
    question: '一つの直線を全語で共有するか、近傍を通るか、一語だけを動かすか。',
    edges: [
      {from:'unitc-struct-integrated-gradients',to:'unitc-struct-discrete-ig-path',relation:'改良',explanation:'IGの直線が実在する単語のEmbeddingから遠いことに着目し、DIGは近傍語を使う単調な非直線経路を作る。各移動区間の幅を勾配に掛ける。',evidence:'https://arxiv.org/abs/2108.13654'},
      {from:'unitc-struct-integrated-gradients',to:'unitc-struct-sequential-ig-token',relation:'改良',explanation:'SIGでは対象語だけが異なる基準文を作って積分し、それ以外の語は実際の文脈に保つ。各語ごとに基準が違うので、全語を空にした基準との差への加算分解とは意味が異なる。',evidence:'https://arxiv.org/abs/2305.15853'},
      {from:'unitc-struct-integrated-gradients',to:'unitc-struct-diffusion-layer-ig',relation:'改良',explanation:'DLIGは拡散モデルの出力候補のcommitmentを選んだ層・denoising stepで定め、promptに帰属させる。図の一つのセルを高くした語と、介入でそのセルを消した実験の違いも調べる。',evidence:'https://arxiv.org/abs/2610.01177'},
    ],
  },
  {
    slug: 'in-context-algorithm-tests',
    domain: 'interpretability',
    title: '文中の予測規則を学んだとき、どこまで算法を同定できるか',
    question: '固定した重みで例から推定するモデルについて、表現可能性・予測の一致・条件変更を切り分ける。',
    edges: [
      {from:'unitc-struct-icl-function-classes',to:'unitc-struct-icl-algorithm-probes',relation:'引用',explanation:'単純な関数族で未見の規則を推定させる設定を参照し、特定の推定法の構成・学習後の予測・活性から復号できる係数を別に調べた。',evidence:'https://arxiv.org/abs/2211.15661'},
      {from:'unitc-struct-forward-gradient-step',to:'unitc-struct-icl-algorithm-probes',relation:'比較',explanation:'線形Attentionの一歩と勾配更新を一致させる構成と、深さやノイズでGD・ridge・最小二乗との振る舞いの近さが変わる実験を比較する。構成が存在することだけでは訓練で採用された規則は決まらない。',evidence:'https://arxiv.org/abs/2212.07677'},
      {from:'unitc-struct-icl-algorithm-probes',to:'unitc-struct-ols-shift-test',relation:'比較',explanation:'訓練分布に似た例での予測の一致を、異なる分布のpromptでもう一度試す。分布外でOLSと違えば、そのモデルが普遍的なOLSを実行するという解釈は弱まる。Transformerでの表現可能性の反証とは異なる。',evidence:'https://arxiv.org/abs/2507.09440'},
    ],
  },
  {
    slug: 'attention-transfer-targets',
    domain: 'attention',
    title: 'Softmaxのモデルを、履歴を集計する構造へ移す',
    question: 'どの情報をTeacherから受け取り、どの層に個別の注意を残すか。',
    edges: [
      {from:'unitc-struct-hedgehog-features',to:'unitc-struct-lolcats-transfer',relation:'引用',explanation:'Hedgehogのような学習する特徴写像を用いる変換研究を参照し、LoLCATsは注意出力を局所MSEで合わせた後にLoRAで全体を調整する。位置の重みとValueを通った出力の違いを確認する。',evidence:'https://arxiv.org/abs/2410.10254'},
      {from:'unitc-struct-mohawk-mixing',to:'unitc-struct-lolcats-transfer',relation:'比較',explanation:'MOHAWKはSSMへ混合行列・隠れ状態・全体予測の順に転移する。LoLCATsの局所注意出力はValueの張る方向で元の混合を検査するため、Valueが同じ二位置では重みの違いが見えない。',evidence:'https://arxiv.org/abs/2408.10189'},
      {from:'unitc-struct-lolcats-transfer',to:'unitc-struct-diffusion-block-linear',relation:'引用',explanation:'ブロック拡散モデルの変換はLoLCATsの局所合わせと全体調整の手順を参照し、活動中の未確定ブロックには正確な注意を残し、以前の確定ブロックを線形な集約で読む。',evidence:'https://arxiv.org/abs/2608.06628'},
    ],
  },
  {
    slug: 'audio-language-interfaces',
    domain: 'multimodal',
    title: '音声の特徴から言語の応答へ、音響コードから次の音へ',
    question: '同じ録音の文字、話し方、背景音のうち、後段に残る条件は何か。',
    edges: [
      {from:'unitc-struct-whisper-seq2seq',to:'unitc-struct-salmonn-audio-prefix',relation:'併用',explanation:'SALMONNはWhisperの発話特徴とBEATsの一般音の特徴を同じ窓でまとめ、文字起こしだけを経由せず言語モデルへ渡す。Encoderの再利用と、元のWhisper Decoderをそのまま最終回答にする処理を区別する。',evidence:'https://arxiv.org/abs/2310.13289'},
      {from:'unitc-struct-blsp-behavior',to:'unitc-struct-salmonn-audio-prefix',relation:'比較',explanation:'BLSPは文字からLLMに生成させた続きに音声条件の振る舞いを合わせる。SALMONNは環境音の特徴も窓Queryでまとめ、テキストの指示に応じた応答を調整する。どちらも単なる音声Tokenの転記を目的としない。',evidence:'https://arxiv.org/abs/2309.00916'},
      {from:'unitc-struct-audiolm-hierarchy',to:'unitc-struct-moshi-streams',relation:'比較',explanation:'AudioLMは音の長期構造と音響詳細を分けて録音の続きを作る。Moshiはそれに加え話者ごとの並行ストリームとフレーム内の深さを扱い、相づちや同時発話を表現できる。',evidence:'https://arxiv.org/abs/2410.00037'},
    ],
  },
  {
    slug: 'visual-patch-teachers',
    domain: 'multimodal',
    title: '画像パッチに与える教師が、画素・コード・局所関係へ分かれる',
    question: '一つの隠れ領域にどんな正解を与え、画像全体と異なるどの情報を保つか。',
    edges: [
      {from:'unitc-struct-mae-visible-patches',to:'unitc-struct-beit-visual-tokens',relation:'比較',explanation:'どちらも隠れた位置を予測するが、MAEは画素の回帰、BEiTは画像Tokenizerが返したコードIDの分類を使う。画像が同じでも予測Headの出力次元とLossの正解が違う。',evidence:'https://arxiv.org/abs/2111.06377'},
      {from:'unitc-struct-beit-visual-tokens',to:'unitc-struct-ibot-patch-teacher',relation:'比較',explanation:'BEiTの固定コードと、iBOTが更新しながら使うTeacher分布を比べる。後者は画像全体の別ビュー間の自己蒸留と、パッチ単位の同じ位置での蒸留を両方含む。',evidence:'https://arxiv.org/abs/2111.07832'},
      {from:'unitc-struct-ibot-patch-teacher',to:'unitc-struct-dino-v2-features',relation:'併用',explanation:'DINOv2はiBOT型のパッチ単位の目的と、DINOの画像全体の自己蒸留を組み合わせる。CLS出力1本と空間の各位置の特徴を異なる下流評価で読む。',evidence:'https://arxiv.org/abs/2304.07193'},
      {from:'unitc-struct-dino-v2-features',to:'unitc-struct-dino-v3-gram',relation:'改良',explanation:'DINOv3では長時間の学習で局所特徴の整合性が劣化する挙動を調べ、早期Teacherのパッチ間のGramを保つ項を加える。全局所特徴の値をそのまま固定する制約とは異なる。',evidence:'https://arxiv.org/abs/2508.10104'},
    ],
  },
  {
    slug: 'recurrent-gate-dependencies',
    domain: 'architectures',
    title: 'ゲートが前状態を待つ範囲と、学習時の並列化',
    question: '共有するセルの中で、全座標を待つ行列積、座標内の更新、入力だけから決まる係数を区別する。',
    edges: [
      {from:'unitc-struct-gru-lstm-study',to:'unitc-struct-minimal-gates',relation:'比較',explanation:'従来のGRUやLSTMでは前状態がゲートと候補を決める。minGRU/minLSTMでは、入力のみから係数を用意することで時刻ごとの一次変換を並列に合成できる。',evidence:'https://arxiv.org/abs/2410.01201'},
      {from:'unitc-struct-qrnn-pooling',to:'unitc-struct-sru-cell',relation:'比較',explanation:'いずれも入力に依存する重い演算をまとめられるが、QRNNの畳み込みゲートは入力系列から作れ、SRUのゲートには座標ごとの前状態が入る。各ゲートがいつ計算できるかを比べる。',evidence:'https://arxiv.org/abs/1709.02755'},
      {from:'unitc-struct-sru-cell',to:'unitc-struct-minimal-gates',relation:'比較',explanation:'SRUで前状態によってゲートが変化する場合、保持係数そのものを全時刻分先に確定できない。minGRUの入力依存のゲートなら、入力が全て既知の訓練時に区間の変換を先に構成できる。',evidence:'https://arxiv.org/abs/2410.01201'},
    ],
  },
  {
    slug: 'input-token-attribution',
    domain: 'interpretability',
    title: '注意行列から、元の入力語が予測したクラスへ届く過程を追う',
    question: '注意行列をたどるときに落ちる情報を、残差・正規化・ベクトルの方向から検査する。',
    edges: [
      {from:'unitb-struct-attention-flow',to:'unitb-struct-globenc',relation:'改良',explanation:'GlobEncは層別の結果を連結するrolloutを取り入れ、各辺の基礎に生の注意だけでなく正規化を含むEncoderの寄与量を使う。辺の作り方と層をまたぐ集約を分ける。',evidence:'https://aclanthology.org/2022.naacl-main.19/'},
      {from:'residual-norm-token-mixing',to:'unitb-struct-alti',relation:'引用',explanation:'残差と正規化を含むAttentionブロックを入力位置別のベクトルに分解する研究を参照し、ALTIは出力とのL1距離によってその方向も考慮する。',evidence:'https://aclanthology.org/2022.emnlp-main.595/'},
      {from:'unitb-struct-globenc',to:'unitb-struct-decompx',relation:'改良',explanation:'層ごとにスカラー化した行列を掛ける場合に対し、DecompXは入力位置別ベクトルを層を越えて伝播し、FFNと分類器を含める。正負を持つクラスごとの読み出しを区別できる。',evidence:'https://aclanthology.org/2023.acl-long.149/'},
    ],
  },
  {
    slug: 'context-head-functions',
    domain: 'interpretability',
    title: '反復列の続きを読むHeadから、文脈内の課題実行へ',
    question: '同じHeadを、反復参照・文脈を移した正答・提示順の再生という異なる指標で検査する。',
    edges: [
      {from:'unitb-struct-induction-heads',to:'unitb-struct-icl-head-ablation',relation:'比較',explanation:'反復列で直前が一致する位置の次を読む能力と、少数の例から未見入力にも正しく答える能力の両方を測る。二つの採点で重複するHeadを除去対象から分けると、共通の候補を通じた性能低下を見分けられる。',evidence:'https://arxiv.org/abs/2502.14010'},
      {from:'unitb-struct-function-vectors',to:'unitb-struct-icl-head-ablation',relation:'引用',explanation:'実演から切り出した特定のHead出力が課題の情報を運ぶという研究を取り上げ、学習が進む間のFVとinductionのスコアと、各候補を除去した正答率を比較した。早期の挙動と後の訓練にそれが因果的に必要かを区別する。',evidence:'https://arxiv.org/abs/2502.14010'},
      {from:'unitb-struct-induction-heads',to:'unitb-struct-temporal-recall-lag',relation:'引用',explanation:'反復参照スコアで選んだHeadを除去し、リスト中の語をもう一度提示したときに元の並びの次の項目への偏りが減るかを調べた。言語課題全般の精度と区別して、位置のずれごとに読む。',evidence:'https://arxiv.org/abs/2604.01094'},
    ],
  },
  {
    slug: 'ffn-knowledge-editing',
    domain: 'interpretability',
    title: 'FFNで記憶を読む操作から、書き換える操作へ',
    question: 'ニューロンに対応する重みを観察し、新しい値を書き、保ちたい方向へ波及するかを追う。',
    edges: [
      {from:'unitb-struct-ffn-key-value',to:'eval-rome',relation:'引用',explanation:'ROMEはFFNを連想記憶として見る研究を参照し、選んだ層で新しいキーと値の対応を作る。ある語に似た方向を読む操作から、その重みを実際に変更した後で言い換えにも結果が届くかを測る実験へ移る。',evidence:'https://arxiv.org/abs/2202.05262'},
      {from:'eval-rome',to:'unitb-struct-emmet',relation:'比較',explanation:'単一のキーへの等式を課すROMEと、複数キーの等式を同時に課すEMMETを比べる。二つのキーが同じなら、一つの決定的な線形層に異なる二つの値を書き込む等式は両立しない。',evidence:'https://arxiv.org/abs/2403.14236'},
      {from:'eval-memit',to:'unitb-struct-alphaedit',relation:'改良',explanation:'AlphaEditはMEMITを含む編集計算に保存キーの零空間への射影を組み込む。保存方向への更新を抑えたあとも、後続層を経る最終回答が保たれたかを別に測る。',evidence:'https://arxiv.org/abs/2410.02355'},
      {from:'eval-rome',to:'eval-memit',relation:'改良',explanation:'ROMEの単一編集から、MEMITは複数の要求をまとめ、複数層へ書き込みを配分する。まとめて直す件数と編集する層数を分けてたどる。',evidence:'https://arxiv.org/abs/2210.07229'},
    ],
  },
  {
    slug: 'circuit-discovery-testing',
    domain: 'interpretability',
    title: '回路を探索した後で、どの振る舞いが残ったかを測る',
    question: '人名を予測するHeadの観察から、辺ごとの介入とその近似、回路全体を動かす検査へ進む。',
    edges: [
      {
        from: 'eval-ioi', to: 'acdc-circuit-discovery', relation: '引用',
        explanation: 'IOIでは人名を予測する文型で活性や経路を置換し、GPT-2 smallのHeadの役割を調べた。ACDCはこの手作業の研究を参照し、課題と指標を与えたときに出力側から順に辺の置換を試す手順を自動化した。既知回路との照合と、未使用入力での予測保持は別々に検査する。',
        evidence: 'https://arxiv.org/pdf/2304.14997v3',
      },
      {
        from: 'acdc-circuit-discovery', to: 'eap-integrated-gradients', relation: '比較',
        explanation: 'ACDCではそれまで残した回路から次の辺を実際に置換し、性能差を測る。EAP-IGでは、対照入力と元入力のEmbeddingの中間点で計った勾配と上流の活性差から、辺の重要度を見積もる。前者は検査順、後者は勾配近似と採用する辺数の影響を受ける。',
        evidence: 'https://arxiv.org/html/2403.17806v2',
      },
      {
        from: 'eval-ioi', to: 'eap-integrated-gradients', relation: '引用',
        explanation: 'EAP-IGはIOIをGPT-2 smallでの6評価課題の一つに採用した。同じHeadが選ばれても、つながり方が違えば、回路の外を対照入力の値へ置換した後の人名Logit差は変わり得る。既知ノードとの重なりと、保持した予測性能を分ける理由がここにある。',
        evidence: 'https://arxiv.org/html/2403.17806v2',
      },
    ],
  },
];
