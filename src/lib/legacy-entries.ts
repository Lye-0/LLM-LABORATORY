import { getCollection } from 'astro:content';
import { apiEntries } from '../data/api';
import { apiClasses, apiLibraries, getApiClass } from '../data/api-groups';
import { glossary, comparisons } from '../data/glossary';
import { labs } from '../data/catalog';
import { projects } from '../data/projects';
import recipeCatalog from '../data/recipes.json';
import { topics } from '../data/topics';
import { researchMaps } from '../data/research-atlas';
import { maps, mapUrl, nodeUrl, nodes, sectionById } from '../data/atlas';
import tokens from '../data/tokens.json';
import { journeySteps } from '../data/journey';
import { motionUrl } from '../data/motion';
import type { Entry } from './article-registry';
import type { domains } from '../data/article-types';

const lessonGroups: Partial<Record<keyof typeof domains, string>> = {
  foundations: 'linear tensor python-objects loss autograd',
  architectures: 'overview qwen decoder-stack transformer-block model-editing',
  tokenization: 'tokenizer vocabulary bpe chat-template vocab-extension',
  representations: 'embedding logits',
  attention: 'attention attention-heads attention-sink kv-cache',
  position: 'position',
  normalization: 'decoder-stack transformer-block',
  inference: 'first-generation inference-memory kv-cache sampling logits',
  posttraining: 'fine-tuning sequential-fine-tuning lora',
  optimization: 'autograd loss multiple-parameters scale-training fine-tuning',
  evaluation: 'evaluation data-evaluation',
  systems: 'environment save-model inference-memory',
  compression: 'quantization',
  data: 'batch data-evaluation sequential-fine-tuning',
  interpretability: 'attention-sink attention-heads model-editing',
};
function lessonDomains(id: string) {
  return Object.entries(lessonGroups)
    .filter(([, ids]) => ids.split(' ').includes(id))
    .map(([key]) => key);
}
// Each entry points at the maintained lesson and keeps its canonical ID and URL.
const technologyLessons = new Set([
  'attention',
  'attention-heads',
  'attention-sink',
  'embedding',
  'linear',
  'bpe',
  'chat-template',
  'decoder-stack',
  'transformer-block',
  'kv-cache',
  'logits',
  'sampling',
  'autograd',
  'loss',
  'fine-tuning',
  'lora',
  'quantization',
]);

const additionalRepresentatives: Partial<Record<keyof typeof domains, string[]>> = {
  data: ['lesson:batch', 'lesson:data-evaluation', 'recipe:answer-labels'],
  evaluation: ['lesson:evaluation', 'recipe:heldout', 'recipe:quant-error'],
  systems: [
    'lesson:inference-memory',
    'lesson:save-model',
    'topic:runtime',
    'topic:formats',
    'topic:profiling',
    'topic:reproducibility',
    'recipe:resume',
  ],
  tokenization: ['lesson:vocabulary', 'lesson:vocab-extension', 'lesson:tokenizer', 'comparison:decode-tokens'],
  architectures: ['lesson:small-model', 'lesson:model-editing', 'recipe:tied', 'recipe:custom-mlp'],
  optimization: [
    'lesson:scale-training',
    'lesson:multiple-parameters',
    'recipe:accumulate',
    'recipe:adam-state',
    'recipe:freeze',
  ],
  posttraining: [
    'lesson:sequential-fine-tuning',
    'map:training-reward',
    'map:training-dpo',
    'map:training-distillation',
    'map:training-scale',
    'recipe:adapter',
  ],
  interpretability: [
    'recipe:hook',
    'recipe:project-head',
    'project:ablate-layer',
    'project:edit-embedding',
    'recipe:ablate-head',
    'recipe:layer-diff',
  ],
  foundations: [
    'lesson:tensor',
    'comparison:view-reshape',
    'comparison:clone-detach',
    'comparison:eval-no-grad',
  ],
  external: ['topic:rag', 'topic:tools-multimodal'],
  inference: ['topic:engines', 'recipe:stop'],
  mlp: ['recipe:swap', 'recipe:mlp'],
  attention: ['recipe:rope-mask', 'recipe:qkv'],
};

export async function legacyEntries() {
  const lessons = await getCollection('lessons');
  const lessonIds = new Set(lessons.map((lesson) => String(lesson.id)));
  for (const id of technologyLessons)
    if (!lessonIds.has(id)) throw Error('Unknown representative lesson ' + id);
  const index: Entry[] = [
    ...researchMaps.map(m => ({
      id: 'atlas:' + m.slug, title: m.title, description: m.question, kind: '研究関係図',
      url: '/research/atlas/' + m.slug + '/', domains: [m.domain],
      keywords: m.edges.map(edge => [edge.from, edge.to, edge.relation].join(' ')).join(' '),
    })),
    ...journeySteps.map((s) => ({
      id: 'motion:' + s.id,
      title: s.short,
      description: s.action,
      kind: '動きで学ぶ',
      url: motionUrl(s.id),
      keywords: s.title,
      domains: lessonDomains(s.lesson),
    })),
    ...recipeCatalog.recipes.map((r) => ({
      id: `recipe:${r.id}`,
      title: r.title,
      description: r.note,
      kind: 'コード',
      url: `/recipes/${r.id}/`,
      domains: lessonDomains(r.lesson),
      keywords: String(r.aliases),
    })),
    ...maps.map((map) => ({
      id: `map:${map.slug || 'overview'}`,
      title: map.title,
      description: map.description,
      url: mapUrl(map.slug),
      kind: '地図',
      keywords: map.sections
        .flatMap((id) => sectionById[id].blocks.flatMap((b) => b.lanes.flat()))
        .join(' '),
    })),
    ...nodes.map((n) => ({
      id: `node:${n.id}`,
      title: `地図：${n.title}`,
      description: n.meaning,
      url: nodeUrl(
        n.id,
        maps.find((map) => map.slug === 'methods')!,
      ).replace(/^#/, '/maps/methods/#'),
      kind: '地図の地点',
      keywords: `${n.code} ${n.input} ${n.output}`,
    })),
    {
      id: 'lesson:small-model',
      title: '小さな言語モデルを作る',
      description: 'CPUで初期化・学習・生成・保存・再読込を追う',
      url: '/learn/maps/training/small-model/',
      kind: '教材',
      keywords: '新規作成 Transformer 学習 loss 勾配 optimizer 保存',
    },
    ...apiLibraries.map((l) => ({
      id: `library:${l.slug}`,
      title: l.title,
      description: l.description,
      url: `/reference/libraries/${l.slug}/`,
      kind: 'API',
      keywords: l.namespace,
    })),
    ...apiClasses.map((c) => ({
      id: `class:${c.slug}`,
      title: c.title,
      description: c.description,
      url: `/reference/classes/${c.slug}/`,
      kind: 'API',
      keywords: `${c.library} ${c.owner} ${c.kind}`,
    })),
    ...lessons.map((l) => ({
      id: `lesson:${l.id}`,
      title: l.data.title,
      description: l.data.description,
      url: `/learn/${l.id}/`,
      kind: '教材',
      domains: lessonDomains(l.id),
      ...(technologyLessons.has(l.id) ? { alsoTechnology: true } : {}),
      keywords: l.data.tags.join(' '),
    })),
    ...apiEntries.map((e) => ({
      id: `api:${e.slug}`,
      title: e.name,
      description: `${getApiClass(e.owner)?.library === 'pytorch' ? 'PyTorch' : 'Transformers'} / ${e.owner} · ${e.summary}`,
      url: `/reference/api/${e.slug}/`,
      kind: 'API',
      keywords: `${e.owner} ${e.signature} ${e.returns} ${e.caveat}`,
    })),
    ...glossary.map((g) => ({
      id: `glossary:${g.slug}`,
      title: g.title,
      description: g.definition,
      url: `/reference/glossary/${g.slug}/`,
      kind: '用語',
      keywords: g.example,
    })),
    ...comparisons.map((c) => ({
      id: `comparison:${c.slug}`,
      title: c.title,
      description: c.rule,
      url: `/reference/compare/${c.slug}/`,
      kind: '比較',
      keywords: `${c.a} ${c.b}`,
    })),
    ...labs.map((l) => ({
      id: `lab:${l.slug}`,
      title: l.title,
      description: l.summary,
      url: `/labs/${l.slug}/`,
      kind: '実験',
      domains: lessonDomains(l.lesson),
      keywords: `${l.ja} ${l.tag}`,
    })),
    ...projects.map((p) => ({
      id: `project:${p.slug}`,
      title: p.title,
      description: p.description,
      url: `/projects/${p.slug}/`,
      kind: '課題',
      domains: [...new Set(p.lessons.flatMap(lessonDomains))],
      keywords: p.goal,
    })),
    ...topics.map((t) => ({
      id: `topic:${t.slug}`,
      title: t.title,
      description: t.summary,
      url: `/topics/${t.slug}/`,
      kind: '周辺技術',
      keywords: t.sections.map((s) => s[0]).join(' '),
    })),
    ...tokens.map((t) => ({
      id: `token:${t.id}`,
      title: `${t.text} · ${t.id}`,
      description: t.description,
      url: `/reference/tokens/?q=${encodeURIComponent(String(t.id))}`,
      kind: 'トークン',
      keywords: `${t.category} special ${t.special}`,
    })),
  ];
  const primaryDomains = new Map(
    Object.entries(additionalRepresentatives).flatMap(([domain, ids]) =>
      ids.map((id) => [id, domain] as const),
    ),
  );
  const known = new Set(index.map((entry) => entry.id));
  for (const id of primaryDomains.keys())
    if (!known.has(id)) throw Error('Unknown technology representative ' + id);
  return index.map((entry) => {
    const domain = primaryDomains.get(entry.id);
    return domain
      ? {
          ...entry,
          alsoTechnology: true,
          domains: [...new Set([domain, ...(entry.domains ?? [])])],
        }
      : entry;
  });
}
