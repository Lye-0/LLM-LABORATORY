import type { AtlasNode, AtlasSection } from './index';
import { routeForSection } from './routes';

const hf = 'https://huggingface.co/docs/';
const peft = hf + 'peft/main/methods/overview';
const trl = hf + 'trl/index';
export const methodNodes: AtlasNode[] = [];
function n(
  id: string,
  title: string,
  input: string,
  output: string,
  meaning: string,
  detail: string,
  options: Partial<AtlasNode> = {},
) {
  methodNodes.push({
    id,
    title,
    code: '',
    input,
    output,
    meaning,
    detail,
    kind: 'process',
    evidence: '概念説明',
    ...options,
  });
  return id;
}
const ref = (title: string, url: string) => ({ title, url });
const go = (title: string, section: string, map = 'training') =>
  ref(title, `/maps/${routeForSection(section)?.slug ?? map}/#s-${section}`);

const goals = [
  n(
    'goal-observe',
    '内部の働きを調べる：観察・介入実験',
    '元のモデル・同じ比較入力',
    '内部値・変更による出力差',
    'Hookで観察し、Headの無効化や内部状態の差し替えで影響を比較する。',
    'Attentionの参照割合だけで因果を断定しません。比較条件を固定し、一時的な介入と恒久的な構造変更を区別します。',
    { links: [go('観察と介入の手順', 'interventions', 'modification')], lesson: 'attention-heads' },
  ),
  n(
    'goal-control',
    '学習せず出力を変える：設定・固定値の変更',
    '入力・生成設定・変更箇所',
    '変更した動作と出力',
    'Prompt・生成設定・固定scale・Weight編集を目的に合わせて選ぶ。',
    'Optimizerを使わない変更にも効果と副作用があります。RAGは外部の情報を入力へ加える方法で、Weightの学習とは別です。',
    {
      links: [
        go('変更方法と比較へ', 'modifications', 'modification'),
        ref('検索やツールをつなぐ', '/maps/ecosystem/'),
      ],
    },
  ),
  n(
    'goal-text',
    '文章から学ぶ：事前学習・継続学習・SFT',
    '文章、または質問と正解回答',
    '正解Tokenへ高い確率を与えるモデル',
    '新規モデルの事前学習、既存モデルの継続学習、回答を学ぶSFTを区別する。',
    '次Token予測を共有していても、出発点・データ・Lossを取る範囲が異なります。SFTでは回答部分だけにLossを取る設計もあります。',
    {
      links: [
        go('正解IDによる学習の入口', 'training-input'),
        ref('SFT公式資料', hf + 'trl/sft_trainer'),
      ],
      lesson: 'loss',
    },
  ),
  n(
    'goal-teacher',
    'Teacherへ近づける：出力・表現の一致',
    'TeacherのLogits・分布・中間表現',
    'Teacherを目標に学習したStudent',
    '今回の人工Teacher＋scale学習と、分布・内部表現を合わせる蒸留をたどる。',
    'TeacherとStudentは必ずしも別サイズではありません。今回の実験は、同じ基底モデルの固定scaleから作ったLogitsを目標にする教材例です。',
    {
      links: [
        go('今回のscale学習をたどる', 'teacher-scale'),
        go('ほかのTeacher学習へ', 'distillation'),
      ],
    },
  ),
  n(
    'goal-preference',
    '望む回答へ寄せる：好み・報酬による学習',
    '回答の優劣、または採点方法',
    '好みや報酬に沿って更新したモデル',
    '比較データを使うDPOと、回答を生成・採点する強化学習を分ける。',
    'SFTの後に行う例はありますが、全手法が必ず一列に並ぶ工程ではありません。採点の改善と未知の問題への改善も別に評価します。',
    {
      links: [
        go('DPOの手順', 'preference-routes'),
        go('報酬学習の手順', 'reward-training'),
        ref('TRL公式資料', trl),
      ],
    },
  ),
  n(
    'goal-structure',
    '計算を変える：部品・構造の改造',
    '対象Moduleと入出力の契約',
    '異なる計算をするモデル',
    '活性化・MLP・Norm・Attention・Layer・語彙を変更し、同じ入力で確かめる。',
    '置き換えただけでは新しい部品が目的の働きを獲得するとは限りません。形状や保存互換性を確認し、必要なら学習へ進みます。',
    { links: [go('構造変更の手順', 'structural-edits', 'modification')], lesson: 'model-editing' },
  ),
  n(
    'goal-efficient',
    '軽くする：量子化・枝刈り・蒸留',
    '品質基準・対象機器・モデル',
    '品質と費用を比較できる変更案',
    '数値表現を減らす、計算を削る、小さいStudentへ移す方法を比較する。',
    'Parameter数が減っても実行環境によって速度改善は変わります。メモリ・速度・品質を同じ条件で測ります。',
    { links: [go('軽量化の手順', 'compression', 'modification')] },
  ),
];

const starts = [
  n(
    'start-scratch',
    '新規初期化：構造から作る',
    'config・Tokenizer・乱数seed',
    '学習前のモデル',
    '構造と語彙を対応させ、初期重みから文章で学習する。',
    'from_configで構造を作るだけでは言語能力は得られません。データ・計算資源・検証を別に準備します。',
    {
      code: 'from_config(config)',
      links: [ref('小さなモデルを作る実行教材', '/learn/maps/training/small-model/')],
    },
  ),
  n(
    'start-pretrained',
    '学習済みモデル：既存の能力を出発点に',
    'revision・config・Weight・Tokenizer',
    '学習済みの基底モデル',
    '継続学習・SFT・Teacher実験などへ進む。',
    '配布モデルの構造とTokenizerの対応を保持します。どのParameterを更新するかは次の観点で選びます。',
    { code: 'from_pretrained(...)', links: [go('学習の準備へ', 'training-input')] },
  ),
  n(
    'start-modified',
    '改造済みモデル：変更した構成から',
    '変更したコード・構造・Weight',
    '改造状態を再現したモデル',
    '自作MLPや追加scaleを組み込んでから、学習対象を決める。',
    '追加した部品を読み込み時にも再構築できるか確認します。構造変更の後にOptimizerを作り、古いParameterを参照させないようにします。',
    { links: [go('今回の追加scaleへ', 'teacher-scale')] },
  ),
];
const updates = [
  n(
    'update-full',
    'Full fine-tuning：既存Weightを広く更新',
    '学習済みモデル・勾配を計算するLoss',
    '既存Parameter全体の更新',
    'モデルの既存Weightを学習対象にする。学習目標とは別の選択。',
    'Optimizer状態・勾配などのメモリも必要です。新規モデルの事前学習でも広い範囲のParameterを更新します。',
    { code: 'optimizer(model.parameters())', lesson: 'autograd' },
  ),
  n(
    'update-partial',
    'Partial fine-tuning：既存Weightの一部を更新',
    '凍結したモデル・選んだWeight',
    '選択部分だけの更新',
    'Layer・Linear・Norm・追加語彙の行など、更新する範囲を絞る。',
    'requires_gradはParameter単位です。行列の一部の行だけ更新する設計では勾配の制御だけでなく、weight decayやOptimizerの履歴による他行の変化も確認します。既存WeightはParameterを作り直しません。',
    { code: 'requires_grad_(True)', lesson: 'model-editing' },
  ),
  n(
    'update-scale',
    '追加scale：新しく加えた倍率を学習',
    '固定した基底Weight・新しいscale',
    'scaleだけの更新',
    '1個または複数のParameterを追加し、その実体をOptimizerへ渡す。',
    '今回のMLP出力scaleは量子化scaleとは用途が異なります。小さな学習実験であり、そのまま一般的なLoRAと同じ計算になるわけではありません。',
    {
      code: 'torch.nn.Parameter(...)',
      lesson: 'multiple-parameters',
      links: [go('Teacher＋scaleの実行経路', 'teacher-scale')],
    },
  ),
  n(
    'update-adapter',
    'LoRA・Adapter：追加する経路を学習',
    '固定した基底Weight・追加Module',
    '追加Parameterの更新',
    'LoRAの低ランク経路、Adapterの小さなModuleなどを学習する。',
    'LoRAは基本形ではWxに倍率付きBAxを加えます。対象Linear・rank・倍率・保存方法を選びます。SFTや蒸留などの学習目標と組み合わせられます。',
    { code: 'Wx + α/r · BAx', lesson: 'lora', links: [ref('PEFT手法の公式一覧', peft)] },
  ),
  n(
    'update-prompt',
    'Soft Prompt・Prefix：入力側の追加表現を学習',
    '凍結モデル・追加する連続値',
    '学習されたPrompt／Prefix',
    '通常の文章Promptの編集と、連続値Parameterの学習を区別する。',
    'Prompt Tuningは学習可能な入力Embeddingを足す方法、Prefix TuningはAttentionへ追加の表現を与える方法です。実装ごとの接続位置と保存形式を確認します。',
    { links: [ref('Soft Prompt公式解説', hf + 'peft/main/en/conceptual_guides/prompting')] },
  ),
];
const combinations = [
  n(
    'combo-scale',
    '今回：LogitsのMSE × 追加scale',
    '人工TeacherのLogits・scale初期値1',
    '元のWeightを固定したStudent',
    '学習目標はLogits、更新対象は追加scale。二つは別の観点。',
    '入力IDは必要ですが、目標となるToken IDは用意しません。今回の目標は最後の位置の語彙全体のLogitsです。',
    { links: [go('実験022のルートへ', 'teacher-scale')], lesson: 'multiple-parameters' },
  ),
  n(
    'combo-sft',
    'SFT × 一部Weight／LoRA',
    '質問・正解回答・選んだ学習対象',
    '回答を学習したモデル／adapter',
    '同じ正解Token IDのLossでも、更新対象は別々に選べる。',
    'SFTとLoRAは二者択一ではありません。前者は学習データと目標、後者は更新方法に関わります。',
    {
      links: [
        go('正解IDによる学習へ', 'training-input'),
        ref('SFT公式資料', hf + 'trl/sft_trainer'),
      ],
    },
  ),
  n(
    'combo-qlora',
    'QLoRA：量子化した基底 × LoRA',
    '低bitの基底Weight・LoRA',
    '学習したadapter',
    '基底を量子化して保持し、追加した低ランクParameterを学習する。',
    '学習後に量子化するPTQや、量子化誤差を考慮して学ぶQATと同一ではありません。学習目標は別に設定します。',
    { lesson: 'lora', links: [ref('QLoRA原論文', 'https://arxiv.org/abs/2305.14314')] },
  ),
];

const scale = [
  n(
    'scale-baseline',
    '比較の準備：元の状態を保持',
    'Qwen3・同じ入力・対象Layer',
    '元のMLP参照・勾配設定・基準出力',
    'Layer 20・27を選び、元のWeightを固定する前の設定を保存。',
    '元のMLP参照は重みのコピーではありません。今回の実験では元のWeightを更新しない条件を守ります。',
    { code: 'original_mlps / original_grad_flags', lesson: 'multiple-parameters' },
  ),
  n(
    'scale-teacher',
    '人工Teacher：固定scaleを取り付ける',
    '元のMLP・固定倍率20→0.7、27→0.5',
    'Teacherとして計算する構成',
    '両方の固定scaleを取り付けてから、目標の計算へ進む。',
    '別のTeacherモデルを同時にGPUへ置く必要はありません。元のMLP部品を共有し、Teacherの計算後にStudentへ差し替える教材です。',
    { code: 'ScaledMLP(original, scale=target)', lesson: 'scale-training' },
  ),
  n(
    'teacher-logits',
    '目標Logits：勾配なしで取得し保持',
    '同じ入力ID・Teacher構成',
    'target_logits [V]・勾配なし',
    '目標はToken IDではなく、末尾位置の全語彙スコア。',
    'no_gradの中でForwardし、logits[0,-1].float().clone()を保持します。Teacher側を更新するためのグラフは不要です。TeacherとStudentの語彙・位置・入力を合わせます。',
    {
      code: 'with torch.no_grad(): target_logits = ...',
      lesson: 'multiple-parameters',
      evidence: '実行教材あり・実モデルで検証済み',
    },
  ),
  n(
    'scale-student',
    'Student：独立した学習可能scaleを追加',
    '同じ元のMLP・初期値1.0',
    'Layerごとの別Parameter',
    '固定Teacherを外し、Studentのscaleをモデルへ取り付ける。',
    '同じ値1.0でも別のParameterです。元のWeightを先に凍結してからscaleを作ります。新しいnn.Parameterは標準でrequires_grad=Trueです。',
    { code: 'ScaledMLP(original, 1.0, learnable=True)', lesson: 'multiple-parameters' },
  ),
  n(
    'scale-optimizer',
    'Optimizerに学習対象のscaleを渡す',
    'StudentのForwardで使う各Layerのscale Parameter',
    '指定したscaleを更新するOptimizer',
    'SGDやAdamから更新則を選び、Studentに取り付けたscaleの実体を渡す。',
    '更新対象と更新則は別々に選びます。SGDにもAdamにも同じParameterリストを渡せます。学習率は各方式で調整します。実験022の条件はAdam、学習率0.01、Layer 20・27のscaleです。1個のscaleを学習する場合はリストの要素を1個にします。',
    {
      code: 'torch.optim.SGD(params, lr=lr) / torch.optim.Adam(params, lr=lr)',
      lesson: 'multiple-parameters',
      links: [ref('SGD・Adamと学習率を比較するコード', '/recipes/compare-optimizers/')],
    },
  ),
  n(
    'scale-forward',
    'Student Forward：現在のscaleで計算',
    '同じ入力ID・現在の両scale',
    'student_logits [V]・計算グラフ',
    'zero_grad後、no_gradの外で末尾Logitsを計算する。',
    'eval()は勾配を無効化しません。use_cache=Falseを使います。元のWeightが凍結でも、scaleへ勾配を返すために後続Layerの演算を通る経路は必要です。',
    { code: 'zero_grad → model(..., use_cache=False)', lesson: 'multiple-parameters' },
  ),
  n(
    'logit-mse',
    'MSE：二つのLogitsの数値を比較',
    'student_logits [V]・保持したtarget_logits [V]',
    'スカラーLoss・Studentへの計算グラフ',
    '同じ語彙・位置のスコア間の平均二乗誤差を取る。',
    'L=mean((z_student-z_teacher)²)。目標scale自体との差はLossへ渡しません。正解ID・Causal LM shift・Cross Entropyを必須工程として通すルートではありません。',
    { code: 'MSELoss()(student_logits, target_logits)', lesson: 'scale-training' },
  ),
  n(
    'scale-update',
    'Backwardと更新：各scaleへ別々の勾配',
    '一つのLoss・各scale・選んだOptimizer',
    '更新後の各scale',
    'backwardで各scaleの勾配を計算し、選んだOptimizerで更新する。次はzero_gradへ戻る。',
    '基本のSGD（momentumなし・weight decayなし）はscaleから学習率×勾配を引きます。Adamは勾配と二乗勾配の移動平均をParameterごとに保持して更新に使います。zero_gradはParameterのgradを消し、Optimizerの履歴は保持します。実験022ではAdamを使いました。',
    { code: 'loss.backward(); optimizer.step()', lesson: 'multiple-parameters' },
  ),
  n(
    'scale-evaluate',
    '再評価・復元：学習後の出力を確かめる',
    '更新後のscale・比較入力・元の参照',
    '更新後Loss・保存する値／元のモデル',
    '更新後にLossを計算し直す。両MLPと元の勾配設定をfinallyで復元。',
    '元のWeightは変わりません。取り外したStudentは辞書側に残ります。1文の末尾Logitsへの一致は、別の文章や回答全体の改善・scale値の一意な復元を保証しません。Loss/gradは更新前、表示scaleは更新後です。',
    {
      code: 'evaluate → save scale / finally restore',
      lesson: 'multiple-parameters',
      recipe: 'train-multiple-scales',
      evidence: '実行教材あり・実モデルで検証済み',
    },
  ),
];

const kd = [
  n(
    'kd-source',
    'Teacherの準備：出力の何を渡すか選ぶ',
    'Teacher・Student・共通の入力',
    'Logits／分布／中間表現／生成文',
    '同じ入力・語彙・位置や表現の対応を確認する。',
    'サイズの異なるモデルでは内部のshapeが異なります。語彙が異なる場合、Logitsをそのまま成分ごとに比較できません。Teacherは凍結し、目標を計算グラフから切り離します。',
    {
      links: [
        ref(
          'PyTorch蒸留教材',
          'https://docs.pytorch.org/tutorials/beginner/knowledge_distillation_tutorial.html',
        ),
      ],
    },
  ),
  n(
    'kd-distribution',
    '分布の蒸留：温度付き確率へ変換',
    '対応したTeacher・StudentのLogits、温度τ',
    'p_teacher・log p_student',
    'softmax(z_teacher/τ)、log_softmax(z_student/τ)で分布を作る。',
    'Teacherをno_gradで計算します。温度は分布の鋭さを変えます。Studentをdetachすると学習経路が切れます。',
    { code: 'softmax / log_softmax' },
  ),
  n(
    'kd-kl',
    'KL Loss：Teacher分布へ近づける',
    'Teacher確率・Studentの対数確率',
    '分布のずれを測るLoss',
    'KL(p_teacher || p_student)を、選んだ位置・語彙で集計する。',
    'PyTorchのKLDivLossではinputは通常Studentのlog確率、targetはTeacherの確率です。τ²の補正やreduction・maskを確認します。今回の生LogitsのMSEとは異なります。',
    { code: 'kl_div(log_p_student, p_teacher)' },
  ),
  n(
    'kd-features',
    '表現の蒸留：内部の値を対応付ける',
    'Teacher・Studentの選んだLayerの表現',
    'shape・位置をそろえた表現',
    '対応Layerや射影を決め、比較可能な成分をそろえる。',
    '学習可能な射影を追加するならOptimizerにも含めます。Teacherはdetachし、Student側のHook値は計算グラフを保持します。',
    { code: 'align(hidden_student, hidden_teacher)' },
  ),
  n(
    'kd-feature-loss',
    '表現Loss：MSEや方向の一致を測る',
    '対応付けた中間表現',
    '表現の差に基づくLoss',
    'どの成分・位置・層をどの尺度で近づけるかを決める。',
    'shapeが一致するだけで意味の対応は保証されません。MSE・cosineなどの尺度と、Tokenのmask・集計範囲を明示します。',
    { code: 'MSE / cosine loss' },
  ),
  n(
    'kd-text',
    '生成文の蒸留：Teacherの文章をデータへ',
    'Teacherが生成した回答・品質確認',
    '質問と正解回答のToken列',
    'Teacherの生Logitsを直接比較せず、生成文を正解IDとして学ぶ。',
    '生成文を点検・整形してSFTのデータへ渡します。出所がTeacherでも、目標がToken IDなら正解IDの学習ルートです。',
    { links: [go('正解ID・Cross Entropyへ', 'training-input')] },
  ),
  n(
    'kd-combine',
    'Lossを組み合わせる：重みと範囲を決める',
    'KL／表現Loss／必要なら正解IDのLoss',
    '重み付きのスカラーLoss',
    '目的に合うLossを選ぶ。すべてを使う必要はない。',
    '係数と尺度が異なるため一方が支配しないか確認します。TeacherとStudentの出力一致だけで、Studentの実用的な品質改善は断定しません。',
    { code: 'L = λ_kd L_kd + λ_task L_task' },
  ),
  n(
    'kd-update',
    'Studentを更新・評価する',
    'Loss・選んだ既存Weight／追加Parameter',
    '更新したStudent・独立した評価結果',
    '勾配をリセットし、Forward・Loss・Backward・stepを繰り返す。',
    'この図の分布・表現Lossを学習ループへ入れます。Teacherの出力は固定条件なら事前計算も可能です。検証データで品質・速度・メモリを比べ、Student構成とWeightを保存します。',
    { links: [go('Parameterの選び方', 'parameter-choices', 'methods')] },
  ),
];

const pref = [
  n(
    'dpo-data',
    'DPOの材料：同じ質問への優劣ペア',
    'Prompt・chosen・rejected',
    '対応した2回答のToken列とmask',
    'どちらの回答を好むかという比較データを用意する。',
    '両回答は同じPromptへ対応させます。回答部分の確率を数え、paddingやPrompt部分を誤って混ぜないようにします。',
    { links: [ref('DPO公式資料', hf + 'trl/dpo_trainer')] },
  ),
  n(
    'dpo-forward',
    'DPOの計算：回答列の確率を求める',
    '優劣ペア・学習モデル・固定参照モデル',
    '各回答のlog確率・参照との差',
    '標準DPOでは選好モデルと参照モデルの回答確率を比較する。',
    '正解IDから各Tokenのlog確率を集め、回答列へ集計します。参照モデルを更新しない設定にします。すべての派生方式が同じ参照構成とは限りません。',
    { code: 'log πθ(y|x) − log πref(y|x)' },
  ),
  n(
    'dpo-loss',
    'DPO Loss：好ましい回答を相対的に優先',
    'chosen・rejectedの参照比、係数β',
    '選好に基づくスカラーLoss',
    '優劣の差を使って学習モデルを更新する。',
    '標準形は−log σ(β[(logπθ−logπref)_chosen−(logπθ−logπref)_rejected])です。報酬モデルを別途学習する工程は標準DPOの必須ではありません。',
    { code: '−log σ(β · preference margin)' },
  ),
  n(
    'dpo-update',
    'DPOの更新と評価',
    '選好Loss・更新対象Parameter',
    '選好に沿って更新したモデル',
    'Backward・更新を繰り返し、別の質問で品質と副作用を評価する。',
    'SFTやLoRAと組み合わせる構成があります。優劣ペアを用いた学習と、次の報酬付き生成ループは別の経路です。',
  ),
  n(
    'rl-rollout',
    '報酬学習：回答を生成する',
    'Prompt・現在または採取用の方策',
    '生成した回答・採取時の確率情報',
    '複数の回答などを生成し、更新に使うサンプルを集める。',
    'PPO・GRPOなどは生成・採点と更新を繰り返します。採取と更新の時点が異なる場合、古い方策の確率なども必要です。',
    { code: 'rollout / sample completions', links: [ref('GRPO公式資料', hf + 'trl/grpo_trainer')] },
  ),
  n(
    'rl-reward',
    '採点：報酬と相対的な良さを求める',
    '生成した回答・採点関数／報酬モデル',
    '報酬・advantageなど',
    '正しさの判定や報酬モデルで採点し、方式に応じて比較・正規化する。',
    'GRPOは同じPromptへの回答群の報酬から相対的なadvantageを計算する構成が基本です。PPOは価値推定など別の部品を使います。同じ計算として扱いません。',
    { code: 'reward → advantage' },
  ),
  n(
    'rl-loss',
    '方策Loss：確率と報酬から更新目標へ',
    '回答の確率・advantage・必要な参照情報',
    '方式ごとの方策Loss',
    '確率比・クリップ・必要ならKL制約などを計算する。',
    '単に−rewardをそのままbackwardする図にはしません。生成Tokenの確率を介してParameterへ勾配を返します。報酬は微分可能である必要はありません。',
    { code: 'policy loss / clipping / optional KL' },
  ),
  n(
    'rl-update',
    '方策を更新し、次の生成へ',
    '方策Loss・更新対象・独立した評価',
    '更新した方策・次の生成条件',
    'Backward・step後、必要な更新回数を終えて回答の採取へ戻る。',
    '同じサンプルの再利用回数や参照モデルの扱いは方式に依存します。報酬の上昇だけで総合品質の改善とせず、未学習の質問でも評価し保存します。',
    { code: 'update → next rollout' },
  ),
];

const intervene = [
  n(
    'observe-hooks',
    'Hook観察：変更前の位置とshapeを確認',
    '同じ入力・対象Module',
    '入力／出力の観察値',
    'モデル内のどこへ介入するかを決め、基準出力を保存する。',
    '観察用にdetachした値と、学習のLossへ使うグラフ付きの値を区別します。Hookは実験後にremoveします。',
    { lesson: 'model-editing', code: 'register_forward_hook' },
  ),
  n(
    'head-ablation',
    'Head Ablation：特定Headの寄与を除く',
    'Head別の出力・対象Head番号',
    '一時的に寄与を除いた出力',
    'Headの出力をo_projの前などでゼロにし、変更前と比較する。',
    'QwenのQ HeadとKV Headの数は異なります。Attention確率の1行を消す操作と、Head出力の寄与をゼロにする操作を区別します。恒久的な削除や高速化とは別です。',
    { lesson: 'model-editing' },
  ),
  n(
    'activation-patch',
    'Activation Patching：内部状態を差し替える',
    '基準・変更入力の対応位置の活性値',
    '一部を基準値へ戻した出力',
    '対応する位置・成分を差し替え、出力への影響を調べる。',
    '比較する入力のToken位置を対応付けます。単一の介入で機能全体の意味を断定しません。Activation Steeringでは選んだ方向を加えるなど、目的と操作が異なる介入を行います。',
  ),
  n(
    'intervention-compare',
    '比較して解除：介入の効果を調べる',
    '介入前後のLogits・品質指標',
    '差と条件の記録・元の動作',
    '同じ条件で比較し、Hookや一時変更を解除する。',
    'AblationとPatchingは観察のための比較手法として使えます。採用する変更なら構造変更や学習の経路へ進めます。1文だけで一般的な因果関係を断定しません。',
    { links: [go('学習へ進む方法を選ぶ', 'method-goals', 'methods')] },
  ),
];
const structural = [
  n(
    'edit-contract',
    '変更対象と契約：どこを差し替えるか',
    '元のModule・shape・dtype・device',
    '差し替え位置と基準結果',
    '計算位置を確認し、元の部品と数値を保持する。',
    'キャッシュ・引数・返却形式・保存時の再構築も契約に含めます。Weightを共有する場合はコピーと区別します。',
    { lesson: 'model-editing' },
  ),
  n(
    'edit-activation',
    '活性化・Normの交換',
    '既存の関数／Module・選んだ代替',
    '異なる非線形変換／正規化',
    'SiLU→ReLUなど、式のどこが変わるかを確認して交換する。',
    '生成文が変わることと品質が上がることは別です。元のWeightを再利用しても、その新しい関数で学習済みとは限りません。',
    { code: 'mlp.act_fn = torch.nn.ReLU()', lesson: 'model-editing', recipe: 'swap' },
  ),
  n(
    'edit-mlp',
    '自作MLP・Attention・Layerへ置換',
    '元の部品・自作classのforward',
    '変更した計算経路',
    '元の式を再現して照合し、その後に式や構造を変える。',
    '元のLinearを共有する方法と新規初期化する方法を区別します。Layerを追加・削除するときは層番号・位置情報・cache・保存構成まで確認します。',
    { code: 'layer.mlp = CustomMLP(original)', lesson: 'model-editing' },
  ),
  n(
    'edit-vocab',
    '語彙・Embeddingの変更',
    'Tokenizer・入力表・出力層',
    '追加ID／変更した行と対応構造',
    '語彙追加ではTokenizerとモデルの行数を対応させる。',
    '新しい行は追加だけでは意味を獲得しません。入力EmbeddingとLM headが共有なら両方への影響を考え、必要な行や部品を学習します。',
    { code: 'add_tokens → resize_token_embeddings', lesson: 'vocab-extension' },
  ),
  n(
    'edit-direct',
    'Weight編集・モデルの統合',
    '元のWeight・編集対象／互換なモデル',
    '編集・統合したWeight',
    '直接変更や特定知識の編集、互換モデルの重み統合を区別する。',
    '知識編集には専用の最適化や更新計算を使う方法もあります。モデル統合は構造・語彙・基底の互換性を確認し、単純平均が常に有効とはしません。既存Weightを変更するため参照を戻すだけでは復元できません。',
    { lesson: 'save-model' },
  ),
  n(
    'edit-check',
    '動作確認：再学習するかを判断',
    '変更後モデル・固定した比較条件',
    '差分・評価・次に必要な学習',
    '式の一致、Logits、生成、品質、速度、メモリを目的に合わせて確認。',
    '採用するなら変更した構造とWeightを保存して再読込を確認します。戻すなら数値コピーや基準モデルから復元します。学習が必要な変更は学習ルートへ進みます。',
    { links: [go('追加Parameterなどの学習対象を選ぶ', 'parameter-choices', 'methods')] },
  ),
];
const compress = [
  n(
    'compress-baseline',
    '軽量化の基準：品質と対象機器を決める',
    'モデル・評価データ・実行環境',
    '品質・時間・メモリの基準',
    'どの負担を減らすのかを決めて方式を選ぶ。',
    'Weight容量、活性値、KV cache、学習時のOptimizer状態は別の費用です。測定対象とbatch・列長・dtypeをそろえます。',
    { lesson: 'evaluation' },
  ),
  n(
    'compress-ptq',
    'PTQ：学習後のモデルを量子化',
    '学習済みWeight・方式によって校正データ',
    '低bitの表現と対応する演算',
    '校正・変換を行い、対応する実行環境で測る。',
    '校正は生成品質の追加学習と同じ意味ではありません。量子化方式・bit数・対象層・カーネルによって品質と速度が変わります。',
    {
      code: 'Post-Training Quantization',
      lesson: 'quantization',
      links: [ref('量子化の公式解説', hf + 'transformers/main/quantization/concept_guide')],
    },
  ),
  n(
    'compress-qat',
    'QAT：量子化誤差を考慮して学習',
    '量子化を模擬する構成・学習データ',
    '量子化へ適応したWeight',
    '量子化の影響を学習時の計算へ組み込み、学習後に変換する。',
    'PTQや、凍結した低bit基底にLoRAを学習するQLoRAとは別です。対応方式で勾配を流す仕組みと最終変換を確認します。',
    { code: 'Quantization-Aware Training' },
  ),
  n(
    'compress-prune',
    '枝刈り：重み・Head・Layerを減らす',
    '重要度基準・削減対象・基準モデル',
    '疎なWeight／小さな構造',
    '重要度評価→削減→必要なら回復学習、と進む。',
    '重みを0にする非構造的な疎化と、Head・Layerなどの構造的な削減は実行費用が異なります。ゼロが増えるだけで必ず高速化するわけではありません。',
    { code: 'score → prune → recover' },
  ),
  n(
    'compress-distill',
    '蒸留：小さいStudentへ学習させる',
    'Teacher・小さいStudent・学習データ',
    'Teacherの出力へ近づけたStudent',
    'Studentの構造を選び、Teacherの分布や表現を目標に学習する。',
    'TeacherとStudentで比較する出力の位置や意味を対応付けます。学習後はStudentを単独で実行して、品質・速度・メモリを測ります。',
    { links: [go('TeacherとStudentの学習へ', 'distillation')] },
  ),
  n(
    'compress-evaluate',
    '測って採用：再読込まで確認',
    '変換したモデル・同じ評価条件',
    '品質と費用の差・保存物',
    '比較して採用し、必要な構成とWeightを保存して再読込する。',
    '圧縮率だけで選ばず対象機器で測定します。元に戻す比較対象を別に保持します。',
    { lesson: 'evaluation' },
  ),
];
const lowRank = n(
  'compress-low-rank',
  '低ランク近似：行列を小さな積に置き換える',
  '元のWeight行列・選んだランク',
  '元の行列を近似する二つの小さな行列',
  '特異値分解などで近似し、置換後に品質と速度を測る。',
  'ランクを下げるほど保存する要素を減らせる一方、近似誤差は増えます。必要に応じて置換後に回復学習を行います。LoRAの基本形では元のWeightを保持し、低ランクの更新を足します。',
  { code: 'W ≈ A @ B', lesson: 'linear' },
);
const fixedScale = n(
  'fixed-scale',
  '固定scale：MLP分岐の寄与を調整',
  '元のMLP・人が指定する倍率',
  '固定倍率を掛けたMLP出力',
  'scale=0・0.5・1などを比較。Optimizerで学ぶ場合は追加scaleのルートへ。',
  '残差全体や最終Logitsを一律に掛ける処理ではありません。MLP分岐の出力だけへ倍率を掛けます。固定値の変更にはBackwardは不要です。',
  {
    code: 'MLP(x) × fixed_scale',
    recipe: 'compare-scale',
    lesson: 'scale-training',
    links: [go('固定Teacherからscaleの学習へ', 'teacher-scale')],
  },
);
const procedures: Record<string, string[]> = {
  'goal-control': [
    '基準を記録',
    '入力・設定／固定値を変更',
    '同じ条件で生成・比較',
    '設定や数値を保存／復元',
  ],
  'start-scratch': [
    '構造とTokenizerを準備',
    'Weightを初期化',
    '文章から正解IDを用意',
    'Loss・勾配・更新',
    '独立したデータで評価・保存',
  ],
  'update-full': [
    '更新するWeightを有効化',
    'Optimizerへ実体を渡す',
    '選んだ目標で学習',
    '評価・Weightと再開状態を保存',
  ],
  'update-partial': [
    '元のWeightを凍結',
    '対象の勾配を有効化',
    '対象だけOptimizerへ渡す',
    '学習・変更範囲の確認・保存',
  ],
  'update-adapter': [
    '対象の部品を決める',
    '基底を凍結して追加経路を取り付ける',
    '追加ParameterをOptimizerへ渡す',
    'SFTやTeacherの目標で学習',
    'adapterと基底の対応を保存・再読込',
  ],
  'update-prompt': [
    '追加表現の接続位置を決める',
    '基底を凍結・追加表現を初期化',
    '追加表現のParameterだけを学習',
    'Prompt／Prefixと必要な構成を保存',
  ],
  'kd-text': [
    'Teacherから回答を生成',
    '回答の品質・形式を点検',
    '質問と回答をToken化',
    'SFTの正解IDルートへ',
  ],
  'compress-ptq': [
    '校正が必要ならデータを準備',
    '対象層を低bitへ変換',
    '対応カーネルで推論',
    '品質・速度・メモリを比較',
  ],
  'compress-qat': [
    '量子化を模擬する構成を準備',
    '学習データで更新',
    '量子化モデルへ変換',
    '対象機器で再評価',
  ],
  'compress-prune': [
    '重要度を測る',
    '削減する重みや構造を選ぶ',
    '枝刈り',
    '必要なら回復学習',
    '実際の実行費用を比較',
  ],
};
for (const node of methodNodes) if (procedures[node.id]) node.steps = procedures[node.id];
for (const node of methodNodes) {
  if (goals.includes(node.id) || combinations.includes(node.id)) node.kind = 'join';
  if (starts.includes(node.id) || updates.includes(node.id)) node.kind = 'asset';
}

function grid(ids: string[], label: string, from?: string, to?: string) {
  return {
    label,
    lanes: ids.map((id) => [id]),
    catalog: true,
    ...(from && to
      ? {
          choices: {
            from,
            to,
            result: '選んだ変更を評価します。必要なら学習へ進み、条件をそろえて再比較します。',
          },
        }
      : {}),
  };
}
function s(
  id: string,
  title: string,
  note: string,
  blocks: AtlasSection['blocks'],
  extra: AtlasSection['edges'] = [],
): AtlasSection {
  return {
    id,
    title,
    note,
    blocks,
    edges: [
      ...blocks.flatMap((b) =>
        b.catalog ? [] : b.lanes.flatMap((l) => l.slice(1).map((to, i) => ({ from: l[i], to }))),
      ),
      ...extra,
    ],
  };
}
const ampPipeline = [
  n('amp-forward', 'Autocast：演算のdtypeを選ぶ', 'FP32のParameter・整数ID・Mask', '低精度のLogits・FP32のLoss', 'ForwardとLoss計算をAutocast内で行う。', '保存するParameterを一律にFP16へ変更しません。CUDAの演算規則に従いdtypeを選び、Backwardは範囲外で行います。', {lesson:'mixed-precision-training',recipe:'amp-autocast'}),
  n('amp-backward', 'Loss Scaling・Backwardを累積', '合計Loss・同じ更新内で固定する倍率S', 'Parameter.gradへS倍の勾配を加算', '各Micro Batchでscaler.scale(loss).backwardを実行。', 'GradScalerが倍率を保持しますが、計算済み勾配の保存先は同じParameterのgradです。途中で倍率を変更しません。', {lesson:'mixed-precision-training',recipe:'amp-accumulate'}),
  n('amp-unscale', '更新境界で倍率を解除', '累積したS倍の勾配', 'Scaling解除済み勾配', 'scaler.unscale_(optimizer)を1回呼ぶ。', '同じOptimizerの同じ更新で繰り返しunscaleしません。有効Token平均のための割り算とは別です。', {lesson:'mixed-precision-training',recipe:'amp-accumulate'}),
  n('amp-normalize', 'Token平均・有限値検査・Clipping', 'Scaling解除後の全対象勾配・有効数N', 'Optimizerへ渡す勾配', 'Nで割り、有限な場合にClippingする。', '非有限値があれば有効なGradScalerによる更新スキップへ進みます。Scalingを解除する前のノルムに通常の上限を適用しません。', {lesson:'mixed-precision-training',recipe:'amp-accumulate'}),
  n('amp-step', 'scaler.step：必要なら更新をスキップ', '有限値の検出状態・Optimizer', '更新済み、または更新なしのWeight', '有限ならOptimizerを実行、非有限なら更新を行わない。', 'GradScalerのstepがNoneを返すかだけでは判定できません。通常のAdamも更新時にNoneを返します。', {lesson:'mixed-precision-training'}),
  n('amp-update', '倍率を調整し、次の累積へ', '成功回数・非有限値の検出状態', '次の更新の倍率・grad=None', 'scaler.update後、zero_gradしてリセットする。', 'Schedulerを組み合わせるなら実際に更新した回だけ進める設計を確認します。BF16ではこの例のScalerを無効にします。', {lesson:'mixed-precision-training'}),
];
const batchPipeline = [
  n('batch-dataset', 'Dataset：1件ずつ保存・取得', '質問・正解回答', '可変長のID・labels [T]', '質問のlabelsは−100、回答とEOSは正解として残す。', 'CPU上に保持し、__getitem__で1件を返します。件数4とBatch Size2は別です。', {recipe:'qa-dataset',lesson:'dataloader-fine-tuning'}),
  n('batch-collate', 'DataLoader・Collate：2件ずつ整形', '取得した2件の辞書のlist', 'input_ids・mask・labels [2,T]', 'このBatchの最大長へ右Paddingしてまとめる。', '入力はPAD ID、Maskは0、labelsは−100で埋めます。Datasetの元Tensorは書き換えません。num_workers=0では反復で取得するときに作ります。', {recipe:'qa-loader',lesson:'dataloader-fine-tuning'}),
  n('batch-loss-sum', 'Forward・合計Loss', '現在のMicro Batch・固定した更新前Weight', '有効Tokenの合計Loss S', 'Logitsとlabelsを1位置ずらしてCross Entropyを合計する。', 'reduction=sum、ignore_index=−100。有効Token数Nも数えます。次のMicro Batchでも同じWeightを使います。', {recipe:'accumulate-tokens',lesson:'gradient-accumulation'}),
  n('batch-grad-add', 'Backward：勾配を加算', '合計Lossと計算グラフ', 'Parameter.grad += ∇S', 'この時点ではWeightを更新しない。', '累積回数未満なら次のMicro Batchへ戻ります。途中でzero_gradしません。最後の端数も更新へ進みます。', {recipe:'accumulate-tokens',lesson:'gradient-accumulation'}),
  n('batch-grad-normalize', '総Token数で正規化', '累積勾配・累積有効Token数', 'Token平均Lossの勾配', '各Parameterのgradを同じ総有効Token数で割る。', '微分そのものはAutogradが計算済みです。各回答を同じ重みで平均する方法とは分母が違います。学習対象すべての勾配を処理します。', {recipe:'accumulate-tokens',lesson:'gradient-accumulation'}),
  n('batch-grad-clip', '任意：勾配ノルムを制限', '正規化済みの全対象勾配', '上限以内の総ノルム', '更新前の勾配を縮め、過大な勾配を抑える。', '累積・正規化の後でclip_grad_norm_を呼びます。関数の返り値は制限前のノルム。Adamの最終更新量の上限ではありません。', {recipe:'clip-gradients',lesson:'gradient-clipping',links:[ref('行列の微分と保存Tensor', '/learn/autograd-matrices/'),ref('Parameterを保った復元コード', '/recipes/restore-parameter/')]}),
  n('batch-grad-step', '現在のLRでOptimizer更新', '最終勾配・Optimizer状態・現在LR', '更新済みWeight', 'optimizer.stepで現在のLRを使ってWeightを更新する。', '2件ずつ2回累積なら4件分で1回更新します。Schedulerはこの更新が済んだ後で進めます。', {recipe:'accumulate-tokens',lesson:'learning-rate-scheduler'}),
  n('batch-lr-schedule', '任意：次回の学習率を設定', '進行位置・基準LR・倍率関数', '次の更新に使うLR', 'LambdaLRは参照先Optimizerのparam_groupsのlrを変更する。', '初期作成時のf(0)は初回更新用です。その後はOptimizer更新のたびに1回だけscheduler.stepを呼びます。勾配累積中の各Micro Batchでは進めません。固定LRなら省略できます。', {recipe:'lr-scheduler',lesson:'learning-rate-scheduler'}),
  n('batch-grad-reset', '累積勾配をリセット', '更新済みWeight・処理済み勾配', 'grad=None・次の累積へ', 'zero_gradして次のMicro Batchから累積を始める。', 'AdamのモーメントやSchedulerの進行はリセットしません。4件×50 Epoch、Micro Batch2・累積2回ならMicro Step100回・Optimizer更新50回です。', {lesson:'gradient-accumulation'}),
];
export const methodSections: AtlasSection[] = [
  s('amp-training', '混合精度：保存精度と演算精度を分ける',
    'FP32 Parameterを保持するCUDA AMPの経路。全Micro Batchの累積後にunscaleし、正規化・Clippingから更新へ進みます。',
    [{lanes:[ampPipeline.slice(0,3)]},{lanes:[ampPipeline.slice(3)]}],
    [{from:ampPipeline[1],to:ampPipeline[0],kind:'update',label:'まだ累積中：同じ倍率で次のMicro Batch'},
     {from:ampPipeline[2],to:ampPipeline[3],label:'更新境界'},
     {from:ampPipeline[5],to:ampPipeline[0],kind:'update',label:'次の更新分へ'}]),
  s('batch-training', 'データ供給と勾配累積：更新タイミングを追う',
    'Dataset→Collate→Loss→勾配累積→Token正規化→更新。Clippingは任意の分岐です。各Batch直後に更新する方法とは更新回数が変わります。',
    [{lanes:[batchPipeline.slice(0,4)]},{lanes:[batchPipeline.slice(4,7)]},{lanes:[batchPipeline.slice(7)]}],
    [{from:batchPipeline[3],to:batchPipeline[1],kind:'update',label:'まだ累積中：次のMicro Batch'},
     {from:batchPipeline[3],to:batchPipeline[4],label:'累積完了または最後の端数'},
     {from:batchPipeline[4],to:batchPipeline[6],label:'Clippingなし'},
     {from:batchPipeline[6],to:batchPipeline[7],label:'LRを変更する'},
     {from:batchPipeline[6],to:batchPipeline[8],label:'固定LR：そのまま'},
     {from:batchPipeline[8],to:batchPipeline[1],kind:'update',label:'次の更新分へ'}]),
  s(
    'method-goals',
    '目的から方法を選ぶ',
    '各カードは選択肢。順番にすべて行う工程ではありません。方法名を知らなくても目的から進めます。',
    [
      grid(goals.slice(0, 3), '観察・出力の制御・文章からの学習'),
      grid(goals.slice(3, 6), 'Teacher・好み・計算の変更'),
      grid(goals.slice(6), '品質と実行費用の両立'),
    ],
  ),
  s(
    'starting-points',
    '観点①：モデルの出発点',
    'これからの学習・改造をどの状態から始めるか。次の更新対象や学習目標とは別に考えます。',
    [grid(starts, '新規初期化 ／ 学習済み ／ 改造済み')],
  ),
  s(
    'parameter-choices',
    '観点②：どのParameterを更新するか',
    '目標と更新対象を組み合わせます。更新しない改造ではOptimizerは不要です。選択肢の間に処理順の矢印はありません。',
    [
      grid(updates.slice(0, 3), '既存Weightの全体・一部 ／ 追加scale'),
      grid(updates.slice(3), '追加Module ／ 入力側の追加表現'),
    ],
  ),
  s(
    'method-combinations',
    '観点③：目標と更新方法の組合せ',
    'Logits・正解ID・好み・報酬は学習目標の違い。scale・LoRAなどは更新する値や構造の違いです。',
    [grid(combinations, '具体例を並べて対応を読む')],
  ),
  s(
    'teacher-scale',
    '人工TeacherのLogitsで追加scaleを学習する',
    '同じ入力に対するTeacherの末尾Logitsを目標に、Studentの追加scaleを学習します。実モデルで検証した実験022では、Layer 20・27のscaleをAdam（学習率0.01）で80回更新しました。',
    [
      { lanes: [scale.slice(0, 3)] },
      { lanes: [scale.slice(3, 5)] },
      { lanes: [scale.slice(5, 8)] },
      { lanes: [[scale[8]]] },
    ],
    [
      { from: scale[2], to: scale[3], label: '目標Logitsを保持してStudentへ' },
      { from: scale[4], to: scale[5] },
      { from: scale[7], to: scale[8], label: '更新後に再評価' },
      { from: scale[7], to: scale[5], kind: 'update', label: '次の更新：zero_gradから' },
      { from: scale[2], to: scale[6], kind: 'residual', label: '保持した目標Logits' },
    ],
  ),
  s(
    'distillation',
    'Teacherから学ぶ：分布・内部表現・生成文',
    '今回の生LogitsのMSE以外の代表的なルート。選んだ目標に応じて処理を分け、必要なLossだけ組み合わせます。',
    [
      { lanes: [[kd[0]]] },
      {
        lanes: [[kd[1], kd[2]], [kd[3], kd[4]], [kd[5]]],
        label: '分布の一致 ／ 中間表現の一致 ／ 生成文をSFTへ（独立した選択肢）',
      },
      { lanes: [[kd[6], kd[7]]] },
    ],
    [
      { from: kd[0], to: kd[1] },
      { from: kd[0], to: kd[3] },
      { from: kd[0], to: kd[5] },
      { from: kd[2], to: kd[6] },
      { from: kd[4], to: kd[6] },
    ],
  ),
  s(
    'preference-routes',
    '回答の優劣から学ぶ：DPO',
    '同じ質問への回答ペアを用意し、好ましい回答を相対的に出しやすくします。',
    [{ lanes: [pref.slice(0, 4)] }],
  ),
  s(
    'reward-training',
    '生成と報酬から学ぶ：強化学習',
    '回答の生成、採点、方策の更新を繰り返します。PPOやGRPOは更新の計算が異なります。',
    [{ lanes: [pref.slice(4, 8)] }],
    [{ from: pref[7], to: pref[4], kind: 'update', label: '次の回答群を採取' }],
  ),
  s(
    'interventions',
    '観察と介入：Headや内部状態の働きを調べる',
    '観察→選んだ介入→比較と解除。Headの一時的な無効化と恒久的な削除を区別します。',
    [
      { lanes: [[intervene[0]]] },
      {
        lanes: [[intervene[1]], [intervene[2]]],
        label: '介入方法の選択：Head Ablation ／ 内部状態の差し替え',
      },
      { lanes: [[intervene[3]]] },
    ],
    [
      { from: intervene[0], to: intervene[1] },
      { from: intervene[0], to: intervene[2] },
      { from: intervene[1], to: intervene[3] },
      { from: intervene[2], to: intervene[3] },
    ],
  ),
  s(
    'structural-edits',
    '部品・数値を変える：変更から評価・学習へ',
    '対象を確認→変更方法を選ぶ→評価。追加scaleの固定倍率から学習への道筋はTeacherの専用ルートで追えます。',
    [
      { lanes: [[structural[0]]] },
      grid(
        [...structural.slice(1, 5), fixedScale],
        '選択肢：活性化・Norm ／ 自作部品 ／ 語彙 ／ Weight編集・統合 ／ 固定scale',
        structural[0],
        structural[5],
      ),
      { lanes: [[structural[5]]] },
    ],
    [...structural.slice(1, 5), fixedScale].flatMap((id) => [
      { from: structural[0], to: id },
      { from: id, to: structural[5] },
    ]),
  ),
  s(
    'compression',
    '軽量化：数値・計算・Studentを変える',
    '基準→方式の選択→必要な学習→同条件の評価と保存。各方式は組合せ可能ですが、実行条件の整合を確認します。',
    [
      { lanes: [[compress[0]]] },
      grid(
        [...compress.slice(1, 5), lowRank],
        'PTQ ／ QAT ／ 枝刈り ／ 蒸留 ／ 低ランク近似',
        compress[0],
        compress[5],
      ),
      { lanes: [[compress[5]]] },
    ],
    [...compress.slice(1, 5), lowRank].flatMap((id) => [
      { from: compress[0], to: id },
      { from: id, to: compress[5] },
    ]),
  ),
];
