export const routeGroups = [
  {
    slug: 'training',
    title: '重みを育てる',
    prompt:
      '手元にある教師データや評価の方法から、学習ルートを選びます。更新するParameterは目的に応じて設定します。',
    columns: ['学習に使う材料', '何を目標にするか', '更新対象の例'],
    routes: [
      {slug:'training-amp',title:'混合精度で学習する',section:'amp-training',facts:['FP32の保存Weightと低精度の演算','Loss ScalingとToken平均・Clipping','有限値検査と実際の更新回数を区別']},
      {slug: 'training-batches', title: 'Dataset・Batch・勾配累積', section: 'batch-training', facts: ['質問・正解回答をDatasetで保持', 'Micro Batchの有効Tokenの平均Loss', '既存Weight・追加Parameter・LoRAに併用']},
      {
        slug: 'training-token',
        title: '正解Token IDで学ぶ',
        section: 'training-input',
        facts: [
          '文章、質問と正解回答',
          '正解の次Tokenへ高い確率を割り当てる',
          '既存Weightの全部・一部、LoRA',
        ],
      },
      {
        slug: 'training-scale',
        title: '人工TeacherのLogitsでscaleを学ぶ',
        section: 'teacher-scale',
        facts: [
          '固定scaleを設定したTeacherと同じ入力',
          '末尾LogitsのMSEを下げる',
          'Studentに追加したscale',
        ],
      },
      {
        slug: 'training-distillation',
        title: 'Teacherから蒸留する',
        section: 'distillation',
        facts: [
          'Teacherの分布・内部表現・生成文',
          '選んだ出力や表現に近づける',
          'Studentの既存Weightや追加Parameter',
        ],
      },
      {
        slug: 'training-dpo',
        title: '回答の優劣から学ぶ（DPO）',
        section: 'preference-routes',
        facts: [
          '同じ質問への好ましい回答と別の回答',
          '好ましい回答の相対的な確率を上げる',
          '学習モデルのWeightやLoRA',
        ],
      },
      {
        slug: 'training-reward',
        title: '生成と報酬から学ぶ',
        section: 'reward-training',
        facts: [
          '質問と、回答を採点する仕組み',
          '生成した回答の報酬を改善する',
          '回答を生成するモデルのParameter',
        ],
      },
    ],
  },
  {
    slug: 'modification',
    title: 'モデルを改造する',
    prompt: '変えたい箇所と確かめたい効果から、改造ルートを選びます。',
    columns: ['変更するもの', '学習の要否', '何を確かめるか'],
    routes: [
      {
        slug: 'modification-overview',
        title: '改造前の基準と変更方法を確認する',
        section: 'modifications',
        facts: ['生成設定・重み・部品など', '変更方法に応じて選ぶ', '基準との差と復元方法'],
      },
      {
        slug: 'modification-interventions',
        title: 'Headや内部状態へ介入する',
        section: 'interventions',
        facts: [
          'Headの寄与・中間の活性値',
          '一時的な介入は学習なしで実行',
          '介入前後の出力差と、解除後の挙動',
        ],
      },
      {
        slug: 'modification-structure',
        title: '部品や値を差し替える',
        section: 'structural-edits',
        facts: [
          '活性化関数・MLP・語彙・Weight・固定scale',
          '変更後の評価に応じて追加学習',
          'shapeやdtype、変更前後の出力',
        ],
      },
      {
        slug: 'modification-compression',
        title: 'モデルを軽量化する',
        section: 'compression',
        facts: [
          '数値の精度・計算構造・モデルサイズ',
          '方式によって校正や回復学習を行う',
          '品質・速度・メモリ',
        ],
      },
      {
        slug: 'training-scale',
        title: '追加したscaleを学習する',
        section: 'teacher-scale',
        facts: [
          'MLP出力に掛けるscale',
          'TeacherのLogitsを目標に学習',
          'Logitsの差と、復元後の状態',
        ],
      },
    ],
  },
];

export const routeForSection = (section: string) =>
  routeGroups.flatMap((group) => group.routes).find((route) => route.section === section);
